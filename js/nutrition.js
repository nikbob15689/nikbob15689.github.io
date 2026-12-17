/* Питание: калькулятор КБЖУ, дневник продуктов, вес и база рекомендаций */
(function () {
  'use strict';

  var App = window.App;
  var S = window.Store;
  var U = window.UI;
  var esc = U.esc;
  var D = window.NutritionData || { SOURCES: [], FOODS: [], GUIDES: [], MEAL_IDEAS: [], DISCLAIMER: '' };

  var MEALS = [
    { id: 'breakfast', title: 'Завтрак', icon: 'coffee' },
    { id: 'lunch', title: 'Обед', icon: 'salad' },
    { id: 'dinner', title: 'Ужин', icon: 'apple' },
    { id: 'snack', title: 'Перекус', icon: 'bolt' }
  ];

  var ACTIVITIES = [
    { id: 'sedentary', title: 'Сидячий', hint: 'почти без тренировок', factor: 1.2 },
    { id: 'light', title: 'Лёгкий', hint: '1–2 тренировки', factor: 1.375 },
    { id: 'moderate', title: 'Средний', hint: '3–4 тренировки', factor: 1.55 },
    { id: 'high', title: 'Высокий', hint: '5–6 тренировок', factor: 1.725 },
    { id: 'extra', title: 'Очень высокий', hint: 'ежедневно + физическая работа', factor: 1.9 }
  ];

  var GOALS = [
    { id: 'lose', title: 'Похудение', hint: 'дефицит калорий' },
    { id: 'maintain', title: 'Поддержание', hint: 'вес без изменений' },
    { id: 'gain', title: 'Набор массы', hint: 'небольшой профицит' }
  ];

  var PACES = [
    { id: 'slow', title: 'Мягкий' },
    { id: 'standard', title: 'Стандарт' },
    { id: 'fast', title: 'Быстрый' }
  ];

  App.ui.nutritionTab = App.ui.nutritionTab || 'today';
  App.ui.nutritionDate = App.ui.nutritionDate || S.todayKey();
  App.ui.nutritionFoodQuery = App.ui.nutritionFoodQuery || '';
  App.ui.nutritionFoodGroup = App.ui.nutritionFoodGroup || '';
  App.ui.nutritionGuideOpen = App.ui.nutritionGuideOpen || [];

  /* ------------------------------------------------------------------ */
  /* Расчёты                                                             */
  /* ------------------------------------------------------------------ */

  function toNum(value, fallback) {
    var n = Number(String(value == null ? '' : value).replace(',', '.'));
    return isFinite(n) ? n : fallback;
  }

  function clamp(value, min, max, fallback) {
    var n = toNum(value, fallback);
    return Math.max(min, Math.min(max, n));
  }

  function roundTo(value, step) {
    step = step || 1;
    return Math.round((Number(value) || 0) / step) * step;
  }

  function fmt(value, digits) {
    var v = Number(value) || 0;
    if (digits === 0) return String(Math.round(v));
    var fixed = v.toFixed(digits == null ? 1 : digits);
    if (/\.0+$/.test(fixed)) fixed = fixed.replace(/\.0+$/, '');
    return fixed.replace('.', ',');
  }

  function fmtKcal(value) {
    return String(Math.round(Number(value) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  function nutrition() {
    if (!App.state.nutrition) App.state.nutrition = S.emptyNutrition();
    return App.state.nutrition;
  }

  function profile() {
    return nutrition().profile;
  }

  function activityById(id) {
    return ACTIVITIES.filter(function (a) { return a.id === id; })[0] || ACTIVITIES[2];
  }

  function goalLabel(id) {
    var found = GOALS.filter(function (g) { return g.id === id; })[0];
    return found ? found.title : 'Поддержание';
  }

  function paceLabel(id) {
    var found = PACES.filter(function (p) { return p.id === id; })[0];
    return found ? found.title : 'Стандарт';
  }

  function mealById(id) {
    return MEALS.filter(function (m) { return m.id === id; })[0] || MEALS[3];
  }

  function foodById(id) {
    return (D.FOODS || []).filter(function (f) { return f.id === id; })[0] || null;
  }

  function guideById(id) {
    return (D.GUIDES || []).filter(function (g) { return g.id === id; })[0] || null;
  }

  function sourceById(id) {
    return (D.SOURCES || []).filter(function (s) { return s.id === id; })[0] || null;
  }

  function defaultMeal() {
    var h = new Date().getHours();
    if (h < 11) return 'breakfast';
    if (h < 16) return 'lunch';
    if (h < 21) return 'dinner';
    return 'snack';
  }

  function calcTargets(p, custom) {
    p = p || profile();
    var weight = clamp(p.weight, 35, 250, 75);
    var height = clamp(p.height, 120, 230, 175);
    var age = clamp(p.age, 14, 100, 30);
    var bmr = Math.round(10 * weight + 6.25 * height - 5 * age + (p.sex === 'f' ? -161 : 5));
    var factor = activityById(p.activity).factor;
    var tdee = Math.round(bmr * factor);
    var goal = p.goal === 'lose' || p.goal === 'gain' ? p.goal : 'maintain';
    var pace = p.pace === 'slow' || p.pace === 'fast' ? p.pace : 'standard';
    var adjust = 0;
    if (goal === 'lose') adjust = pace === 'slow' ? -0.1 : pace === 'fast' ? -0.2 : -0.15;
    else if (goal === 'gain') adjust = pace === 'slow' ? 0.05 : pace === 'fast' ? 0.15 : 0.1;
    var floor = p.sex === 'f' ? 1200 : 1400;
    var calories = Math.max(floor, roundTo(tdee * (1 + adjust), 10));
    var proteinPerKg = goal === 'lose' ? 2.2 : goal === 'gain' ? 2 : 1.7;
    var protein = Math.round(weight * proteinPerKg);
    var fat = Math.round(weight * 0.9);
    var carbs = Math.round(Math.max(0, calories - protein * 4 - fat * 9) / 4);
    var fiber = Math.round(calories / 1000 * 14);
    var water = roundTo(weight * 35, 100);
    var result = {
      bmr: bmr,
      tdee: tdee,
      calories: calories,
      protein: protein,
      fat: fat,
      carbs: carbs,
      fiber: fiber,
      water: water,
      goal: goal,
      pace: pace,
      adjust: adjust,
      custom: false,
      floor: calories === floor && tdee * (1 + adjust) < floor
    };
    if (custom) {
      result.calories = Math.round(clamp(custom.calories, 800, 6000, result.calories));
      result.protein = Math.round(clamp(custom.protein, 0, 500, result.protein));
      result.fat = Math.round(clamp(custom.fat, 0, 300, result.fat));
      result.carbs = Math.round(clamp(custom.carbs, 0, 800, result.carbs));
      result.fiber = Math.round(clamp(custom.fiber, 0, 100, result.fiber));
      result.water = Math.round(clamp(custom.water, 500, 8000, result.water));
      result.custom = true;
    }
    return result;
  }

  function targets() {
    return calcTargets(profile(), nutrition().customTargets);
  }

  function dayEntry(date) {
    var n = nutrition();
    var day = n.diary[date];
    return day && Array.isArray(day.meals) ? day.meals : [];
  }

  function ensureDay(date) {
    var n = nutrition();
    if (!n.diary[date] || !Array.isArray(n.diary[date].meals)) n.diary[date] = { meals: [] };
    return n.diary[date];
  }

  function allEntries() {
    var count = 0;
    var diary = nutrition().diary || {};
    Object.keys(diary).forEach(function (key) {
      if (diary[key] && Array.isArray(diary[key].meals)) count += diary[key].meals.length;
    });
    return count;
  }

  function dayTotals(entries) {
    var t = { kcal: 0, protein: 0, fat: 0, carbs: 0, fiber: 0 };
    (entries || []).forEach(function (e) {
      t.kcal += Number(e.kcal) || 0;
      t.protein += Number(e.protein) || 0;
      t.fat += Number(e.fat) || 0;
      t.carbs += Number(e.carbs) || 0;
      t.fiber += Number(e.fiber) || 0;
    });
    return t;
  }

  function mealsOf(entries, mealId) {
    return (entries || []).filter(function (e) { return e.meal === mealId; });
  }

  function pct(value, target) {
    if (!(target > 0)) return 0;
    return Math.max(0, Math.min(100, Math.round((Number(value) || 0) / target * 100)));
  }

  function commitNutrition() {
    App.state.nutrition = S.normalizeNutrition(App.state.nutrition);
    App.persist();
  }

  function dateLabel(key) {
    var rel = S.relativeLabel(key);
    return rel ? rel + ', ' + S.dayDateLabel(key) : S.fullDateLabel(key);
  }

  /* ------------------------------------------------------------------ */
  /* Общие элементы                                                      */
  /* ------------------------------------------------------------------ */

  function ring(consumed, target) {
    var value = target > 0 ? Math.min(100, Math.round(consumed / target * 100)) : 0;
    var r = 52;
    var c = 2 * Math.PI * r;
    var offset = c * (1 - value / 100);
    return '<div class="nutri-ring">' +
      '<svg viewBox="0 0 120 120" aria-hidden="true">' +
      '<circle class="nutri-ring__track" cx="60" cy="60" r="' + r + '"></circle>' +
      '<circle class="nutri-ring__bar" cx="60" cy="60" r="' + r + '" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + offset.toFixed(1) + '"></circle>' +
      '</svg>' +
      '<span class="nutri-ring__label"><b>' + fmtKcal(consumed) + '</b><small>из ' + fmtKcal(target) + ' ккал</small></span>' +
      '</div>';
  }

  function macroCard(name, value, target, unit, iconName, tone) {
    var p = pct(value, target);
    var left = Math.max(0, target - value);
    return '<article class="nutri-macro nutri-macro--' + tone + '">' +
      '<div class="nutri-macro__top"><span class="nutri-macro__name">' + U.icon(iconName, 13) + esc(name) + '</span>' +
      '<span class="nutri-macro__pct">' + p + '%</span></div>' +
      '<strong>' + fmt(value) + '<small> / ' + fmt(target) + ' ' + esc(unit) + '</small></strong>' +
      '<div class="nutri-bar"><i style="width:' + p + '%"></i></div>' +
      '<p>' + (left > 0 ? 'осталось ' + fmt(left) + ' ' + esc(unit) : 'норма закрыта') + '</p>' +
      '</article>';
  }

  function macroSummary(name, value, target, unit) {
    return '<span class="nutri-chip"><i>' + esc(name) + '</i><b>' + fmt(value) + '</b><small>/' + fmt(target) + ' ' + esc(unit) + '</small></span>';
  }

  function sectionHead(title, subtitle, action) {
    return '<div class="nutri-card__head"><div><h3>' + esc(title) + '</h3>' + (subtitle ? '<p>' + esc(subtitle) + '</p>' : '') + '</div>' + (action || '') + '</div>';
  }

  function disclaimerCard() {
    return '<div class="nutri-disclaimer">' + U.icon('alert', 15) + '<span>' + esc(D.DISCLAIMER) + '</span></div>';
  }

  /* ------------------------------------------------------------------ */
  /* Рендер вкладки «Сегодня»                                            */
  /* ------------------------------------------------------------------ */

  function setupCard() {
    return '<article class="nutri-setup">' +
      '<span class="nutri-setup__art">' + U.icon('apple', 34) + '</span>' +
      '<span class="eyebrow">Калькулятор КБЖУ</span>' +
      '<h3>Соберите личную норму</h3>' +
      '<p>Укажите пол, возраст, рост, вес и активность. Приложение посчитает базовый обмен по формуле Миффлина–Сан Жеора, калории под цель и нормы белков, жиров, углеводов, клетчатки и воды.</p>' +
      '<ul class="nutri-setup__list">' +
      '<li>' + U.icon('check', 13) + 'Похудение, поддержание или набор массы</li>' +
      '<li>' + U.icon('check', 13) + 'Дневник продуктов и примеры блюд</li>' +
      '<li>' + U.icon('check', 13) + 'Рекомендации с источниками</li>' +
      '</ul>' +
      '<button type="button" class="btn btn--primary btn--wide" data-action="nutri-profile">' + U.icon('target', 17) + ' Рассчитать норму</button>' +
      '</article>';
  }

  function calorieHero(t, totals) {
    var left = t.calories - totals.kcal;
    var adjustText = t.adjust === 0
      ? 'Норма поддержания'
      : (t.adjust < 0 ? 'Дефицит ' : 'Профицит ') + Math.abs(Math.round(t.adjust * 100)) + '%';
    return '<article class="nutri-hero" data-goal="' + esc(t.goal) + '">' +
      '<div class="nutri-hero__top"><span class="eyebrow">' + U.icon('flame', 13) + ' Калории</span>' +
      '<button type="button" class="text-btn" data-action="nutri-profile">Изменить</button></div>' +
      '<div class="nutri-hero__main">' +
      ring(totals.kcal, t.calories) +
      '<div class="nutri-hero__info">' +
      '<h3>' + (left >= 0 ? 'Осталось ' + fmtKcal(left) + ' ккал' : 'Перебор ' + fmtKcal(Math.abs(left)) + ' ккал') + '</h3>' +
      '<p>' + esc(goalLabel(t.goal)) + ' · ' + esc(adjustText) + '</p>' +
      '<div class="nutri-hero__facts">' +
      '<span><b>' + fmtKcal(t.calories) + '</b><small>цель</small></span>' +
      '<span><b>' + fmtKcal(t.tdee) + '</b><small>расход</small></span>' +
      '<span><b>' + fmtKcal(t.bmr) + '</b><small>обмен</small></span>' +
      '</div></div></div>' +
      '<div class="nutri-hero__actions">' +
      '<button type="button" class="btn btn--primary btn--small" data-action="nutri-add-food">' + U.icon('plus', 15) + ' Добавить еду</button>' +
      '<button type="button" class="btn btn--soft btn--small" data-action="nutri-targets">' + U.icon('target', 15) + ' Свои нормы</button>' +
      '</div>' +
      '</article>';
  }

  function mealsCard(date) {
    var entries = dayEntry(date);
    var rows = MEALS.map(function (meal) {
      var list = mealsOf(entries, meal.id);
      var totals = dayTotals(list);
      return '<button type="button" class="nutri-meal-row" data-action="nutri-add-food" data-meal="' + meal.id + '" data-date="' + esc(date) + '">' +
        '<span class="nutri-meal-row__icon">' + U.icon(meal.icon, 16) + '</span>' +
        '<span class="nutri-meal-row__text"><strong>' + esc(meal.title) + '</strong>' +
        '<small>' + (list.length ? list.length + ' ' + S.plural(list.length, 'запись', 'записи', 'записей') + ' · ' + fmtKcal(totals.kcal) + ' ккал' : 'Добавить продукт') + '</small></span>' +
        '<span class="nutri-meal-row__add">' + U.icon('plus', 16) + '</span>' +
        '</button>';
    }).join('');
    return '<section class="nutri-card">' +
      sectionHead('Приёмы пищи', dateLabel(date), '<button type="button" class="icon-btn icon-btn--sm" data-action="nutri-add-food" aria-label="Добавить продукт">' + U.icon('plus', 17) + '</button>') +
      '<div class="nutri-meal-list">' + rows + '</div>' +
      '</section>';
  }

  function waterCard(t) {
    return '<article class="nutri-mini">' +
      '<span class="nutri-mini__icon nutri-mini__icon--water">' + U.icon('droplet', 18) + '</span>' +
      '<div class="nutri-mini__text"><small>Вода</small><strong>' + fmt(t.water / 1000, 1) + ' л</strong><span>ориентир 35 мл на кг</span></div>' +
      '</article>';
  }

  function tipCard() {
    var p = profile();
    var id = p.goal === 'lose' ? 'lose' : p.goal === 'gain' ? 'gain' : 'maintain';
    var guide = guideById(id) || (D.GUIDES || [])[0];
    if (!guide) return '';
    return '<article class="nutri-tip">' +
      '<span class="nutri-tip__icon">' + U.icon('sparkles', 18) + '</span>' +
      '<div><span class="eyebrow">Совет</span><strong>' + esc(guide.title) + '</strong><p>' + esc(guide.summary) + '</p></div>' +
      '<button type="button" class="text-btn" data-action="nutri-tab" data-tab="guide">Все</button>' +
      '</article>';
  }

  function todayView(t) {
    var date = S.todayKey();
    var entries = dayEntry(date);
    var totals = dayTotals(entries);
    var html = '';
    if (!profile().configured) {
      html += setupCard();
    } else {
      html += calorieHero(t, totals);
      html += '<div class="nutri-macros">' +
        macroCard('Белки', totals.protein, t.protein, 'г', 'bolt', 'protein') +
        macroCard('Жиры', totals.fat, t.fat, 'г', 'droplet', 'fat') +
        macroCard('Углеводы', totals.carbs, t.carbs, 'г', 'activity', 'carbs') +
        macroCard('Клетчатка', totals.fiber, t.fiber, 'г', 'salad', 'fiber') +
        '</div>';
    }
    html += mealsCard(date);
    html += '<div class="nutri-duo">' + waterCard(t) +
      '<article class="nutri-mini"><span class="nutri-mini__icon">' + U.icon('scale', 18) + '</span>' +
      '<div class="nutri-mini__text"><small>Вес</small><strong>' + (latestWeight() ? fmt(latestWeight().weight, 1) + ' кг' : '—') + '</strong>' +
      '<span>' + (latestWeight() ? weightTrendText() : 'Добавьте первое взвешивание') + '</span></div>' +
      '<button type="button" class="icon-btn icon-btn--sm" data-action="nutri-weight-add" aria-label="Добавить вес">' + U.icon('plus', 16) + '</button></article></div>';
    if (profile().configured) html += tipCard();
    return html;
  }

  /* ------------------------------------------------------------------ */
  /* Рендер вкладки «Дневник»                                            */
  /* ------------------------------------------------------------------ */

  function entryRow(entry, date) {
    return '<button type="button" class="nutri-entry" data-action="nutri-entry" data-id="' + esc(entry.id) + '" data-date="' + esc(date) + '">' +
      '<span class="nutri-entry__icon">' + U.icon(mealById(entry.meal).icon, 15) + '</span>' +
      '<span class="nutri-entry__text"><strong>' + esc(entry.name) + '</strong>' +
      '<small>' + entry.grams + ' г · Б ' + fmt(entry.protein) + ' · Ж ' + fmt(entry.fat) + ' · У ' + fmt(entry.carbs) + '</small></span>' +
      '<span class="nutri-entry__kcal"><b>' + fmtKcal(entry.kcal) + '</b><small>ккал</small></span>' +
      '</button>';
  }

  function dateNav() {
    var date = App.ui.nutritionDate;
    var today = S.todayKey();
    var isToday = date === today;
    return '<div class="nutri-date-nav">' +
      '<button type="button" class="icon-btn" data-action="nutri-date" data-delta="-1" aria-label="Предыдущий день">' + U.icon('chevron-left', 19) + '</button>' +
      '<button type="button" class="nutri-date-nav__label" data-action="nutri-date-today">' +
      '<strong>' + esc(S.relativeLabel(date) || S.fullDateLabel(date)) + '</strong>' +
      '<small>' + esc(S.dayDateLabel(date)) + (isToday ? ' · сегодня' : '') + '</small></button>' +
      '<button type="button" class="icon-btn" data-action="nutri-date" data-delta="1" aria-label="Следующий день"' + (isToday ? ' disabled' : '') + '>' + U.icon('chevron-right', 19) + '</button>' +
      '</div>';
  }

  function daySummary(t, totals) {
    var left = t.calories - totals.kcal;
    var p = pct(totals.kcal, t.calories);
    return '<article class="nutri-daysum">' +
      '<div class="nutri-daysum__top"><div><b>' + fmtKcal(totals.kcal) + '</b><span>из ' + fmtKcal(t.calories) + ' ккал</span></div>' +
      '<span class="nutri-daysum__left' + (left < 0 ? ' is-over' : '') + '">' + (left >= 0 ? 'осталось ' + fmtKcal(left) : 'перебор ' + fmtKcal(Math.abs(left))) + '</span></div>' +
      '<div class="nutri-bar nutri-bar--lg"><i style="width:' + p + '%"></i></div>' +
      '<div class="nutri-daysum__macros">' +
      macroSummary('Б', totals.protein, t.protein, 'г') +
      macroSummary('Ж', totals.fat, t.fat, 'г') +
      macroSummary('У', totals.carbs, t.carbs, 'г') +
      macroSummary('Кл', totals.fiber, t.fiber, 'г') +
      '</div></article>';
  }

  function diaryView(t) {
    var date = App.ui.nutritionDate;
    var entries = dayEntry(date);
    var totals = dayTotals(entries);

    var mealsHtml = MEALS.map(function (meal) {
      var list = mealsOf(entries, meal.id);
      var sum = dayTotals(list);
      return '<section class="nutri-log-meal">' +
        '<header class="nutri-log-meal__head">' +
        '<span class="nutri-log-meal__icon">' + U.icon(meal.icon, 16) + '</span>' +
        '<div><strong>' + esc(meal.title) + '</strong><small>' + (list.length ? fmtKcal(sum.kcal) + ' ккал' : 'пока пусто') + '</small></div>' +
        '<button type="button" class="icon-btn icon-btn--sm" data-action="nutri-add-food" data-meal="' + meal.id + '" data-date="' + esc(date) + '" aria-label="Добавить в ' + esc(meal.title.toLowerCase()) + '">' + U.icon('plus', 17) + '</button>' +
        '</header>' +
        (list.length ? '<div class="nutri-entry-list">' + list.map(function (e) { return entryRow(e, date); }).join('') + '</div>' : '<button type="button" class="nutri-empty-row" data-action="nutri-add-food" data-meal="' + meal.id + '" data-date="' + esc(date) + '">' + U.icon('plus', 14) + ' Добавить продукт</button>') +
        '</section>';
    }).join('');

    var yesterday = S.dateKey(S.addDays(S.parseKey(date), -1));
    var canCopy = dayEntry(yesterday).length > 0;
    return dateNav() + daySummary(t, totals) +
      '<div class="section-label"><span>Дневник за день</span><span>' + entries.length + '</span></div>' +
      mealsHtml +
      weightCard() +
      '<div class="btn-row nutri-day-actions">' +
      (canCopy ? '<button type="button" class="btn btn--soft" data-action="nutri-copy-yesterday">' + U.icon('copy', 15) + ' Копировать вчера</button>' : '') +
      (entries.length ? '<button type="button" class="btn btn--ghost-danger" data-action="nutri-clear-day">' + U.icon('trash', 15) + ' Очистить день</button>' : '') +
      '</div>' +
      '<div class="source-note source-note--quiet">' + U.icon('info', 15) + '<span>КБЖУ продуктов — справочные средние значения. Точность до грамма не нужна: следите за общей картиной недели.</span></div>';
  }

  /* ------------------------------------------------------------------ */
  /* Вес                                                                 */
  /* ------------------------------------------------------------------ */

  function weightsSorted() {
    return (nutrition().weights || []).slice().sort(function (a, b) {
      return a.date === b.date ? String(a.id).localeCompare(String(b.id)) : a.date.localeCompare(b.date);
    });
  }

  function latestWeight() {
    var list = weightsSorted();
    return list.length ? list[list.length - 1] : null;
  }

  function weightTrend(days) {
    var list = weightsSorted();
    if (list.length < 2) return null;
    var latest = list[list.length - 1];
    var cutoff = S.dateKey(S.addDays(S.parseKey(latest.date), -(days || 30)));
    var older = list.filter(function (w) { return w.date >= cutoff; });
    if (older.length < 2) older = list.slice(-2);
    var first = older[0];
    return { diff: latest.weight - first.weight, from: first, to: latest };
  }

  function weightTrendText() {
    var trend = weightTrend(30);
    if (!trend) return 'нужно минимум два взвешивания';
    if (Math.abs(trend.diff) < 0.05) return 'без изменений за 30 дней';
    return (trend.diff > 0 ? '+' : '−') + fmt(Math.abs(trend.diff), 1) + ' кг за 30 дней';
  }

  function sparkline() {
    var list = weightsSorted().slice(-30);
    if (list.length < 2) {
      return '<span class="nutri-spark__empty">' + U.icon('chart', 18) + '</span>';
    }
    var values = list.map(function (w) { return Number(w.weight) || 0; });
    var min = Math.min.apply(null, values);
    var max = Math.max.apply(null, values);
    var span = max - min || 1;
    var points = values.map(function (v, i) {
      var x = (i / (values.length - 1)) * 100;
      var y = 27 - ((v - min) / span) * 22;
      return x.toFixed(1) + ',' + y.toFixed(1);
    }).join(' ');
    return '<svg class="nutri-spark" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><polyline points="' + points + '"></polyline></svg>';
  }

  function weightCard() {
    var latest = latestWeight();
    var list = weightsSorted().slice(-5).reverse();
    var trend = weightTrend(30);
    var trendText = trend
      ? (Math.abs(trend.diff) < 0.05 ? 'без изменений' : (trend.diff > 0 ? '+' : '−') + fmt(Math.abs(trend.diff), 1) + ' кг') + ' за 30 дней'
      : 'Добавьте минимум два взвешивания';
    var rows = list.length ? list.map(function (w) {
      return '<div class="nutri-weight-row">' +
        '<span class="nutri-weight-row__date">' + esc(S.dayDateLabel(w.date)) + '</span>' +
        '<strong>' + fmt(w.weight, 1) + ' кг</strong>' +
        '<button type="button" class="icon-btn icon-btn--sm" data-action="nutri-weight-menu" data-id="' + esc(w.id) + '" aria-label="Действия с взвешиванием">' + U.icon('more', 15) + '</button>' +
        '</div>';
    }).join('') : '<div class="nutri-weight-empty">Пока нет взвешиваний. Утром после туалета и до еды — лучший момент для записи.</div>';
    return '<section class="nutri-card nutri-weight-card">' +
      sectionHead('Вес', 'Динамика важнее одной цифры', '<button type="button" class="icon-btn icon-btn--sm" data-action="nutri-weight-add" aria-label="Добавить вес">' + U.icon('plus', 17) + '</button>') +
      '<div class="nutri-weight-main">' +
      '<div class="nutri-weight-value"><b>' + (latest ? fmt(latest.weight, 1) : '—') + '</b><small>кг</small><span>' + esc(trendText) + '</span></div>' +
      '<div class="nutri-weight-chart">' + sparkline() + '</div>' +
      '</div>' +
      '<div class="nutri-weight-list">' + rows + '</div>' +
      '</section>';
  }

  /* ------------------------------------------------------------------ */
  /* Рендер вкладки «Советы»                                             */
  /* ------------------------------------------------------------------ */

  function planMealTotals(meal) {
    var totals = dayTotals([]);
    (meal.items || []).forEach(function (item) {
      var food = foodById(item.food);
      if (!food) return;
      var ratio = (Number(item.grams) || 0) / 100;
      totals.kcal += food.kcal * ratio;
      totals.protein += food.protein * ratio;
      totals.fat += food.fat * ratio;
      totals.carbs += food.carbs * ratio;
      totals.fiber += food.fiber * ratio;
    });
    return totals;
  }

  function planDayTotals(idea) {
    var totals = dayTotals([]);
    (idea.meals || []).forEach(function (meal) {
      var t = planMealTotals(meal);
      totals.kcal += t.kcal;
      totals.protein += t.protein;
      totals.fat += t.fat;
      totals.carbs += t.carbs;
      totals.fiber += t.fiber;
    });
    return totals;
  }

  function planItemsText(meal) {
    return (meal.items || []).map(function (item) {
      var food = foodById(item.food);
      return food ? food.name : '';
    }).filter(Boolean).join(' · ');
  }

  function mealPlanCard() {
    var goal = profile().goal === 'lose' || profile().goal === 'gain' ? profile().goal : 'maintain';
    var idea = (D.MEAL_IDEAS || []).filter(function (m) { return m.goal === goal; })[0];
    if (!idea) return '';
    var totals = planDayTotals(idea);
    var rows = (idea.meals || []).map(function (meal) {
      var t = planMealTotals(meal);
      return '<div class="nutri-plan__meal">' +
        '<span class="nutri-plan__icon">' + U.icon(mealById(meal.meal).icon, 16) + '</span>' +
        '<span class="nutri-plan__text"><strong>' + esc(meal.title) + '</strong><small>' + esc(planItemsText(meal)) + '</small>' +
        '<span>Б ' + fmt(t.protein) + ' · Ж ' + fmt(t.fat) + ' · У ' + fmt(t.carbs) + '</span></span>' +
        '<span class="nutri-plan__kcal">' + fmtKcal(t.kcal) + '<small>ккал</small></span>' +
        '<button type="button" class="icon-btn icon-btn--sm" data-action="nutri-plan-meal" data-goal="' + goal + '" data-meal="' + meal.meal + '" aria-label="Добавить блюдо в дневник">' + U.icon('plus', 16) + '</button>' +
        '</div>';
    }).join('');
    return '<section class="nutri-plan">' +
      '<div class="nutri-plan__head"><div><span class="eyebrow">' + U.icon('salad', 13) + ' Пример дня</span>' +
      '<h3>' + esc(goalLabel(goal)) + '</h3><p>Готовый набор приёмов пищи — можно добавить в дневник и менять под себя.</p></div>' +
      '<span class="nutri-plan__total"><b>' + fmtKcal(totals.kcal) + '</b><small>ккал</small></span></div>' +
      '<div class="nutri-plan__macros">' +
      '<span>Б <b>' + fmt(totals.protein) + ' г</b></span><span>Ж <b>' + fmt(totals.fat) + ' г</b></span><span>У <b>' + fmt(totals.carbs) + ' г</b></span><span>Кл <b>' + fmt(totals.fiber) + ' г</b></span>' +
      '</div>' +
      '<div class="nutri-plan__meals">' + rows + '</div>' +
      '<button type="button" class="btn btn--soft btn--wide" data-action="nutri-plan-day" data-goal="' + goal + '">' + U.icon('calendar-plus', 16) + ' Добавить весь день в дневник</button>' +
      '</section>';
  }

  function guideOrder() {
    var goal = profile().goal;
    var goalGuide = (D.GUIDES || []).filter(function (g) { return g.category === goal; });
    var general = (D.GUIDES || []).filter(function (g) { return g.category === 'general'; });
    var other = (D.GUIDES || []).filter(function (g) { return g.category !== goal && g.category !== 'general'; });
    return goalGuide.concat(general, other);
  }

  function guideCard(guide) {
    var open = App.ui.nutritionGuideOpen.indexOf(guide.id) > -1;
    var isGoal = guide.category === profile().goal && guide.category !== 'general';
    var facts = (guide.facts || []).map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('');
    var tips = (guide.tips || []).map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('');
    var sources = (guide.sourceIds || []).map(sourceById).filter(Boolean).map(function (s) {
      return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">' + esc(s.publisher) + '</a>';
    }).join(' · ');
    return '<article class="nutri-guide' + (open ? ' is-open' : '') + (isGoal ? ' is-goal' : '') + '">' +
      '<button type="button" class="nutri-guide__head" data-action="nutri-guide-toggle" data-id="' + esc(guide.id) + '" aria-expanded="' + (open ? 'true' : 'false') + '">' +
      '<span class="nutri-guide__icon">' + U.icon(guide.category === 'lose' ? 'trending-up' : guide.category === 'gain' ? 'dumbbell' : guide.category === 'maintain' ? 'target' : 'book', 16) + '</span>' +
      '<span class="nutri-guide__title"><strong>' + esc(guide.title) + '</strong><small>' + esc(guide.summary) + '</small></span>' +
      (isGoal ? '<span class="nutri-guide__badge">цель</span>' : '') +
      '<span class="nutri-guide__chev">' + U.icon('chevron-down', 16) + '</span>' +
      '</button>' +
      '<div class="nutri-guide__body"' + (open ? '' : ' hidden') + '>' +
      '<ul class="nutri-guide__facts">' + facts + '</ul>' +
      (tips ? '<div class="nutri-guide__tips"><strong>Практика</strong><ul>' + tips + '</ul></div>' : '') +
      (sources ? '<p class="nutri-guide__sources">Источники: ' + sources + '</p>' : '') +
      '</div></article>';
  }

  function goalCard(t) {
    var guide = guideById(t.goal) || {};
    return '<article class="nutri-goal" data-goal="' + esc(t.goal) + '">' +
      '<span class="nutri-goal__icon">' + U.icon(t.goal === 'lose' ? 'trending-up' : t.goal === 'gain' ? 'dumbbell' : 'target', 22) + '</span>' +
      '<div class="nutri-goal__text"><span class="eyebrow">Ваша цель · ' + esc(paceLabel(t.pace)) + '</span>' +
      '<h3>' + esc(goalLabel(t.goal)) + '</h3><p>' + esc(guide.summary || 'Норма рассчитана под вашу цель.') + '</p></div>' +
      '<span class="nutri-goal__kcal"><b>' + fmtKcal(t.calories) + '</b><small>ккал</small></span>' +
      '</article>';
  }

  function sourcesCard() {
    var items = (D.SOURCES || []).map(function (s) {
      return '<a class="nutri-source" href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">' +
        '<span class="nutri-source__icon">' + U.icon('link', 15) + '</span>' +
        '<span class="nutri-source__text"><strong>' + esc(s.title) + '</strong>' +
        '<small>' + esc(s.publisher) + ' · ' + esc(String(s.year)) + '</small>' +
        '<span>' + esc(s.note) + '</span></span>' +
        U.icon('arrow-right', 15) +
        '</a>';
    }).join('');
    return '<section class="nutri-card">' + sectionHead('Источники', 'На чём основаны рекомендации') + '<div class="nutri-sources">' + items + '</div></section>';
  }

  function guideView(t) {
    return goalCard(t) +
      mealPlanCard() +
      '<div class="section-label"><span>Рекомендации</span><span>' + (D.GUIDES || []).length + '</span></div>' +
      '<div class="nutri-guides">' + guideOrder().map(guideCard).join('') + '</div>' +
      sourcesCard() +
      disclaimerCard();
  }

  /* ------------------------------------------------------------------ */
  /* Главный рендер                                                      */
  /* ------------------------------------------------------------------ */

  App.renderNutrition = function () {
    var screen = document.getElementById('screen-nutrition');
    if (!screen) return;
    var t = targets();
    var tab = App.ui.nutritionTab === 'diary' || App.ui.nutritionTab === 'guide' ? App.ui.nutritionTab : 'today';
    var todayEntries = dayEntry(S.todayKey());
    var totalEntries = allEntries();
    var diaryCount = dayEntry(App.ui.nutritionDate).length;

    var tabs = '<div class="seg-tabs seg-tabs--three" role="tablist" aria-label="Разделы питания">' +
      '<button type="button" class="seg-tab seg-tab--violet' + (tab === 'today' ? ' is-active' : '') + '" role="tab" aria-selected="' + (tab === 'today') + '" data-action="nutri-tab" data-tab="today">' +
      U.icon('apple', 15) + '<span>Сегодня</span><b>' + todayEntries.length + '</b></button>' +
      '<button type="button" class="seg-tab seg-tab--cyan' + (tab === 'diary' ? ' is-active' : '') + '" role="tab" aria-selected="' + (tab === 'diary') + '" data-action="nutri-tab" data-tab="diary">' +
      U.icon('notebook', 15) + '<span>Дневник</span><b>' + diaryCount + '</b></button>' +
      '<button type="button" class="seg-tab seg-tab--amber' + (tab === 'guide' ? ' is-active' : '') + '" role="tab" aria-selected="' + (tab === 'guide') + '" data-action="nutri-tab" data-tab="guide">' +
      U.icon('book', 15) + '<span>Советы</span><b>' + (D.GUIDES || []).length + '</b></button>' +
      '</div>';

    var body = tab === 'diary' ? diaryView(t) : tab === 'guide' ? guideView(t) : todayView(t);
    var subtitle = profile().configured
      ? goalLabel(profile().goal) + ' · норма ' + fmtKcal(t.calories) + ' ккал'
      : 'Калькулятор КБЖУ, дневник и рекомендации';

    screen.innerHTML = '<div class="page-head">' +
      '<div><span class="eyebrow">Питание</span><h2>Рацион и КБЖУ</h2><p class="page-head__sub">' + esc(subtitle) + '</p></div>' +
      '<button type="button" class="icon-btn page-head__action" data-action="nutri-profile" aria-label="Настройки питания">' + U.icon('settings', 19) + '</button>' +
      '</div>' +
      tabs + body;
  };

  /* ------------------------------------------------------------------ */
  /* Действия вкладки                                                    */
  /* ------------------------------------------------------------------ */

  App.actions['nutri-tab'] = function (el) {
    var tab = el.getAttribute('data-tab');
    App.ui.nutritionTab = tab === 'diary' || tab === 'guide' ? tab : 'today';
    App.renderNutrition();
    App.scrollTop('smooth');
  };

  App.actions['nutri-date'] = function (el) {
    var delta = Number(el.getAttribute('data-delta')) || 0;
    var date = S.parseKey(App.ui.nutritionDate);
    var next = S.dateKey(S.addDays(date, delta));
    if (next > S.todayKey()) return;
    App.ui.nutritionDate = next;
    App.renderNutrition();
  };

  App.actions['nutri-date-today'] = function () {
    App.ui.nutritionDate = S.todayKey();
    App.renderNutrition();
  };

  App.actions['nutri-add-food'] = function (el) {
    var meal = el.getAttribute('data-meal') || defaultMeal();
    var date = el.getAttribute('data-date') || (App.ui.nutritionTab === 'diary' ? App.ui.nutritionDate : S.todayKey());
    openFoodPicker(meal, date);
  };

  App.actions['nutri-entry'] = function (el) {
    var id = el.getAttribute('data-id');
    var date = el.getAttribute('data-date') || App.ui.nutritionDate;
    var entry = dayEntry(date).filter(function (e) { return e.id === id; })[0];
    if (!entry) return;
    openEntryEditor(entry, date);
  };

  App.actions['nutri-weight-add'] = function () {
    openWeightSheet(null);
  };

  App.actions['nutri-weight-menu'] = function (el) {
    var id = el.getAttribute('data-id');
    var entry = weightsSorted().filter(function (w) { return w.id === id; })[0];
    if (!entry) return;
    U.actionSheet({
      kicker: 'Вес',
      title: fmt(entry.weight, 1) + ' кг',
      subtitle: S.fullDateLabel(entry.date),
      actions: [
        { icon: 'pencil', label: 'Изменить', onClick: function () { openWeightSheet(entry); } },
        {
          icon: 'trash',
          label: 'Удалить взвешивание',
          danger: true,
          onClick: function () {
            U.confirm({
              title: 'Удалить взвешивание?',
              message: fmt(entry.weight, 1) + ' кг · ' + S.dayDateLabel(entry.date),
              detail: 'Профиль и норма калорий останутся без изменений.',
              confirmText: 'Удалить',
              danger: true
            }).then(function (ok) {
              if (!ok) return;
              nutrition().weights = weightsSorted().filter(function (w) { return w.id !== id; });
              commitNutrition();
              U.toast('Взвешивание удалено', 'success', 'trash');
            });
          }
        }
      ]
    });
  };

  App.actions['nutri-guide-toggle'] = function (el) {
    var id = el.getAttribute('data-id');
    var list = App.ui.nutritionGuideOpen;
    var i = list.indexOf(id);
    if (i > -1) list.splice(i, 1);
    else list.push(id);
    App.renderNutrition();
  };

  App.actions['nutri-plan-meal'] = function (el) {
    var goal = el.getAttribute('data-goal');
    var meal = el.getAttribute('data-meal');
    addPlanMeal(goal, meal, S.todayKey());
  };

  App.actions['nutri-plan-day'] = function (el) {
    var goal = el.getAttribute('data-goal');
    if (dayEntry(S.todayKey()).length) {
      U.confirm({
        title: 'Добавить пример дня?',
        message: 'В дневнике на сегодня уже есть записи.',
        detail: 'Пример дня добавится к ним. При необходимости уберите лишнее вручную.',
        confirmText: 'Добавить'
      }).then(function (ok) { if (ok) addPlanDay(goal, S.todayKey()); });
    } else {
      addPlanDay(goal, S.todayKey());
    }
  };

  App.actions['nutri-copy-yesterday'] = function () {
    var date = App.ui.nutritionDate;
    var yesterday = S.dateKey(S.addDays(S.parseKey(date), -1));
    var source = dayEntry(yesterday);
    if (!source.length) return;
    U.confirm({
      title: 'Копировать вчерашний день?',
      message: 'Записи из ' + S.dayDateLabel(yesterday) + ' появятся в этом дне.',
      detail: 'Если в дне уже есть продукты, они сохранятся.',
      confirmText: 'Копировать'
    }).then(function (ok) {
      if (!ok) return;
      var day = ensureDay(date);
      source.forEach(function (entry) {
        var copy = S.clone(entry);
        copy.id = S.uid('meal');
        day.meals.push(copy);
      });
      commitNutrition();
      U.toast(source.length + ' ' + S.plural(source.length, 'запись', 'записи', 'записей') + ' добавлено', 'success', 'copy');
    });
  };

  App.actions['nutri-clear-day'] = function () {
    var date = App.ui.nutritionDate;
    var count = dayEntry(date).length;
    if (!count) return;
    U.confirm({
      title: 'Очистить день?',
      message: 'Будет удалено ' + count + ' ' + S.plural(count, 'запись', 'записи', 'записей') + '.',
      detail: 'Действие нельзя отменить.',
      confirmText: 'Очистить',
      danger: true
    }).then(function (ok) {
      if (!ok) return;
      delete nutrition().diary[date];
      commitNutrition();
      U.toast('День очищен', 'success', 'trash');
    });
  };

  /* ------------------------------------------------------------------ */
  /* Профиль и нормы                                                     */
  /* ------------------------------------------------------------------ */

  function chip(label, active, attrs) {
    return '<button type="button" class="chip' + (active ? ' is-active' : '') + '" ' + attrs + '>' + esc(label) + '</button>';
  }

  function profileForm(p) {
    var sex = '<div class="chip-row">' +
      chip('Мужчина', p.sex !== 'f', 'data-profile-sex="m"') +
      chip('Женщина', p.sex === 'f', 'data-profile-sex="f"') +
      '</div>';
    var activity = '<div class="nutri-choice-grid">' + ACTIVITIES.map(function (a) {
      return '<button type="button" class="nutri-choice' + (p.activity === a.id ? ' is-active' : '') + '" data-profile-activity="' + a.id + '">' +
        '<strong>' + esc(a.title) + '</strong><small>' + esc(a.hint) + '</small></button>';
    }).join('') + '</div>';
    var goals = '<div class="nutri-goal-grid">' + GOALS.map(function (g) {
      return '<button type="button" class="nutri-goal-choice' + (p.goal === g.id ? ' is-active' : '') + '" data-profile-goal="' + g.id + '">' +
        '<strong>' + esc(g.title) + '</strong><small>' + esc(g.hint) + '</small></button>';
    }).join('') + '</div>';
    var paces = '<div class="chip-row">' + PACES.map(function (x) {
      return chip(x.title, p.pace === x.id, 'data-profile-pace="' + x.id + '"');
    }).join('') + '</div>';
    return '<div class="nutri-form" id="nutri-profile-form">' +
      '<div class="field"><span class="field-label">Пол</span>' + sex + '</div>' +
      '<div class="nutri-form-grid nutri-form-grid--three">' +
      '<div class="field"><label for="nutri-age">Возраст</label><input class="input" id="nutri-age" inputmode="numeric" maxlength="3" value="' + esc(p.age) + '"></div>' +
      '<div class="field"><label for="nutri-height">Рост, см</label><input class="input" id="nutri-height" inputmode="numeric" maxlength="3" value="' + esc(p.height) + '"></div>' +
      '<div class="field"><label for="nutri-weight">Вес, кг</label><input class="input" id="nutri-weight" inputmode="decimal" maxlength="5" value="' + esc(p.weight) + '"></div>' +
      '</div>' +
      '<div class="field"><span class="field-label">Активность</span>' + activity + '</div>' +
      '<div class="field"><span class="field-label">Цель</span>' + goals + '</div>' +
      '<div class="field"><span class="field-label">Темп</span>' + paces +
      '<p class="field-hint">Мягкий темп проще удержать. Быстрый допустим недолго и требует контроля самочувствия.</p></div>' +
      '<div class="field"><label for="nutri-days">Тренировок в неделю</label><input class="input" id="nutri-days" inputmode="numeric" maxlength="1" value="' + esc(p.days) + '"></div>' +
      '<div class="nutri-calc-preview" id="nutri-profile-preview"></div>' +
      '</div>';
  }

  function profilePreview(draft) {
    var t = calcTargets(draft, null);
    return '<div class="nutri-calc-preview__main"><span>Норма</span><b>' + fmtKcal(t.calories) + '</b><small>ккал / день</small></div>' +
      '<div class="nutri-calc-preview__grid">' +
      '<span><small>Обмен</small><b>' + fmtKcal(t.bmr) + '</b></span>' +
      '<span><small>Расход</small><b>' + fmtKcal(t.tdee) + '</b></span>' +
      '<span><small>Белки</small><b>' + t.protein + ' г</b></span>' +
      '<span><small>Жиры</small><b>' + t.fat + ' г</b></span>' +
      '<span><small>Углеводы</small><b>' + t.carbs + ' г</b></span>' +
      '<span><small>Вода</small><b>' + fmt(t.water / 1000, 1) + ' л</b></span>' +
      '</div>';
  }

  function openProfile() {
    var p = S.clone(profile());
    var draft = {
      sex: p.sex,
      age: p.age,
      height: p.height,
      weight: p.weight,
      activity: p.activity,
      goal: p.goal,
      pace: p.pace,
      days: p.days
    };
    var saved = false;
    var layer = U.openSheet({
      kicker: 'Калькулятор КБЖУ',
      title: 'Параметры и цель',
      subtitle: 'Норма посчитается по формуле Миффлина–Сан Жеора',
      content: profileForm(draft),
      footer: '<button type="button" class="btn btn--primary btn--wide" data-nutri-profile-save>' + U.icon('save', 17) + ' Сохранить расчёт</button>',
      onBeforeClose: function () {
        if (saved) return true;
        return U.confirm({
          title: 'Закрыть без сохранения?',
          message: 'Изменения параметров не применятся.',
          confirmText: 'Закрыть',
          cancelText: 'Продолжить'
        }).then(function (ok) { if (ok) saved = true; return ok; });
      }
    });

    function repaintPreview() {
      var box = layer.querySelector('#nutri-profile-preview');
      if (box) box.innerHTML = profilePreview(draft);
    }

    function mark(groupAttr, value) {
      layer.querySelectorAll('[' + groupAttr + ']').forEach(function (btn) {
        btn.classList.toggle('is-active', btn.getAttribute(groupAttr) === value);
      });
    }

    layer.addEventListener('input', function (ev) {
      var t = ev.target;
      if (t.id === 'nutri-age') draft.age = t.value.replace(/\D/g, '').slice(0, 3);
      else if (t.id === 'nutri-height') draft.height = t.value.replace(/\D/g, '').slice(0, 3);
      else if (t.id === 'nutri-weight') draft.weight = t.value.replace(/[^\d.,]/g, '').slice(0, 5);
      else if (t.id === 'nutri-days') draft.days = t.value.replace(/\D/g, '').slice(0, 1);
      repaintPreview();
    });

    layer.addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-profile-sex],[data-profile-activity],[data-profile-goal],[data-profile-pace]');
      if (btn) {
        if (btn.hasAttribute('data-profile-sex')) { draft.sex = btn.getAttribute('data-profile-sex'); mark('data-profile-sex', draft.sex); }
        else if (btn.hasAttribute('data-profile-activity')) { draft.activity = btn.getAttribute('data-profile-activity'); mark('data-profile-activity', draft.activity); }
        else if (btn.hasAttribute('data-profile-goal')) { draft.goal = btn.getAttribute('data-profile-goal'); mark('data-profile-goal', draft.goal); }
        else if (btn.hasAttribute('data-profile-pace')) { draft.pace = btn.getAttribute('data-profile-pace'); mark('data-profile-pace', draft.pace); }
        repaintPreview();
        return;
      }
      if (ev.target.closest('[data-nutri-profile-save]')) {
        var age = toNum(draft.age, 0);
        var height = toNum(draft.height, 0);
        var weight = toNum(draft.weight, 0);
        if (age < 14 || age > 100) return U.toast('Возраст должен быть от 14 до 100 лет', 'error');
        if (height < 120 || height > 230) return U.toast('Рост должен быть от 120 до 230 см', 'error');
        if (weight < 35 || weight > 250) return U.toast('Вес должен быть от 35 до 250 кг', 'error');
        var raw = S.clone(nutrition());
        raw.profile = {
          configured: true,
          sex: draft.sex,
          age: age,
          height: height,
          weight: weight,
          activity: draft.activity,
          goal: draft.goal,
          pace: draft.pace,
          days: clamp(draft.days, 0, 7, 3)
        };
        App.state.nutrition = S.normalizeNutrition(raw);
        var current = App.state.nutrition;
        current.profile.configured = true;
        var today = S.todayKey();
        var sameDay = current.weights.filter(function (w) { return w.date === today; })[0];
        if (sameDay) sameDay.weight = current.profile.weight;
        else if (!current.weights.length || Math.abs(latestWeight().weight - current.profile.weight) >= 0.1) {
          current.weights.push({ id: S.uid('weight'), date: today, weight: current.profile.weight });
        }
        saved = true;
        App.persist();
        U.closeSheet(layer, { force: true });
        U.toast('Норма обновлена: ' + fmtKcal(targets().calories) + ' ккал', 'success', 'target');
      }
    });

    repaintPreview();
  }

  App.actions['nutri-profile'] = function () { openProfile(); };

  function targetsForm(t) {
    return '<div class="nutri-form">' +
      '<p class="field-hint">Свои нормы заменяют расчёт. Это удобно, если вы уже знаете подходящие калории и БЖУ.</p>' +
      '<div class="field"><label for="nutri-target-kcal">Калории, ккал</label><input class="input" id="nutri-target-kcal" inputmode="numeric" maxlength="5" value="' + esc(t.calories) + '"></div>' +
      '<div class="nutri-form-grid">' +
      '<div class="field"><label for="nutri-target-protein">Белки, г</label><input class="input" id="nutri-target-protein" inputmode="numeric" maxlength="3" value="' + esc(t.protein) + '"></div>' +
      '<div class="field"><label for="nutri-target-fat">Жиры, г</label><input class="input" id="nutri-target-fat" inputmode="numeric" maxlength="3" value="' + esc(t.fat) + '"></div>' +
      '<div class="field"><label for="nutri-target-carbs">Углеводы, г</label><input class="input" id="nutri-target-carbs" inputmode="numeric" maxlength="3" value="' + esc(t.carbs) + '"></div>' +
      '<div class="field"><label for="nutri-target-fiber">Клетчатка, г</label><input class="input" id="nutri-target-fiber" inputmode="numeric" maxlength="3" value="' + esc(t.fiber) + '"></div>' +
      '</div>' +
      '<div class="field"><label for="nutri-target-water">Вода, мл</label><input class="input" id="nutri-target-water" inputmode="numeric" maxlength="4" value="' + esc(t.water) + '"></div>' +
      '</div>';
  }

  function openTargets() {
    var t = targets();
    var draft = {
      calories: t.calories,
      protein: t.protein,
      fat: t.fat,
      carbs: t.carbs,
      fiber: t.fiber,
      water: t.water
    };
    var saved = false;
    var layer = U.openSheet({
      kicker: 'Питание',
      title: 'Свои нормы КБЖУ',
      subtitle: 'Если расчёт не подходит — задайте значения вручную',
      content: targetsForm(draft),
      footer: '<div class="btn-row"><button type="button" class="btn btn--ghost" data-nutri-targets-reset>Сбросить</button>' +
        '<button type="button" class="btn btn--primary" data-nutri-targets-save>' + U.icon('save', 16) + ' Сохранить</button></div>',
      onBeforeClose: function () {
        if (saved) return true;
        return U.confirm({
          title: 'Закрыть без сохранения?',
          message: 'Ручные нормы не применятся.',
          confirmText: 'Закрыть',
          cancelText: 'Продолжить'
        }).then(function (ok) { if (ok) saved = true; return ok; });
      }
    });
    layer.addEventListener('input', function (ev) {
      var t2 = ev.target;
      if (t2.id === 'nutri-target-kcal') draft.calories = t2.value.replace(/\D/g, '').slice(0, 5);
      else if (t2.id === 'nutri-target-protein') draft.protein = t2.value.replace(/\D/g, '').slice(0, 3);
      else if (t2.id === 'nutri-target-fat') draft.fat = t2.value.replace(/\D/g, '').slice(0, 3);
      else if (t2.id === 'nutri-target-carbs') draft.carbs = t2.value.replace(/\D/g, '').slice(0, 3);
      else if (t2.id === 'nutri-target-fiber') draft.fiber = t2.value.replace(/\D/g, '').slice(0, 3);
      else if (t2.id === 'nutri-target-water') draft.water = t2.value.replace(/\D/g, '').slice(0, 4);
    });
    layer.addEventListener('click', function (ev) {
      if (ev.target.closest('[data-nutri-targets-reset]')) {
        nutrition().customTargets = null;
        saved = true;
        App.persist();
        U.closeSheet(layer, { force: true });
        U.toast('Возвращены расчётные нормы', 'success', 'refresh');
        return;
      }
      if (ev.target.closest('[data-nutri-targets-save]')) {
        var calories = toNum(draft.calories, 0);
        if (calories < 800 || calories > 6000) return U.toast('Калории должны быть от 800 до 6000', 'error');
        nutrition().customTargets = {
          calories: calories,
          protein: clamp(draft.protein, 0, 500, 120),
          fat: clamp(draft.fat, 0, 300, 60),
          carbs: clamp(draft.carbs, 0, 800, 220),
          fiber: clamp(draft.fiber, 0, 100, 30),
          water: clamp(draft.water, 500, 8000, 2500)
        };
        saved = true;
        commitNutrition();
        U.closeSheet(layer, { force: true });
        U.toast('Свои нормы сохранены', 'success', 'target');
      }
    });
  }

  App.actions['nutri-targets'] = function () { openTargets(); };

  /* ------------------------------------------------------------------ */
  /* Взвешивание                                                         */
  /* ------------------------------------------------------------------ */

  function weightForm(draft) {
    return '<div class="nutri-form">' +
      '<div class="field"><label for="nutri-weight-value">Вес, кг</label><input class="input input--lg" id="nutri-weight-value" inputmode="decimal" maxlength="5" placeholder="Например, 75,4" value="' + esc(draft.weight) + '"></div>' +
      '<div class="field"><label for="nutri-weight-date">Дата</label><input class="input" type="date" id="nutri-weight-date" value="' + esc(draft.date) + '"></div>' +
      '<p class="field-hint">Взвешивайтесь утром после туалета и до еды. Смотрите на среднее за неделю, а не на одну цифру.</p>' +
      '</div>';
  }

  function openWeightSheet(existing) {
    var draft = existing ? S.clone(existing) : {
      id: S.uid('weight'),
      date: S.todayKey(),
      weight: latestWeight() ? latestWeight().weight : profile().weight
    };
    var saved = false;
    var layer = U.openSheet({
      kicker: existing ? 'Изменить взвешивание' : 'Новое взвешивание',
      title: 'Вес',
      subtitle: 'Запись попадёт в динамику и обновит профиль',
      content: weightForm(draft),
      footer: '<button type="button" class="btn btn--primary btn--wide" data-nutri-weight-save>' + U.icon('save', 17) + ' Сохранить вес</button>',
      onBeforeClose: function () {
        if (saved) return true;
        return U.confirm({
          title: 'Закрыть без сохранения?',
          message: 'Взвешивание не будет записано.',
          confirmText: 'Закрыть',
          cancelText: 'Продолжить'
        }).then(function (ok) { if (ok) saved = true; return ok; });
      }
    });
    layer.addEventListener('input', function (ev) {
      if (ev.target.id === 'nutri-weight-value') draft.weight = ev.target.value.replace(/[^\d.,]/g, '').slice(0, 5);
      else if (ev.target.id === 'nutri-weight-date') draft.date = ev.target.value;
    });
    layer.addEventListener('click', function (ev) {
      if (!ev.target.closest('[data-nutri-weight-save]')) return;
      var weight = toNum(draft.weight, 0);
      if (weight < 35 || weight > 250) return U.toast('Вес должен быть от 35 до 250 кг', 'error');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(String(draft.date || ''))) return U.toast('Укажите дату', 'error');
      var n = nutrition();
      n.weights = (n.weights || []).filter(function (w) { return w.id !== draft.id && (existing || w.date !== draft.date); });
      n.weights.push({ id: draft.id || S.uid('weight'), date: draft.date, weight: weight });
      n.weights.sort(function (a, b) { return a.date.localeCompare(b.date); });
      n.weights = n.weights.slice(-365);
      var last = n.weights[n.weights.length - 1];
      if (last && last.weight) n.profile.weight = last.weight;
      saved = true;
      commitNutrition();
      U.closeSheet(layer, { force: true });
      U.toast('Вес сохранён: ' + fmt(weight, 1) + ' кг', 'success', 'scale');
    });
  }

  /* ------------------------------------------------------------------ */
  /* Добавление продуктов                                                */
  /* ------------------------------------------------------------------ */

  function foodGroups() {
    var groups = [];
    (D.FOODS || []).forEach(function (f) {
      if (groups.indexOf(f.group) < 0) groups.push(f.group);
    });
    return groups;
  }

  function foodIcon(group) {
    if (group === 'Фрукты') return 'apple';
    if (group === 'Овощи') return 'salad';
    if (group === 'Молочное') return 'droplet';
    if (group === 'Жиры') return 'droplet';
    if (group === 'Белок') return 'bolt';
    return 'layers';
  }

  function foodRows(query, group) {
    var q = S.normalize(query);
    var list = (D.FOODS || []).filter(function (f) {
      if (group && f.group !== group) return false;
      if (!q) return true;
      return S.normalize(f.name).indexOf(q) > -1 || S.normalize(f.group).indexOf(q) > -1;
    });
    if (!list.length) {
      return '<div class="nutri-empty"><div class="nutri-empty__art">' + U.icon('search', 22) + '</div><strong>Ничего не найдено</strong><p>Попробуйте другое название или добавьте своё блюдо.</p></div>';
    }
    return list.map(function (f) {
      return '<button type="button" class="nutri-food" data-food-id="' + esc(f.id) + '">' +
        '<span class="nutri-food__icon">' + U.icon(foodIcon(f.group), 15) + '</span>' +
        '<span class="nutri-food__text"><strong>' + esc(f.name) + '</strong>' +
        '<small>' + esc(f.group) + ' · на 100 г: Б ' + fmt(f.protein) + ' · Ж ' + fmt(f.fat) + ' · У ' + fmt(f.carbs) + '</small>' +
        '<span>Порция ≈ ' + f.portion + ' г</span></span>' +
        '<span class="nutri-food__kcal"><b>' + fmtKcal(f.kcal) + '</b><small>ккал</small></span>' +
        '</button>';
    }).join('');
  }

  function pickerListMarkup(query, group) {
    var groups = foodGroups();
    var chips = '<button type="button" class="chip' + (!group ? ' is-active' : '') + '" data-food-group="">Все</button>' +
      groups.map(function (g) {
        return '<button type="button" class="chip' + (group === g ? ' is-active' : '') + '" data-food-group="' + esc(g) + '">' + esc(g) + '</button>';
      }).join('');
    return '<div class="nutri-picker">' +
      '<div class="search-box">' + U.icon('search', 17) + '<input id="nutri-food-search" type="search" autocomplete="off" placeholder="Найти продукт" value="' + esc(query) + '"></div>' +
      '<div class="chip-row nutri-food-groups">' + chips + '</div>' +
      '<div class="nutri-food-list" id="nutri-food-list">' + foodRows(query, group) + '</div>' +
      '<button type="button" class="btn btn--ghost btn--wide" data-nutri-custom>' + U.icon('plus', 15) + ' Своё блюдо или продукт</button>' +
      '</div>';
  }

  function portionMarkup(food, grams, meal) {
    var ratio = (Number(grams) || 0) / 100;
    var mealChips = MEALS.map(function (m) {
      return chip(m.title, meal === m.id, 'data-nutri-meal="' + m.id + '"');
    }).join('');
    return '<div class="nutri-portion">' +
      '<button type="button" class="text-btn" data-nutri-back>' + U.icon('arrow-left', 14) + ' К поиску</button>' +
      '<div class="nutri-portion__hero">' +
      '<span class="nutri-portion__icon">' + U.icon(foodIcon(food.group), 20) + '</span>' +
      '<div><span class="eyebrow">' + esc(food.group) + '</span><h3>' + esc(food.name) + '</h3>' +
      '<p>На 100 г: ' + fmtKcal(food.kcal) + ' ккал · Б ' + fmt(food.protein) + ' · Ж ' + fmt(food.fat) + ' · У ' + fmt(food.carbs) + '</p></div>' +
      '</div>' +
      '<div class="field"><label for="nutri-grams">Порция, г</label><input class="input input--lg" id="nutri-grams" inputmode="numeric" maxlength="4" value="' + esc(grams) + '"></div>' +
      '<div class="chip-row">' + [50, 100, food.portion, 200].filter(function (v, i, a) { return v && a.indexOf(v) === i; }).map(function (g) {
        return '<button type="button" class="chip' + (Number(grams) === Number(g) ? ' is-active' : '') + '" data-nutri-grams="' + g + '">' + g + ' г</button>';
      }).join('') + '</div>' +
      '<div class="field"><span class="field-label">Приём пищи</span><div class="chip-row">' + mealChips + '</div></div>' +
      '<div class="nutri-portion__preview" id="nutri-portion-preview">' +
      '<div class="nutri-portion__kcal"><b>' + fmtKcal(food.kcal * ratio) + '</b><small>ккал</small></div>' +
      '<div class="nutri-portion__macros"><span>Б <b>' + fmt(food.protein * ratio) + '</b></span><span>Ж <b>' + fmt(food.fat * ratio) + '</b></span><span>У <b>' + fmt(food.carbs * ratio) + '</b></span><span>Кл <b>' + fmt(food.fiber * ratio) + '</b></span></div>' +
      '</div></div>';
  }

  function openFoodPicker(meal, date) {
    meal = mealById(meal).id;
    date = /^\d{4}-\d{2}-\d{2}$/.test(String(date || '')) ? date : S.todayKey();
    var query = '';
    var group = '';
    var mode = 'list';
    var selected = null;
    var grams = 100;
    var layer = U.openSheet({
      kicker: 'Дневник питания',
      title: 'Добавить продукт',
      subtitle: dateLabel(date),
      content: pickerListMarkup(query, group)
    });

    function renderList() {
      var box = layer.querySelector('#nutri-food-list');
      if (box) box.innerHTML = foodRows(query, group);
      layer.querySelectorAll('[data-food-group]').forEach(function (btn) {
        btn.classList.toggle('is-active', (btn.getAttribute('data-food-group') || '') === group);
      });
    }

    function updatePortion() {
      if (!selected) return;
      var box = layer.querySelector('#nutri-portion-preview');
      if (!box) return;
      var ratio = Math.max(0, toNum(grams, 0)) / 100;
      box.innerHTML = '<div class="nutri-portion__kcal"><b>' + fmtKcal(selected.kcal * ratio) + '</b><small>ккал</small></div>' +
        '<div class="nutri-portion__macros"><span>Б <b>' + fmt(selected.protein * ratio) + '</b></span><span>Ж <b>' + fmt(selected.fat * ratio) + '</b></span><span>У <b>' + fmt(selected.carbs * ratio) + '</b></span><span>Кл <b>' + fmt(selected.fiber * ratio) + '</b></span></div>';
      layer.querySelectorAll('[data-nutri-grams]').forEach(function (btn) {
        btn.classList.toggle('is-active', Number(btn.getAttribute('data-nutri-grams')) === Number(grams));
      });
    }

    function showPortion() {
      mode = 'portion';
      U.setSheet(layer, {
        title: selected.name,
        subtitle: 'Укажите порцию и приём пищи',
        content: portionMarkup(selected, grams, meal),
        footer: '<button type="button" class="btn btn--primary btn--wide" data-nutri-portion-save>' + U.icon('check', 17) + ' Добавить в дневник</button>'
      });
      updatePortion();
    }

    layer.addEventListener('input', function (ev) {
      if (ev.target.id === 'nutri-food-search') {
        query = ev.target.value;
        renderList();
      } else if (ev.target.id === 'nutri-grams') {
        grams = ev.target.value.replace(/\D/g, '').slice(0, 4);
        updatePortion();
      }
    });

    layer.addEventListener('click', function (ev) {
      var groupBtn = ev.target.closest('[data-food-group]');
      if (groupBtn) {
        group = groupBtn.getAttribute('data-food-group') || '';
        renderList();
        return;
      }
      var foodBtn = ev.target.closest('[data-food-id]');
      if (foodBtn) {
        selected = foodById(foodBtn.getAttribute('data-food-id'));
        if (!selected) return;
        grams = selected.portion || 100;
        showPortion();
        return;
      }
      if (ev.target.closest('[data-nutri-back]')) {
        mode = 'list';
        U.setSheet(layer, {
          title: 'Добавить продукт',
          subtitle: dateLabel(date),
          content: pickerListMarkup(query, group),
          footer: ''
        });
        return;
      }
      var gramBtn = ev.target.closest('[data-nutri-grams]');
      if (gramBtn) {
        grams = Number(gramBtn.getAttribute('data-nutri-grams'));
        var input = layer.querySelector('#nutri-grams');
        if (input) input.value = grams;
        updatePortion();
        return;
      }
      var mealBtn = ev.target.closest('[data-nutri-meal]');
      if (mealBtn) {
        meal = mealBtn.getAttribute('data-nutri-meal');
        layer.querySelectorAll('[data-nutri-meal]').forEach(function (btn) {
          btn.classList.toggle('is-active', btn.getAttribute('data-nutri-meal') === meal);
        });
        return;
      }
      if (ev.target.closest('[data-nutri-custom]')) {
        U.closeSheet(layer, { force: true });
        setTimeout(function () { openEntryEditor(null, date, meal); }, 160);
        return;
      }
      if (ev.target.closest('[data-nutri-portion-save]')) {
        if (mode !== 'portion' || !selected) return;
        var amount = Math.round(toNum(grams, 0));
        if (amount < 1) return U.toast('Укажите порцию в граммах', 'error');
        var ratio = amount / 100;
        var entry = {
          id: S.uid('meal'),
          name: selected.name,
          grams: amount,
          kcal: Math.round(selected.kcal * ratio),
          protein: Math.round(selected.protein * ratio * 10) / 10,
          fat: Math.round(selected.fat * ratio * 10) / 10,
          carbs: Math.round(selected.carbs * ratio * 10) / 10,
          fiber: Math.round(selected.fiber * ratio * 10) / 10,
          meal: meal,
          time: '',
          source: 'food'
        };
        ensureDay(date).meals.push(entry);
        commitNutrition();
        U.closeSheet(layer, { force: true });
        U.toast(selected.name + ' · ' + amount + ' г добавлено', 'success', 'check-circle');
      }
    });
  }

  function entryForm(draft) {
    var mealChips = MEALS.map(function (m) {
      return chip(m.title, draft.meal === m.id, 'data-entry-meal="' + m.id + '"');
    }).join('');
    return '<div class="nutri-form">' +
      '<div class="field"><label for="nutri-entry-name">Название</label><input class="input" id="nutri-entry-name" maxlength="90" placeholder="Например, творог с ягодами" value="' + esc(draft.name) + '"></div>' +
      '<div class="field"><span class="field-label">Приём пищи</span><div class="chip-row">' + mealChips + '</div></div>' +
      '<div class="field"><label for="nutri-entry-date">Дата</label><input class="input" type="date" id="nutri-entry-date" value="' + esc(draft.date) + '"></div>' +
      '<div class="nutri-form-grid">' +
      '<div class="field"><label for="nutri-entry-grams">Порция, г</label><input class="input" id="nutri-entry-grams" inputmode="numeric" maxlength="4" value="' + esc(draft.grams) + '"></div>' +
      '<div class="field"><label for="nutri-entry-kcal">Калории</label><input class="input" id="nutri-entry-kcal" inputmode="numeric" maxlength="4" value="' + esc(draft.kcal) + '"></div>' +
      '<div class="field"><label for="nutri-entry-protein">Белки, г</label><input class="input" id="nutri-entry-protein" inputmode="decimal" maxlength="5" value="' + esc(draft.protein) + '"></div>' +
      '<div class="field"><label for="nutri-entry-fat">Жиры, г</label><input class="input" id="nutri-entry-fat" inputmode="decimal" maxlength="5" value="' + esc(draft.fat) + '"></div>' +
      '<div class="field"><label for="nutri-entry-carbs">Углеводы, г</label><input class="input" id="nutri-entry-carbs" inputmode="decimal" maxlength="5" value="' + esc(draft.carbs) + '"></div>' +
      '<div class="field"><label for="nutri-entry-fiber">Клетчатка, г</label><input class="input" id="nutri-entry-fiber" inputmode="decimal" maxlength="5" value="' + esc(draft.fiber) + '"></div>' +
      '</div>' +
      '<p class="field-hint">Для своих блюд указывайте КБЖУ на всю порцию, а не на 100 г.</p>' +
      '</div>';
  }

  function openEntryEditor(existing, date, meal) {
    var isNew = !existing;
    var draft = existing ? {
      id: existing.id,
      name: existing.name,
      grams: existing.grams,
      kcal: existing.kcal,
      protein: existing.protein,
      fat: existing.fat,
      carbs: existing.carbs,
      fiber: existing.fiber,
      meal: existing.meal,
      date: date || S.todayKey()
    } : {
      id: S.uid('meal'),
      name: '',
      grams: 100,
      kcal: '',
      protein: '',
      fat: '',
      carbs: '',
      fiber: '',
      meal: meal || defaultMeal(),
      date: date || S.todayKey()
    };
    var saved = false;
    var layer = U.openSheet({
      kicker: isNew ? 'Своё блюдо' : 'Запись дневника',
      title: isNew ? 'Добавить продукт' : 'Изменить запись',
      subtitle: isNew ? 'Введите КБЖУ на порцию' : 'Можно поправить порцию, состав и дату',
      content: entryForm(draft),
      footer: '<button type="button" class="btn btn--primary btn--wide" data-nutri-entry-save>' + U.icon('save', 17) + ' Сохранить запись</button>',
      onBeforeClose: function () {
        if (saved) return true;
        return U.confirm({
          title: 'Закрыть без сохранения?',
          message: 'Запись не будет сохранена.',
          confirmText: 'Закрыть',
          cancelText: 'Продолжить'
        }).then(function (ok) { if (ok) saved = true; return ok; });
      }
    });

    function markMeal() {
      layer.querySelectorAll('[data-entry-meal]').forEach(function (btn) {
        btn.classList.toggle('is-active', btn.getAttribute('data-entry-meal') === draft.meal);
      });
    }

    layer.addEventListener('input', function (ev) {
      var t = ev.target;
      if (t.id === 'nutri-entry-name') draft.name = t.value;
      else if (t.id === 'nutri-entry-date') draft.date = t.value;
      else if (t.id === 'nutri-entry-grams') draft.grams = t.value.replace(/\D/g, '').slice(0, 4);
      else if (t.id === 'nutri-entry-kcal') draft.kcal = t.value.replace(/\D/g, '').slice(0, 4);
      else if (t.id === 'nutri-entry-protein') draft.protein = t.value.replace(/[^\d.,]/g, '').slice(0, 5);
      else if (t.id === 'nutri-entry-fat') draft.fat = t.value.replace(/[^\d.,]/g, '').slice(0, 5);
      else if (t.id === 'nutri-entry-carbs') draft.carbs = t.value.replace(/[^\d.,]/g, '').slice(0, 5);
      else if (t.id === 'nutri-entry-fiber') draft.fiber = t.value.replace(/[^\d.,]/g, '').slice(0, 5);
    });

    layer.addEventListener('click', function (ev) {
      var mealBtn = ev.target.closest('[data-entry-meal]');
      if (mealBtn) {
        draft.meal = mealBtn.getAttribute('data-entry-meal');
        markMeal();
        return;
      }
      if (!ev.target.closest('[data-nutri-entry-save]')) return;
      var name = String(draft.name || '').trim();
      if (!name) return U.toast('Введите название', 'error');
      var grams = Math.round(toNum(draft.grams, 0));
      if (grams < 1 || grams > 5000) return U.toast('Порция должна быть от 1 до 5000 г', 'error');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(String(draft.date || ''))) return U.toast('Укажите дату', 'error');
      var item = {
        id: draft.id || S.uid('meal'),
        name: name,
        grams: grams,
        kcal: Math.round(clamp(draft.kcal, 0, 5000, 0)),
        protein: Math.round(clamp(draft.protein, 0, 500, 0) * 10) / 10,
        fat: Math.round(clamp(draft.fat, 0, 500, 0) * 10) / 10,
        carbs: Math.round(clamp(draft.carbs, 0, 800, 0) * 10) / 10,
        fiber: Math.round(clamp(draft.fiber, 0, 200, 0) * 10) / 10,
        meal: mealById(draft.meal).id,
        time: '',
        source: 'custom'
      };
      Object.keys(nutrition().diary || {}).forEach(function (key) {
        var day = nutrition().diary[key];
        if (day && Array.isArray(day.meals)) {
          day.meals = day.meals.filter(function (e) { return e.id !== item.id; });
          if (!day.meals.length && key !== item.date) delete nutrition().diary[key];
        }
      });
      ensureDay(item.date).meals.push(item);
      saved = true;
      commitNutrition();
      U.closeSheet(layer, { force: true });
      U.toast(isNew ? 'Запись добавлена' : 'Запись обновлена', 'success', 'check-circle');
    });
  }

  /* ------------------------------------------------------------------ */
  /* Примеры дней из базы рекомендаций                                   */
  /* ------------------------------------------------------------------ */

  function planIdea(goal) {
    return (D.MEAL_IDEAS || []).filter(function (m) { return m.goal === goal; })[0] || null;
  }

  function addPlanMeal(goal, mealId, date) {
    var idea = planIdea(goal);
    if (!idea) return;
    var meal = (idea.meals || []).filter(function (m) { return m.meal === mealId; })[0];
    if (!meal) return;
    var t = planMealTotals(meal);
    var grams = (meal.items || []).reduce(function (sum, item) { return sum + (Number(item.grams) || 0); }, 0);
    ensureDay(date).meals.push({
      id: S.uid('meal'),
      name: meal.title,
      grams: Math.round(grams),
      kcal: Math.round(t.kcal),
      protein: Math.round(t.protein * 10) / 10,
      fat: Math.round(t.fat * 10) / 10,
      carbs: Math.round(t.carbs * 10) / 10,
      fiber: Math.round(t.fiber * 10) / 10,
      meal: meal.meal,
      time: '',
      source: 'custom'
    });
    commitNutrition();
    U.toast(meal.title + ' добавлено в дневник', 'success', 'check-circle');
  }

  function addPlanDay(goal, date) {
    var idea = planIdea(goal);
    if (!idea) return;
    var day = ensureDay(date);
    (idea.meals || []).forEach(function (meal) {
      var t = planMealTotals(meal);
      var grams = (meal.items || []).reduce(function (sum, item) { return sum + (Number(item.grams) || 0); }, 0);
      day.meals.push({
        id: S.uid('meal'),
        name: meal.title,
        grams: Math.round(grams),
        kcal: Math.round(t.kcal),
        protein: Math.round(t.protein * 10) / 10,
        fat: Math.round(t.fat * 10) / 10,
        carbs: Math.round(t.carbs * 10) / 10,
        fiber: Math.round(t.fiber * 10) / 10,
        meal: meal.meal,
        time: '',
        source: 'custom'
      });
    });
    commitNutrition();
    U.toast('Пример дня добавлен в дневник', 'success', 'calendar-plus');
  }
})();
