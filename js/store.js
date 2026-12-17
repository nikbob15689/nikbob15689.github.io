/* Хранилище, даты, каталог упражнений */
(function () {
  'use strict';

  var KEY = 'fitapp.v1';
  var VERSION = 5;

  var DAYS_SHORT = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
  var DAYS_FULL = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];
  var MONTHS_GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  var MONTHS_SHORT = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];

  var COLORS = [
    { id: 'violet', value: '#C4A1FF', name: 'Фиалка' },
    { id: 'lilac', value: '#DCC8FF', name: 'Сирень' },
    { id: 'orchid', value: '#E08CFF', name: 'Орхидея' },
    { id: 'iris', value: '#8F8BFF', name: 'Ирис' },
    { id: 'mauve', value: '#D39BD8', name: 'Мальва' },
    { id: 'periwinkle', value: '#A6B3FF', name: 'Лаванда' }
  ];

  var GROUPS = ['Грудь', 'Спина', 'Ноги', 'Руки', 'Плечи', 'Пресс'];

  var LIFTS = [
    { id: 'bench', name: 'Жим штанги лёжа', short: 'Жим', exercise: 'Жим штанги лёжа' },
    { id: 'squat', name: 'Приседания со штангой', short: 'Присед', exercise: 'Приседания со штангой' },
    { id: 'deadlift', name: 'Становая тяга', short: 'Тяга', exercise: 'Становая тяга' }
  ];

  var ALIASES = {
    'жим лежа': 'Жим штанги лёжа',
    'жим лёжа': 'Жим штанги лёжа',
    'жим штанги': 'Жим штанги лёжа',
    'приседания': 'Приседания со штангой',
    'присед': 'Приседания со штангой',
    'становая': 'Становая тяга на прямых ногах',
    'румынка': 'Румынская тяга',
    'бицепс': 'Подъем штанги на бицепс стоя',
    'трицепс': 'Французский жим лежа',
    'пресс': 'Скручивания',
    'подтягивания': 'Подтягивания на перекладине',
    'отжимания': 'Отжимания от пола',
    'жим ногами': 'Жим ногами',
    'тяга верхнего блока': 'Вертикальная тяга широким хватом',
    'тяга к поясу': 'Горизонтальная тяга в блочном тренажере',
    'махи в стороны': 'Разведение гантелей стоя',
    'разводка': 'Разведение гантелей лежа',
    'молот': 'Молоток'
  };

  function clone(v) {
    if (typeof structuredClone === 'function') {
      try { return structuredClone(v); } catch (e) { /* ignore */ }
    }
    return JSON.parse(JSON.stringify(v));
  }

  function uid(prefix) {
    return (prefix || 'id') + '_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
  }

  function pad(n) { return String(n).padStart(2, '0'); }

  function dateKey(d) {
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function parseKey(key) {
    var p = String(key).split('-').map(Number);
    return new Date(p[0], p[1] - 1, p[2]);
  }

  function todayKey() { return dateKey(new Date()); }

  function addDays(d, n) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  }

  function startOfWeek(d) {
    var x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    var wd = (x.getDay() + 6) % 7;
    return addDays(x, -wd);
  }

  function weekdayIndex(d) { return (d.getDay() + 6) % 7; }

  function isoWeek(d) {
    var date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    var dayNum = date.getUTCDay() || 7;
    date.setUTCDate(date.getUTCDate() + 4 - dayNum);
    var yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
    return Math.ceil((((date - yearStart) / 86400000) + 1) / 7);
  }

  function monthRangeLabel(monday) {
    var sunday = addDays(monday, 6);
    var m1 = monday.getMonth();
    var m2 = sunday.getMonth();
    if (m1 === m2) {
      return monday.getDate() + '–' + sunday.getDate() + ' ' + MONTHS_GEN[m1];
    }
    return monday.getDate() + ' ' + MONTHS_SHORT[m1] + ' — ' + sunday.getDate() + ' ' + MONTHS_SHORT[m2];
  }

  function dayDateLabel(key) {
    var d = parseKey(key);
    return d.getDate() + ' ' + MONTHS_GEN[d.getMonth()];
  }

  function fullDateLabel(key) {
    var d = parseKey(key);
    return DAYS_FULL[weekdayIndex(d)] + ', ' + d.getDate() + ' ' + MONTHS_GEN[d.getMonth()];
  }

  function relativeLabel(key) {
    var now = parseKey(todayKey());
    var d = parseKey(key);
    var diff = Math.round((d - now) / 86400000);
    if (diff === 0) return 'Сегодня';
    if (diff === 1) return 'Завтра';
    if (diff === -1) return 'Вчера';
    return '';
  }

  function formatDuration(sec) {
    var total = Math.max(0, Math.round(sec));
    if (total < 60) return total + ' с';
    var m = Math.floor(total / 60);
    var h = Math.floor(m / 60);
    m = m % 60;
    if (h > 0) return h + ' ч ' + m + ' мин';
    return m + ' мин';
  }

  function plural(n, one, few, many) {
    var value = Math.abs(Number(n) || 0);
    var n10 = value % 10;
    var n100 = value % 100;
    if (n10 === 1 && n100 !== 11) return one;
    if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return few;
    return many;
  }

  function formatClock(ms) {
    var total = Math.max(0, Math.floor(ms / 1000));
    var m = Math.floor(total / 60);
    var s = total % 60;
    return pad(m) + ':' + pad(s);
  }

  /* План повторений: "8–10" → { low: 8, high: 10, label: "8–10" } */
  function targetReps(reps) {
    var label = String(reps == null || reps === '' ? '10' : reps);
    var nums = label.match(/\d+/g) || [];
    var low = Number(nums[0]) || 10;
    var high = Number(nums[1]) || low;
    if (high < low) {
      var t = low;
      low = high;
      high = t;
    }
    return { low: Math.max(1, low), high: Math.max(1, high), label: label };
  }

  function normalize(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/ё/g, 'е')
      .replace(/[^a-zа-я0-9]+/g, ' ')
      .trim()
      .replace(/\s+/g, ' ');
  }

  function bigrams(s) {
    var arr = [];
    for (var i = 0; i < s.length - 1; i++) arr.push(s.slice(i, i + 2));
    return arr;
  }

  function dice(a, b) {
    if (a === b) return 1;
    if (a.length < 2 || b.length < 2) return 0;
    var A = bigrams(a);
    var B = bigrams(b);
    var pool = B.slice();
    var hits = 0;
    A.forEach(function (g) {
      var i = pool.indexOf(g);
      if (i > -1) { hits++; pool.splice(i, 1); }
    });
    return (2 * hits) / (A.length + B.length);
  }

  var CATALOG = (window.EXERCISE_CATALOG || []).map(function (e) {
    return {
      id: String(e.image || e.name).replace(/^.*\//, '').replace(/\.[a-z0-9]+$/i, ''),
      name: e.name,
      group: e.group,
      image: e.image,
      origin: e.origin || '',
      page: e.page || 'https://repdb.co/exercises/',
      provider: e.provider || 'RepDB',
      norm: normalize(e.name)
    };
  });

  var CATALOG_BY_NORM = {};
  CATALOG.forEach(function (e) { CATALOG_BY_NORM[e.norm] = e; });

  function catalogByName(name) {
    var n = normalize(name);
    if (!n) return null;
    if (CATALOG_BY_NORM[n]) return CATALOG_BY_NORM[n];
    var alias = ALIASES[n];
    if (alias) return CATALOG_BY_NORM[normalize(alias)] || null;
    return null;
  }

  function scoreExercise(q, ex) {
    var n = ex.norm;
    if (!q) return 1;
    if (n === q) return 1000;
    var alias = ALIASES[q];
    if (alias && normalize(alias) === n) return 960;
    if (n.indexOf(q) === 0) return 860 - (n.length - q.length);
    if (n.indexOf(' ' + q) > -1) return 760 - (n.length - q.length);
    var qTokens = q.split(' ');
    var nTokens = n.split(' ');
    var allPrefix = qTokens.every(function (t) {
      return nTokens.some(function (nt) { return nt.indexOf(t) === 0; });
    });
    if (allPrefix) return 700 + qTokens.length * 8 - nTokens.length;
    if (n.indexOf(q) > -1) return 620;
    var d = dice(q.replace(/\s/g, ''), n.replace(/\s/g, ''));
    return d > 0.38 ? Math.round(d * 500) : 0;
  }

  function searchCatalog(query, group) {
    var q = normalize(query);
    var list = CATALOG.filter(function (e) { return !group || e.group === group; });
    if (!q) {
      return list.slice().sort(function (a, b) {
        var ga = GROUPS.indexOf(a.group);
        var gb = GROUPS.indexOf(b.group);
        return ga === gb ? a.name.localeCompare(b.name, 'ru') : ga - gb;
      });
    }
    return list
      .map(function (e) { return { e: e, s: scoreExercise(q, e) }; })
      .filter(function (x) { return x.s > 0; })
      .sort(function (a, b) { return b.s - a.s || a.e.name.localeCompare(b.e.name, 'ru'); })
      .slice(0, 24)
      .map(function (x) { return x.e; });
  }

  var LEGACY_COLORS = {
    '#D9FF43': '#C4A1FF',
    '#79C9FF': '#A6B3FF',
    '#FFB15C': '#E08CFF',
    '#B69CFF': '#DCC8FF',
    '#FF8FB8': '#D39BD8',
    '#5FE3C0': '#8F8BFF'
  };

  function pickColor(hex) {
    var value = String(hex || '');
    var found = COLORS.filter(function (c) { return c.value.toLowerCase() === value.toLowerCase(); })[0];
    if (found) return found.value;
    var legacy = LEGACY_COLORS[value.toUpperCase()];
    return legacy || COLORS[0].value;
  }

  function makeExercise(name, sets, reps, weight, note) {
    var found = catalogByName(name);
    return {
      id: uid('ex'),
      name: found ? found.name : (name || ''),
      image: found ? found.image : '',
      source: found ? 'site' : (name ? 'custom' : ''),
      sets: Math.max(1, Math.min(20, Number(sets) || 3)),
      reps: String(reps == null || reps === '' ? '10' : reps),
      weight: weight == null ? '' : String(weight),
      note: note || '',
      superset: ''
    };
  }

  function emptyNutrition() {
    return {
      profile: {
        configured: false,
        sex: 'm',
        age: 30,
        height: 175,
        weight: 75,
        activity: 'moderate',
        goal: 'maintain',
        pace: 'standard',
        days: 3
      },
      diary: {},
      weights: [],
      customTargets: null
    };
  }

  function emptyState() {
    return {
      version: VERSION,
      profile: { name: '' },
      templates: [],
      schedule: [null, null, null, null, null, null, null],
      overrides: {},
      history: [],
      active: null,
      maxAttempts: [],
      nutrition: emptyNutrition(),
      wellbeing: [],
      settings: {
        restSec: 90,
        sound: true,
        vibration: true,
        notifications: false,
        theme: 'light',
        onlineAssistant: true,
        seeded: false,
        tipDismissed: false,
        onboarded: false,
        createdAt: Date.now()
      }
    };
  }

  function seedState() {
    var a = {
      id: uid('tpl'), name: 'Грудь и руки', note: 'База · грудь, трицепс, бицепс', color: COLORS[0].value,
      exercises: [
        makeExercise('Жим штанги лёжа', 4, '8–10', '40'),
        makeExercise('Жим гантелей лежа', 3, '10–12', '16'),
        makeExercise('Отжимания на брусьях', 3, '8–12', ''),
        makeExercise('Французский жим лежа', 3, '10–12', '20'),
        makeExercise('Подъем штанги на бицепс стоя', 3, '10–12', '20')
      ]
    };
    var b = {
      id: uid('tpl'), name: 'Спина', note: 'Тяги и подтягивания', color: COLORS[1].value,
      exercises: [
        makeExercise('Подтягивания на перекладине', 4, '6–10', ''),
        makeExercise('Тяга штанги в наклоне', 4, '8–10', '40'),
        makeExercise('Вертикальная тяга широким хватом', 3, '10–12', '45'),
        makeExercise('Тяга гантели одной рукой в наклоне', 3, '10–12', '20'),
        makeExercise('Молоток', 3, '12', '12')
      ]
    };
    var c = {
      id: uid('tpl'), name: 'Ноги и плечи', note: 'Низ тела + дельты', color: COLORS[2].value,
      exercises: [
        makeExercise('Приседания со штангой', 4, '8–10', '50'),
        makeExercise('Жим ногами', 3, '10–12', '80'),
        makeExercise('Румынская тяга', 3, '8–10', '50'),
        makeExercise('Жим гантелей сидя', 3, '10–12', '14'),
        makeExercise('Разведение гантелей стоя', 3, '12–15', '8')
      ]
    };
    var s = emptyState();
    s.templates = [a, b, c];
    s.schedule = [a.id, null, b.id, null, c.id, null, null];
    s.settings.seeded = true;
    return s;
  }

  function normalizeExercise(e) {
    e = e || {};
    var found = catalogByName(e.name);
    var noPhoto = e.source === 'none';
    return {
      id: e.id || uid('ex'),
      name: String(e.name || (found ? found.name : '')),
      image: noPhoto ? '' : String(e.image || (found ? found.image : '')),
      source: e.source || (found ? 'site' : ''),
      sets: Math.max(1, Math.min(20, Number(e.sets) || 3)),
      reps: String(e.reps == null || e.reps === '' ? '10' : e.reps),
      weight: e.weight == null ? '' : String(e.weight),
      note: String(e.note || ''),
      superset: e.superset ? String(e.superset) : ''
    };
  }

  /* Суперсет — только соседние упражнения с одинаковым непустым id.
     Одиночные группы и разорванные группы автоматически расформировываются. */
  function normalizeSupersets(list) {
    var runs = [];
    var current = null;
    list.forEach(function (ex) {
      var gid = ex && ex.superset ? String(ex.superset) : '';
      ex.superset = gid;
      if (!gid) {
        current = null;
        return;
      }
      if (!current || current.id !== gid) {
        current = { id: gid, items: [] };
        runs.push(current);
      }
      current.items.push(ex);
    });
    var seen = {};
    runs.forEach(function (run) {
      if (run.items.length < 2) {
        run.items.forEach(function (ex) { ex.superset = ''; });
        return;
      }
      if (seen[run.id]) {
        run.id = uid('ss');
        run.items.forEach(function (ex) { ex.superset = run.id; });
      }
      seen[run.id] = true;
    });
    return list;
  }

  function supersetGroups(list) {
    var groups = [];
    var current = null;
    (list || []).forEach(function (ex, index) {
      if (ex.superset) {
        if (!current || current.id !== ex.superset) {
          current = { id: ex.superset, indexes: [], exercises: [] };
          groups.push(current);
        }
        current.indexes.push(index);
        current.exercises.push(ex);
      } else {
        current = null;
      }
    });
    return groups.filter(function (g) { return g.indexes.length > 1; });
  }

  function supersetCount(list) {
    return supersetGroups(list).length;
  }

  function normalizeTemplate(t) {
    t = t || {};
    return {
      id: t.id || uid('tpl'),
      name: String(t.name || 'Тренировка'),
      note: String(t.note || ''),
      color: pickColor(t.color),
      exercises: normalizeSupersets((Array.isArray(t.exercises) ? t.exercises : []).map(normalizeExercise))
    };
  }

  function normalizeHistory(h) {
    h = h || {};
    var exercises = (Array.isArray(h.exercises) ? h.exercises : []).map(function (e) {
      var setReps = (Array.isArray(e.setReps) ? e.setReps : []).map(function (v) {
        var n = Number(String(v == null ? '' : v).replace(',', '.').replace(/[^\d.]/g, ''));
        return isFinite(n) ? Math.round(n) : 0;
      }).filter(function (n) { return n > 0; }).slice(0, 30);
      var doneSets = Math.max(0, Number(e.doneSets) || 0);
      if (!doneSets && setReps.length) doneSets = setReps.length;
      return {
        name: String(e.name || ''),
        image: String(e.image || ''),
        sets: Math.max(0, Number(e.sets) || 0),
        doneSets: doneSets,
        reps: String(e.reps == null ? '' : e.reps),
        weight: e.weight == null ? '' : String(e.weight),
        setReps: setReps,
        superset: e.superset ? String(e.superset) : ''
      };
    });
    normalizeSupersets(exercises);
    return {
      id: h.id || uid('hist'),
      date: String(h.date || todayKey()),
      templateId: h.templateId || null,
      name: String(h.name || 'Тренировка'),
      color: pickColor(h.color),
      startedAt: Number(h.startedAt) || Date.now(),
      finishedAt: Number(h.finishedAt) || Date.now(),
      durationSec: Math.max(0, Number(h.durationSec) || 0),
      exercises: exercises,
      totalSets: exercises.reduce(function (s, e) { return s + e.doneSets; }, 0)
    };
  }

  function liftById(id) {
    return LIFTS.filter(function (l) { return l.id === id; })[0] || null;
  }

  function normalizeMaxAttempts(raw) {
    var list = Array.isArray(raw) ? raw : [];
    return list.map(function (a) {
      a = a || {};
      var lift = liftById(a.lift) ? a.lift : 'bench';
      var weight = Math.max(0, Math.min(1000, Number(String(a.weight == null ? '' : a.weight).replace(',', '.')) || 0));
      var reps = Math.max(1, Math.min(30, Math.round(Number(a.reps) || 1)));
      var e1rm = weight > 0 ? Math.round(weight * (1 + reps / 30) * 10) / 10 : 0;
      var date = /^\d{4}-\d{2}-\d{2}$/.test(String(a.date || '')) ? String(a.date) : todayKey();
      return {
        id: a.id || uid('lift'),
        date: date,
        lift: lift,
        weight: weight,
        reps: reps,
        e1rm: e1rm,
        note: String(a.note || '').slice(0, 160),
        createdAt: Number(a.createdAt) || 0
      };
    }).filter(function (a) { return a.weight > 0; })
      .sort(function (a, b) {
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        if (a.createdAt !== b.createdAt) return a.createdAt - b.createdAt;
        return a.id.localeCompare(b.id);
      })
      .slice(-500);
  }

  function clampNumber(value, min, max, fallback) {
    var n = Number(String(value == null ? '' : value).replace(',', '.'));
    if (!isFinite(n)) n = fallback;
    return Math.max(min, Math.min(max, n));
  }

  /* Ежедневная отметка самочувствия: сон (ч), энергия и крепатура (1–5). */
  function normalizeWellbeing(raw) {
    var list = Array.isArray(raw) ? raw : [];
    var byDate = {};
    list.forEach(function (item) {
      item = item || {};
      var date = /^\d{4}-\d{2}-\d{2}$/.test(String(item.date || '')) ? String(item.date) : '';
      if (!date) return;
      var sleep = clampNumber(item.sleep, 0, 14, 7);
      sleep = Math.round(sleep * 10) / 10;
      var energy = Math.round(clampNumber(item.energy, 1, 5, 3));
      var soreness = Math.round(clampNumber(item.soreness, 1, 5, 2));
      var createdAt = Number(item.createdAt) || 0;
      var prev = byDate[date];
      if (prev && prev.createdAt > createdAt) return;
      byDate[date] = {
        id: item.id || uid('well'),
        date: date,
        sleep: sleep,
        energy: energy,
        soreness: soreness,
        createdAt: createdAt || Date.now()
      };
    });
    return Object.keys(byDate).sort().map(function (key) { return byDate[key]; }).slice(-400);
  }

  function normalizeNutrition(raw) {
    var base = emptyNutrition();
    raw = raw && typeof raw === 'object' ? raw : {};
    var p = raw.profile && typeof raw.profile === 'object' ? raw.profile : {};
    var profile = {
      configured: !!p.configured,
      sex: p.sex === 'f' ? 'f' : 'm',
      age: clampNumber(p.age, 14, 100, base.profile.age),
      height: clampNumber(p.height, 120, 230, base.profile.height),
      weight: clampNumber(p.weight, 35, 250, base.profile.weight),
      activity: ['sedentary', 'light', 'moderate', 'high', 'extra'].indexOf(p.activity) > -1 ? p.activity : base.profile.activity,
      goal: ['lose', 'maintain', 'gain'].indexOf(p.goal) > -1 ? p.goal : base.profile.goal,
      pace: ['slow', 'standard', 'fast'].indexOf(p.pace) > -1 ? p.pace : base.profile.pace,
      days: Math.max(0, Math.min(7, Math.round(Number(p.days) || 0)))
    };
    var diary = {};
    var mealKinds = ['breakfast', 'lunch', 'dinner', 'snack'];
    if (raw.diary && typeof raw.diary === 'object') {
      Object.keys(raw.diary).slice(-730).forEach(function (key) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return;
        var day = raw.diary[key];
        var meals = Array.isArray(day && day.meals) ? day.meals : [];
        diary[key] = {
          meals: meals.slice(0, 100).map(function (m) {
            m = m || {};
            var grams = clampNumber(m.grams, 1, 5000, 100);
            return {
              id: m.id || uid('meal'),
              name: String(m.name || 'Продукт').slice(0, 90),
              grams: Math.round(grams),
              kcal: Math.max(0, Math.min(5000, Math.round(Number(m.kcal) || 0))),
              protein: Math.max(0, Math.min(500, Math.round((Number(m.protein) || 0) * 10) / 10)),
              fat: Math.max(0, Math.min(500, Math.round((Number(m.fat) || 0) * 10) / 10)),
              carbs: Math.max(0, Math.min(800, Math.round((Number(m.carbs) || 0) * 10) / 10)),
              fiber: Math.max(0, Math.min(200, Math.round((Number(m.fiber) || 0) * 10) / 10)),
              meal: mealKinds.indexOf(m.meal) > -1 ? m.meal : 'snack',
              time: /^\d{2}:\d{2}$/.test(String(m.time || '')) ? String(m.time) : '',
              source: m.source === 'custom' ? 'custom' : 'food'
            };
          })
        };
      });
    }
    var weights = (Array.isArray(raw.weights) ? raw.weights : []).map(function (w) {
      w = w || {};
      return {
        id: w.id || uid('weight'),
        date: /^\d{4}-\d{2}-\d{2}$/.test(String(w.date || '')) ? String(w.date) : todayKey(),
        weight: clampNumber(w.weight, 35, 250, profile.weight)
      };
    }).sort(function (a, b) { return a.date.localeCompare(b.date); }).slice(-365);
    var custom = null;
    if (raw.customTargets && typeof raw.customTargets === 'object') {
      custom = {
        calories: Math.round(clampNumber(raw.customTargets.calories, 800, 6000, 2000)),
        protein: Math.round(clampNumber(raw.customTargets.protein, 0, 500, 120)),
        fat: Math.round(clampNumber(raw.customTargets.fat, 0, 300, 60)),
        carbs: Math.round(clampNumber(raw.customTargets.carbs, 0, 800, 220)),
        fiber: Math.round(clampNumber(raw.customTargets.fiber, 0, 100, 30)),
        water: Math.round(clampNumber(raw.customTargets.water, 500, 8000, 2500))
      };
    }
    return {
      profile: profile,
      diary: diary,
      weights: weights,
      customTargets: custom
    };
  }

  function sanitize(raw) {
    if (!raw || typeof raw !== 'object') return seedState();
    var base = emptyState();
    var s = {
      version: VERSION,
      profile: { name: raw.profile && raw.profile.name ? String(raw.profile.name) : '' },
      templates: Array.isArray(raw.templates) ? raw.templates.map(normalizeTemplate) : [],
      schedule: Array.isArray(raw.schedule) ? raw.schedule.slice(0, 7).map(function (x) { return x || null; }) : base.schedule,
      overrides: raw.overrides && typeof raw.overrides === 'object' ? raw.overrides : {},
      history: Array.isArray(raw.history) ? raw.history.map(normalizeHistory) : [],
      active: raw.active && typeof raw.active === 'object' ? raw.active : null,
      maxAttempts: normalizeMaxAttempts(raw.maxAttempts),
      nutrition: normalizeNutrition(raw.nutrition),
      wellbeing: normalizeWellbeing(raw.wellbeing),
      settings: Object.assign({}, base.settings, raw.settings || {})
    };
    while (s.schedule.length < 7) s.schedule.push(null);
    var ids = {};
    s.templates.forEach(function (t) { ids[t.id] = true; });
    s.schedule = s.schedule.map(function (id) { return id && ids[id] ? id : null; });
    Object.keys(s.overrides).forEach(function (k) {
      var o = s.overrides[k];
      if (!o || typeof o !== 'object' || (o.templateId && !ids[o.templateId])) {
        if (o && o.templateId && !ids[o.templateId]) s.overrides[k] = { templateId: null };
      }
    });
    if (s.active) {
      try {
        var a = s.active;
        if (!a.startedAt || !Array.isArray(a.exercises)) s.active = null;
        else {
          s.active.exercises = a.exercises.map(function (e) {
            var count = Math.max(1, Math.min(30, Number(e.sets) || 1));
            var doneRaw = Array.isArray(e.done) ? e.done : [];
            var repsRaw = Array.isArray(e.repsDone) ? e.repsDone : [];
            var done = [];
            var repsDone = [];
            for (var si = 0; si < count; si++) {
              done.push(!!doneRaw[si]);
              repsDone.push(repsRaw[si] == null ? '' : String(repsRaw[si]));
            }
            return {
              id: e.id || uid('aex'),
              name: String(e.name || ''),
              image: String(e.image || ''),
              sets: count,
              reps: String(e.reps == null ? '10' : e.reps),
              weight: e.weight == null ? '' : String(e.weight),
              note: String(e.note || ''),
              superset: e.superset ? String(e.superset) : '',
              done: done,
              repsDone: repsDone
            };
          });
          normalizeSupersets(s.active.exercises);
          s.active.restEnd = Number(a.restEnd) || null;
          s.active.restStartedAt = Number(a.restStartedAt) || null;
          s.active.restDuration = Number(a.restDuration) || null;
        }
      } catch (e) { s.active = null; }
    }
    if (s.active) s.active.color = pickColor(s.active.color);
    s.settings.restSec = Math.max(15, Math.min(300, Number(s.settings.restSec) || 90));
    s.settings.sound = !!s.settings.sound;
    s.settings.vibration = !!s.settings.vibration;
    s.settings.notifications = !!s.settings.notifications;
    s.settings.onlineAssistant = s.settings.onlineAssistant !== false;
    if (['light', 'dark', 'auto'].indexOf(s.settings.theme) < 0) s.settings.theme = 'light';
    /* Старые пользователи уже пользуются приложением — обучение им не показываем.
       Новый чистый профиль получает onboarded: false в emptyState/seedState. */
    var hadOnboardingFlag = !!(raw.settings && typeof raw.settings.onboarded === 'boolean');
    s.settings.onboarded = hadOnboardingFlag ? !!raw.settings.onboarded : true;
    return s;
  }

  var storageOk = true;
  var memoryState = null;
  var lastError = '';

  function load() {
    var raw = null;
    try {
      raw = window.localStorage.getItem(KEY);
    } catch (e) {
      storageOk = false;
      lastError = e.message;
    }
    if (raw) {
      try {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.version) return sanitize(parsed);
      } catch (e) {
        lastError = 'Не удалось прочитать сохранённые данные';
      }
    }
    return seedState();
  }

  function save(state) {
    memoryState = state;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
      lastError = '';
      return { ok: true };
    } catch (e) {
      storageOk = false;
      lastError = e && e.name === 'QuotaExceededError'
        ? 'Не хватает памяти браузера. Удалите загруженные фото или старые записи.'
        : 'Не удалось сохранить данные: ' + (e.message || e);
      return { ok: false, error: lastError };
    }
  }

  function getTemplate(state, id) {
    return state.templates.filter(function (t) { return t.id === id; })[0] || null;
  }

  function hasOwn(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }

  function getDayPlan(state, key) {
    var date = parseKey(key);
    var wd = weekdayIndex(date);
    var overridden = hasOwn(state.overrides, key);
    var override = overridden ? state.overrides[key] : null;
    var templateId = null;
    if (overridden) {
      templateId = override && override.templateId ? override.templateId : null;
    } else {
      templateId = state.schedule[wd] || null;
    }
    var template = templateId ? getTemplate(state, templateId) : null;
    var sessions = state.history.filter(function (h) { return h.date === key; })
      .sort(function (a, b) { return b.finishedAt - a.finishedAt; });
    return {
      key: key,
      date: date,
      wd: wd,
      template: template,
      templateId: template ? template.id : null,
      sessions: sessions,
      completed: sessions.length > 0,
      isOverride: overridden,
      rest: !template,
      isToday: key === todayKey(),
      isPast: key < todayKey()
    };
  }

  function sessionsForWeek(state, monday) {
    var from = dateKey(monday);
    var to = dateKey(addDays(monday, 6));
    return state.history.filter(function (h) { return h.date >= from && h.date <= to; });
  }

  function weekStats(state, monday) {
    var planned = 0;
    var doneDays = {};
    var sessions = 0;
    for (var i = 0; i < 7; i++) {
      var key = dateKey(addDays(monday, i));
      var plan = getDayPlan(state, key);
      if (plan.template) planned++;
      if (plan.sessions.length) {
        doneDays[key] = true;
        sessions += plan.sessions.length;
      }
    }
    return {
      planned: planned,
      doneDays: Object.keys(doneDays).length,
      sessions: sessions,
      totalSets: sessionsForWeek(state, monday).reduce(function (s, h) { return s + (h.totalSets || 0); }, 0)
    };
  }

  function lastWeeks(state, n) {
    var current = startOfWeek(new Date());
    var out = [];
    for (var i = n - 1; i >= 0; i--) {
      var monday = addDays(current, -7 * i);
      var ws = weekStats(state, monday);
      out.push({
        monday: monday,
        key: dateKey(monday),
        week: isoWeek(monday),
        planned: ws.planned,
        done: ws.doneDays,
        sessions: ws.sessions,
        current: i === 0
      });
    }
    return out;
  }

  function streakWeeks(state) {
    var current = startOfWeek(new Date());
    var count = 0;
    var idx = 0;
    if (sessionsForWeek(state, current).length === 0) idx = 1;
    for (var i = idx; i < 260; i++) {
      var monday = addDays(current, -7 * i);
      if (sessionsForWeek(state, monday).length) count++;
      else break;
    }
    return count;
  }

  function overallStats(state) {
    var totalSets = state.history.reduce(function (s, h) { return s + (h.totalSets || 0); }, 0);
    var totalSec = state.history.reduce(function (s, h) { return s + (Number(h.durationSec) || 0); }, 0);
    var currentMonday = startOfWeek(new Date());
    var thisWeek = sessionsForWeek(state, currentMonday).length;
    var prsBySession = personalRecords(state);
    var prs = Object.keys(prsBySession).reduce(function (s, id) { return s + prsBySession[id]; }, 0);
    var names = {};
    state.history.forEach(function (h) {
      (h.exercises || []).forEach(function (ex) { if (ex.name) names[normalize(ex.name)] = 1; });
    });
    return {
      workouts: state.history.length,
      totalSets: totalSets,
      thisWeek: thisWeek,
      streak: streakWeeks(state),
      minutes: Math.round(totalSec / 60),
      avgMinutes: state.history.length ? Math.round(totalSec / 60 / state.history.length) : 0,
      prs: prs,
      prsBySession: prsBySession,
      exercises: Object.keys(names).length
    };
  }

  function weightValue(value) {
    var m = String(value == null ? '' : value).replace(',', '.').match(/\d+(?:\.\d+)?/);
    return m ? parseFloat(m[0]) : 0;
  }

  function estimateSetMetric(weight, reps) {
    var w = Number(weight) || 0;
    var n = Number(reps) || 0;
    if (!(n > 0)) return 0;
    return w > 0 ? w * (1 + n / 30) : n;
  }

  function personalRecords(state) {
    var list = (state.history || []).slice().sort(function (a, b) {
      return a.date === b.date ? (Number(a.finishedAt) || 0) - (Number(b.finishedAt) || 0) : a.date.localeCompare(b.date);
    });
    var best = {};
    var counts = {};
    list.forEach(function (h) {
      var sessionBest = {};
      (h.exercises || []).forEach(function (ex) {
        var reps = (Array.isArray(ex.setReps) ? ex.setReps : []).map(function (n) { return Number(n) || 0; }).filter(function (n) { return n > 0; });
        if (!reps.length) return;
        var key = normalize(ex.name);
        if (!key) return;
        var w = weightValue(ex.weight);
        var metric = reps.reduce(function (m, n) { return Math.max(m, estimateSetMetric(w, n)); }, 0);
        if (!(metric > 0)) return;
        if (!(sessionBest[key] >= metric)) sessionBest[key] = metric;
      });
      var count = 0;
      Object.keys(sessionBest).forEach(function (key) {
        var metric = sessionBest[key];
        if (best[key] == null) {
          best[key] = metric;
        } else if (metric > best[key] * 1.0001) {
          count++;
          best[key] = metric;
        }
      });
      if (count) counts[h.id] = count;
    });
    return counts;
  }

  function groupBalance(state, days) {
    days = Math.max(7, Math.min(120, Number(days) || 28));
    var since = dateKey(addDays(new Date(), -(days - 1)));
    var totals = {};
    GROUPS.forEach(function (g) { totals[g] = 0; });
    var total = 0;
    (state.history || []).forEach(function (h) {
      if (!h.date || h.date < since) return;
      (h.exercises || []).forEach(function (ex) {
        var sets = Number(ex.doneSets) || 0;
        if (!(sets > 0)) return;
        var cat = catalogByName(ex.name);
        var group = cat && GROUPS.indexOf(cat.group) > -1 ? cat.group : '';
        if (!group) return;
        totals[group] += sets;
        total += sets;
      });
    });
    var items = GROUPS.map(function (group) {
      return {
        group: group,
        sets: totals[group],
        pct: total ? Math.round(totals[group] / total * 100) : 0
      };
    });
    var active = items.filter(function (i) { return i.sets > 0; }).sort(function (a, b) { return b.sets - a.sets; });
    return {
      days: days,
      total: total,
      items: items,
      top: active[0] || null,
      low: active[active.length - 1] || null
    };
  }

  function weeklySummaries(state, n) {
    n = Math.max(1, Math.min(26, Number(n) || 8));
    var current = startOfWeek(new Date());
    var prsBySession = personalRecords(state);
    var out = [];
    for (var i = n - 1; i >= 0; i--) {
      var monday = addDays(current, -7 * i);
      var ws = weekStats(state, monday);
      var sessions = sessionsForWeek(state, monday);
      var sets = 0;
      var exercises = 0;
      var minutes = 0;
      var prs = 0;
      sessions.forEach(function (h) {
        sets += Number(h.totalSets) || 0;
        minutes += Math.round((Number(h.durationSec) || 0) / 60);
        prs += Number(prsBySession[h.id]) || 0;
        (h.exercises || []).forEach(function (ex) {
          if (!(Number(ex.doneSets) > 0)) return;
          exercises++;
        });
      });
      out.push({
        monday: monday,
        key: dateKey(monday),
        week: isoWeek(monday),
        range: monthRangeLabel(monday),
        planned: ws.planned,
        doneDays: ws.doneDays,
        sessions: sessions.length,
        sets: sets,
        exercises: exercises,
        minutes: minutes,
        prs: prs,
        current: i === 0
      });
    }
    return out;
  }

  function estimateMinutes(template) {
    if (!template || !template.exercises.length) return 0;
    var sets = template.exercises.reduce(function (s, e) { return s + (Number(e.sets) || 0); }, 0);
    var raw = sets * 2.2 + template.exercises.length * 2.5;
    return Math.max(15, Math.round(raw / 5) * 5);
  }

  function exerciseCountLabel(n) {
    var n10 = n % 10;
    var n100 = n % 100;
    var word = 'упражнений';
    if (n10 === 1 && n100 !== 11) word = 'упражнение';
    else if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) word = 'упражнения';
    return n + ' ' + word;
  }

  function exportJson(state) {
    return JSON.stringify({
      app: 'Мой фитнес',
      exportedAt: new Date().toISOString(),
      state: state
    }, null, 2);
  }

  function validateImport(data) {
    var payload = data && data.state ? data.state : data;
    if (!payload || typeof payload !== 'object') throw new Error('Файл не похож на резервную копию');
    if (!Array.isArray(payload.templates) || !Array.isArray(payload.history)) throw new Error('В файле нет данных о тренировках');
    var result = sanitize(payload);
    /* Восстановление из копии не должно запускать первичное обучение. */
    result.settings.onboarded = true;
    return result;
  }

  window.Store = {
    KEY: KEY,
    VERSION: VERSION,
    DAYS_SHORT: DAYS_SHORT,
    DAYS_FULL: DAYS_FULL,
    MONTHS_GEN: MONTHS_GEN,
    MONTHS_SHORT: MONTHS_SHORT,
    COLORS: COLORS,
    GROUPS: GROUPS,
    LIFTS: LIFTS,
    CATALOG: CATALOG,
    catalogByName: catalogByName,
    searchCatalog: searchCatalog,
    normalize: normalize,
    uid: uid,
    dateKey: dateKey,
    parseKey: parseKey,
    todayKey: todayKey,
    addDays: addDays,
    startOfWeek: startOfWeek,
    weekdayIndex: weekdayIndex,
    isoWeek: isoWeek,
    monthRangeLabel: monthRangeLabel,
    dayDateLabel: dayDateLabel,
    fullDateLabel: fullDateLabel,
    relativeLabel: relativeLabel,
    formatDuration: formatDuration,
    plural: plural,
    formatClock: formatClock,
    targetReps: targetReps,
    clone: clone,
    makeExercise: makeExercise,
    emptyState: emptyState,
    emptyNutrition: emptyNutrition,
    seedState: seedState,
    normalizeTemplate: normalizeTemplate,
    normalizeSupersets: normalizeSupersets,
    supersetGroups: supersetGroups,
    supersetCount: supersetCount,
    normalizeMaxAttempts: normalizeMaxAttempts,
    normalizeNutrition: normalizeNutrition,
    normalizeWellbeing: normalizeWellbeing,
    load: load,
    save: save,
    getTemplate: getTemplate,
    getDayPlan: getDayPlan,
    weekStats: weekStats,
    sessionsForWeek: sessionsForWeek,
    lastWeeks: lastWeeks,
    streakWeeks: streakWeeks,
    overallStats: overallStats,
    weeklySummaries: weeklySummaries,
    weightValue: weightValue,
    personalRecords: personalRecords,
    groupBalance: groupBalance,
    estimateSetMetric: estimateSetMetric,
    estimateMinutes: estimateMinutes,
    exerciseCountLabel: exerciseCountLabel,
    exportJson: exportJson,
    validateImport: validateImport,
    pickColor: pickColor,
    hasOwn: hasOwn
  };
})();
