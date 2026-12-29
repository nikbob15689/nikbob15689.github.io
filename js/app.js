/* Главный модуль приложения */
(function () {
  'use strict';

  var S = window.Store;
  var U = window.UI;
  var esc = U.esc;

  var App = window.App = {
    state: null,
    actions: {},
    deferredPrompt: null,
    ui: {
      tab: 'week',
      selectedDate: S.todayKey(),
      logLimit: 12,
      logTab: 'sessions',
      expandedLogs: [],
      logRendered: 0,
      maxLiftFilter: 'all',
      nutritionTab: 'today',
      nutritionDate: S.todayKey(),
      nutritionFoodQuery: '',
      nutritionFoodGroup: '',
      analystTab: 'overview',
      installTipDismissed: false
    }
  };

  /* ------------------------------------------------------------------ */
  /* Общие помощники                                                     */
  /* ------------------------------------------------------------------ */

  App.thumb = function (image, name, cls) {
    return '<span class="thumb ' + (cls || '') + '">' +
      '<span class="thumb__ph">' + U.icon('dumbbell', 16) + '</span>' +
      (image ? '<img src="' + esc(image) + '" alt="' + esc(name || '') + '" loading="lazy">' : '') +
      '</span>';
  };

  App.templateSummary = function (t) {
    if (!t) return '';
    var sets = t.exercises.reduce(function (s, e) { return s + (Number(e.sets) || 0); }, 0);
    var ss = S.supersetCount(t.exercises);
    return S.exerciseCountLabel(t.exercises.length) + ' · ' + sets + ' ' + S.plural(sets, 'подход', 'подхода', 'подходов') + (ss ? ' · ' + ss + ' ' + S.plural(ss, 'суперсет', 'суперсета', 'суперсетов') : '') + ' · ≈ ' + S.estimateMinutes(t) + ' мин';
  };

  App.templateThumbs = function (t, limit) {
    limit = limit || 4;
    var exercises = (t && t.exercises ? t.exercises : []).filter(function (e) { return e.image; });
    var html = exercises.slice(0, limit).map(function (e) {
      return App.thumb(e.image, e.name, 'thumb--xs');
    }).join('');
    if (exercises.length > limit) {
      html += '<span class="thumb-more">+' + (exercises.length - limit) + '</span>';
    }
    if (!html) html = App.thumb('', '', 'thumb--xs');
    return html;
  };

  App.persist = function (refresh) {
    var res = S.save(App.state);
    if (!res.ok) U.toast(res.error, 'error');
    if (refresh !== false) App.renderAll();
    return res.ok;
  };

  App.saveQuiet = function () {
    var res = S.save(App.state);
    if (!res.ok) U.toast(res.error, 'error');
    return res.ok;
  };

  App.weekdaysForTemplate = function (id) {
    var names = [];
    App.state.schedule.forEach(function (tid, i) {
      if (tid === id) names.push(S.DAYS_SHORT[i]);
    });
    return names;
  };

  App.assignedDayNames = function () {
    var names = [];
    App.state.schedule.forEach(function (tid, i) {
      if (tid) names.push(S.DAYS_SHORT[i]);
    });
    return names;
  };

  App.templateColor = function (t) {
    return S.pickColor(t && t.color);
  };

  App.statusFor = function (plan) {
    if (plan.completed) return { kind: 'done', label: plan.sessions.length > 1 ? plan.sessions.length + ' ' + S.plural(plan.sessions.length, 'тренировка', 'тренировки', 'тренировок') : 'Выполнено' };
    if (plan.template && plan.isPast) return { kind: 'missed', label: 'Пропущено' };
    if (plan.template) return { kind: 'planned', label: plan.isToday ? 'Сегодня' : 'По плану' };
    return { kind: 'rest', label: 'Отдых' };
  };

  App.planSets = function (t) {
    return t ? t.exercises.reduce(function (s, e) { return s + (Number(e.sets) || 0); }, 0) : 0;
  };

  App.scrollTop = function (behavior) {
    try { window.scrollTo({ top: 0, behavior: behavior || 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
  };

  App.selectDate = function (key) {
    App.ui.selectedDate = key;
    App.renderWeek();
    App.renderPlan();
    App.renderLog();
  };

  App.goTab = function (tab, opts) {
    App.ui.tab = tab;
    renderTabs();
    ['week', 'plan', 'log', 'nutrition', 'analyst'].forEach(function (name) {
      var screen = document.getElementById('screen-' + name);
      if (!screen) return;
      var active = name === tab;
      screen.hidden = !active;
      screen.classList.toggle('is-active', active);
    });
    if (tab === 'nutrition' && App.renderNutrition) App.renderNutrition();
    if (!opts || opts.scroll !== false) App.scrollTop('smooth');
  };

  /* ------------------------------------------------------------------ */
  /* Тема                                                                */
  /* ------------------------------------------------------------------ */

  App.themeValue = function (setting) {
    if (setting === 'auto') {
      try {
        return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      } catch (e) { return 'light'; }
    }
    return setting === 'dark' ? 'dark' : 'light';
  };

  App.applyTheme = function () {
    var resolved = App.themeValue(App.state && App.state.settings && App.state.settings.theme);
    document.documentElement.setAttribute('data-theme', resolved);
    document.documentElement.style.colorScheme = resolved;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', resolved === 'dark' ? '#08050F' : '#F2F4F9');
    var label = resolved === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему';
    document.querySelectorAll('[data-action="toggle-theme"]').forEach(function (el) {
      el.setAttribute('aria-label', label);
      el.setAttribute('title', label);
    });
  };

  App.setTheme = function (theme) {
    if (['light', 'dark', 'auto'].indexOf(theme) < 0) theme = 'light';
    App.state.settings.theme = theme;
    App.saveQuiet();
    App.applyTheme();
  };

  App.toggleTheme = function () {
    var current = App.themeValue(App.state.settings.theme);
    var next = current === 'dark' ? 'light' : 'dark';
    App.state.settings.theme = next;
    App.saveQuiet();
    App.applyTheme();
    U.toast(next === 'dark' ? 'Тёмная тема включена' : 'Светлая тема включена', 'success', next === 'dark' ? 'moon' : 'sun');
  };

  App.actions['toggle-theme'] = function () { App.toggleTheme(); };

  /* ------------------------------------------------------------------ */
  /* Рендер недели                                                       */
  /* ------------------------------------------------------------------ */

  App.renderWeek = function () {
    var screen = document.getElementById('screen-week');
    if (!screen) return;
    var state = App.state;
    var selected = S.parseKey(App.ui.selectedDate);
    var monday = S.startOfWeek(selected);
    var todayMonday = S.startOfWeek(new Date());
    var isCurrent = S.dateKey(monday) === S.dateKey(todayMonday);
    var ws = S.weekStats(state, monday);
    var percent = ws.planned ? Math.min(100, Math.round(ws.doneDays / ws.planned * 100)) : 0;
    var selectedPlan = S.getDayPlan(state, App.ui.selectedDate);
    var days = [];

    for (var i = 0; i < 7; i++) {
      var date = S.addDays(monday, i);
      var key = S.dateKey(date);
      var plan = S.getDayPlan(state, key);
      var isSelected = key === App.ui.selectedDate;
      var isToday = key === S.todayKey();
      var stateMark = plan.completed
        ? '<span class="day-chip__state is-done">' + U.icon('check', 9) + '</span>'
        : plan.template
          ? '<span class="day-chip__state" style="--dot:' + App.templateColor(plan.template) + '"></span>'
          : '<span class="day-chip__state is-empty"></span>';
      days.push(
        '<button type="button" class="day-chip' +
        (isSelected ? ' is-selected' : '') +
        (isToday ? ' is-today' : '') +
        (plan.template ? ' has-training' : '') +
        (plan.completed ? ' is-completed' : '') +
        '" data-action="select-date" data-date="' + key + '" aria-pressed="' + (isSelected ? 'true' : 'false') + '">' +
        '<span class="day-chip__wd">' + S.DAYS_SHORT[i] + '</span>' +
        '<span class="day-chip__num">' + date.getDate() + '</span>' +
        '<span class="sr-only">, ' + esc(S.fullDateLabel(key)) + '</span>' +
        stateMark +
        '</button>'
      );
    }

    var activeHtml = state.active ? renderActiveBanner(state.active) : '';
    var heroHtml = renderHero(selectedPlan, selected);
    var chartHtml = renderChart(monday);
    var scheduleHtml = renderWeekSchedule(monday);
    var installHtml = renderInstallBanner();
    var tipHtml = '';
    if (state.settings.seeded && !state.settings.tipDismissed && !state.history.length) {
      tipHtml = '<div class="tip-card">' +
        '<span class="tip-card__icon">' + U.icon('sparkles', 18) + '</span>' +
        '<div><strong>Это пример плана</strong><p>Замените упражнения и настройте дни под себя — всё редактируется.</p></div>' +
        '<button class="icon-btn icon-btn--sm" data-action="tip-dismiss" aria-label="Скрыть подсказку">' + U.icon('x', 16) + '</button>' +
        '<button class="text-btn" data-action="go-plan">Открыть план</button>' +
        '</div>';
    }

    screen.innerHTML =
      '<div class="week-heading">' +
      '<div class="week-heading__text">' +
      '<span class="eyebrow">Неделя ' + S.isoWeek(monday) + (monday.getFullYear() !== new Date().getFullYear() ? ' · ' + monday.getFullYear() : '') + '</span>' +
      '<h2>' + esc(S.monthRangeLabel(monday)) + '</h2>' +
      '<div class="week-heading__sub">' +
      (isCurrent ? 'Текущая неделя' : '<button class="text-btn text-btn--muted" data-action="week-today">↑ Вернуться к сегодня</button>') +
      '</div>' +
      '</div>' +
      '<div class="week-arrows">' +
      '<button type="button" class="icon-btn" data-action="week-prev" aria-label="Предыдущая неделя">' + U.icon('chevron-left', 20) + '</button>' +
      '<button type="button" class="icon-btn" data-action="week-next" aria-label="Следующая неделя">' + U.icon('chevron-right', 20) + '</button>' +
      '</div>' +
      '</div>' +

      '<div class="week-strip" role="group" aria-label="Дни недели">' + days.join('') + '</div>' +

      '<div class="week-summary">' +
      '<div class="week-summary__label"><strong>' + ws.doneDays + '</strong> из ' + ws.planned + ' ' + S.plural(ws.planned, 'тренировки', 'тренировок', 'тренировок') + '</div>' +
      '<div class="progress-track"><span style="width:' + percent + '%"></span></div>' +
      '<span class="week-summary__sets">' + ws.totalSets + ' подх.</span>' +
      '</div>' +

      activeHtml +
      installHtml +
      tipHtml +
      heroHtml +
      chartHtml +
      scheduleHtml;
  };

  function renderInstallBanner() {
    if (!App.deferredPrompt || App.ui.installTipDismissed) return '';
    var standalone = false;
    try {
      standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
    } catch (e) { /* ignore */ }
    if (standalone) return '';
    return '<div class="install-banner">' +
      '<span class="install-banner__icon">' + U.icon('smartphone', 19) + '</span>' +
      '<span class="install-banner__text"><strong>Установить «Мой фитнес»</strong><small>Открывайте с главного экрана — без браузера</small></span>' +
      '<button type="button" class="btn btn--tiny btn--primary" data-action="install-app">Установить</button>' +
      '<button type="button" class="install-banner__dismiss" data-action="dismiss-install" aria-label="Скрыть предложение установки">' + U.icon('x', 15) + '</button>' +
      '</div>';
  }

  function renderActiveBanner(active) {
    var elapsed = Math.max(0, Date.now() - active.startedAt);
    var done = active.exercises.reduce(function (s, e) {
      return s + (e.done ? e.done.filter(Boolean).length : 0);
    }, 0);
    return '<button type="button" class="resume-card" data-action="workout-resume">' +
      '<span class="resume-card__pulse"><span></span></span>' +
      '<span class="resume-card__text"><small>Незавершённая тренировка</small><strong>' + esc(active.name) + '</strong>' +
      '<span>' + S.formatClock(elapsed) + ' · ' + done + ' подх. выполнено</span></span>' +
      '<span class="resume-card__go">' + U.icon('play', 16) + '</span>' +
      '</button>';
  }

  function renderHero(plan, selectedDate) {
    var state = App.state;
    var isToday = plan.key === S.todayKey();
    var menuBtn = '<button type="button" class="hero-menu" data-action="open-day-actions" data-date="' + plan.key + '" aria-label="Действия с днём">' + U.icon('more', 20) + '</button>';

    if (plan.completed) {
      var latest = plan.sessions[0];
      var totalSets = plan.sessions.reduce(function (s, h) { return s + (h.totalSets || 0); }, 0);
      var extra = plan.sessions.length > 1 ? '<span class="pill pill--soft">+' + (plan.sessions.length - 1) + ' ещё</span>' : '';
      return '<article class="hero-card hero-card--done" style="--tone:' + App.templateColor({ color: latest.color }) + '">' +
        '<div class="hero-card__glow"></div>' +
        '<div class="hero-top"><span class="hero-tag is-done">' + U.icon('check-circle', 14) + ' ВЫПОЛНЕНО</span>' + menuBtn + '</div>' +
        '<h2 class="hero-title">' + esc(latest.name) + ' ' + extra + '</h2>' +
        '<p class="hero-copy">' + esc(isToday ? 'Сегодня' : S.fullDateLabel(plan.key)) + ' · ' + S.formatDuration(latest.durationSec) + '</p>' +
        '<div class="hero-meta">' +
        '<span>' + U.icon('layers', 15) + latest.exercises.length + ' упр.</span>' +
        '<span>' + U.icon('check', 15) + totalSets + ' ' + S.plural(totalSets, 'подход', 'подхода', 'подходов') + '</span>' +
        '<span>' + U.icon('clock', 15) + formatTime(latest.finishedAt) + '</span>' +
        '</div>' +
        '<div class="hero-actions">' +
        '<button type="button" class="btn btn--soft" data-action="day-add-workout" data-date="' + plan.key + '">' + U.icon('plus', 17) + ' Добавить ещё</button>' +
        '<button type="button" class="btn btn--ghost btn--icon" data-action="go-log" aria-label="Открыть дневник">' + U.icon('notebook', 19) + '</button>' +
        '</div>' +
        '</article>';
    }

    if (!plan.template) {
      var isPast = plan.isPast;
      return '<article class="hero-card hero-card--rest">' +
        '<div class="hero-top"><span class="hero-tag is-muted">' + (isPast ? 'ОТДЫХ' : 'ВОССТАНОВЛЕНИЕ') + '</span>' + menuBtn + '</div>' +
        '<div class="rest-art">' + U.icon('moon', 30) + '</div>' +
        '<h2 class="hero-title">' + (isPast ? 'День отдыха' : 'День восстановления') + '</h2>' +
        '<p class="hero-copy">' + (isPast ? 'Тренировки в этот день не было. Можно добавить её сейчас.' : 'Отдых — часть плана. Можно добавить тренировку на этот день.') + '</p>' +
        '<div class="hero-actions">' +
        '<button type="button" class="btn btn--primary" data-action="day-add-workout" data-date="' + plan.key + '">' + U.icon('plus', 18) + ' Добавить тренировку</button>' +
        '<button type="button" class="btn btn--ghost btn--icon" data-action="open-schedule" aria-label="Настроить график">' + U.icon('calendar', 19) + '</button>' +
        '</div>' +
        '</article>';
    }

    var t = plan.template;
    var color = App.templateColor(t);
    var tag = plan.isPast ? 'ПРОПУЩЕНО' : isToday ? 'ТРЕНИРОВКА СЕГОДНЯ' : 'ТРЕНИРОВКА';
    var exImages = t.exercises.filter(function (ex) { return ex.image; }).slice(0, 4);
    var thumbs = exImages.map(function (ex) { return App.thumb(ex.image, ex.name, 'thumb--sm'); }).join('');
    if (exImages.length > 4) thumbs += '<span class="thumb-more">+' + (exImages.length - 4) + '</span>';

    var startBtn = t.exercises.length
      ? '<button type="button" class="btn btn--primary btn--wide" data-action="start-workout" data-date="' + plan.key + '" data-template="' + t.id + '">' + U.icon('play', 17) + ' Начать тренировку</button>'
      : '<button type="button" class="btn btn--primary btn--wide" data-action="template-edit" data-id="' + t.id + '">' + U.icon('plus', 17) + ' Добавить упражнения</button>';

    return '<article class="hero-card" style="--tone:' + color + '">' +
      '<div class="hero-card__glow"></div>' +
      '<div class="hero-top"><span class="hero-tag" style="--tone:' + color + '"><i></i>' + tag + '</span>' + menuBtn + '</div>' +
      '<h2 class="hero-title">' + esc(t.name) + '</h2>' +
      '<p class="hero-copy">' + esc(t.note || 'Сфокусируйтесь на технике и качестве повторений.') + '</p>' +
      '<div class="hero-meta">' +
      '<span>' + U.icon('layers', 15) + S.exerciseCountLabel(t.exercises.length) + '</span>' +
      '<span>' + U.icon('target', 15) + App.planSets(t) + ' ' + S.plural(App.planSets(t), 'подход', 'подхода', 'подходов') + '</span>' +
      '<span>' + U.icon('clock', 15) + '≈ ' + S.estimateMinutes(t) + ' мин</span>' +
      '</div>' +
      '<div class="hero-footer">' +
      '<div class="hero-thumbs">' + (thumbs || '<span class="hero-thumbs__empty">Фото появятся из базы</span>') + '</div>' +
      '</div>' +
      (App.analystTip ? App.analystTip(t) : '') +
      '<div class="hero-actions">' + startBtn +
      '<button type="button" class="btn btn--ghost btn--icon" data-action="open-day-actions" data-date="' + plan.key + '" aria-label="Изменить день">' + U.icon('settings', 19) + '</button>' +
      '</div>' +
      '</article>';
  }

  function renderChart(selectedMonday) {
    var weeks = S.lastWeeks(App.state, 6);
    var max = 7;
    var total = weeks.reduce(function (s, w) { return s + w.done; }, 0);
    var streak = S.streakWeeks(App.state);
    var cols = weeks.map(function (w) {
      var planPct = Math.max(0, Math.min(100, w.planned / max * 100));
      var donePct = w.done ? Math.max(5, Math.min(100, w.done / max * 100)) : 0;
      var isSelected = S.dateKey(S.startOfWeek(S.parseKey(App.ui.selectedDate))) === w.key;
      return '<button type="button" class="chart-col' + (isSelected ? ' is-selected' : '') + '" data-action="chart-week" data-date="' + w.key + '" title="Неделя ' + w.week + ': ' + w.done + ' из ' + w.planned + '" aria-label="Неделя ' + w.week + ', выполнено ' + w.done + ' из ' + w.planned + '">' +
        '<span class="chart-track">' +
        '<span class="chart-plan" style="height:' + planPct + '%"></span>' +
        '<span class="chart-done" style="height:' + donePct + '%"></span>' +
        '</span>' +
        '<span class="chart-week">' + w.week + (w.current ? '<i></i>' : '') + '</span>' +
        '</button>';
    }).join('');

    return '<section class="panel chart-panel">' +
      '<header class="panel-head">' +
      '<div><h3>Активность</h3><p>' + (total ? total + ' ' + S.plural(total, 'тренировка', 'тренировки', 'тренировок') + ' за 6 недель' : 'Здесь появится ваш прогресс') + '</p></div>' +
      (streak ? '<span class="pill pill--accent">' + U.icon('flame', 13) + ' ' + streak + ' нед.</span>' : '<span class="chart-legend"><i></i>по плану</span>') +
      '</header>' +
      '<div class="chart">' + cols + '</div>' +
      '<div class="chart-foot"><span><i class="dot dot--accent"></i>выполнено</span><span><i class="dot dot--muted"></i>план</span></div>' +
      '</section>';
  }

  function renderWeekSchedule(monday) {
    var rows = '';
    for (var i = 0; i < 7; i++) {
      var date = S.addDays(monday, i);
      var key = S.dateKey(date);
      var plan = S.getDayPlan(App.state, key);
      var status = App.statusFor(plan);
      var subtitle;
      if (plan.completed) {
        var doneSets = plan.sessions.reduce(function (s, h) { return s + (h.totalSets || 0); }, 0);
        var rel = S.relativeLabel(key);
        subtitle = doneSets + ' ' + S.plural(doneSets, 'подход', 'подхода', 'подходов') + (rel ? ' · ' + rel : '');
      } else if (plan.template) {
        subtitle = plan.isPast ? 'Пропущено' : (plan.template.note || App.templateSummary(plan.template));
      } else {
        subtitle = plan.isPast ? 'Без тренировки' : 'Отдых';
      }
      var color = plan.template ? App.templateColor(plan.template) : '#6F6284';
      var mark = plan.completed
        ? '<span class="schedule-mark is-done">' + U.icon('check', 13) + '</span>'
        : plan.template
          ? '<span class="schedule-dot" style="background:' + color + '"></span>'
          : '<span class="schedule-dot is-empty"></span>';
      rows += '<button type="button" class="schedule-row" data-action="open-day-actions" data-date="' + key + '">' +
        '<span class="schedule-date' + (key === S.todayKey() ? ' is-today' : '') + '"><b>' + date.getDate() + '</b><span>' + S.DAYS_SHORT[i] + '</span></span>' +
        '<span class="schedule-info"><strong' + (plan.template ? '' : ' class="is-muted"') + '>' + esc(plan.template ? plan.template.name : 'Отдых') + '</strong>' +
        '<small>' + esc(subtitle || (status.label)) + '</small></span>' +
        '<span class="schedule-side">' + mark + '<span class="schedule-status is-' + status.kind + '">' + esc(status.label) + '</span>' + U.icon('chevron-right', 16) + '</span>' +
        '</button>';
    }
    return '<section class="panel schedule-panel">' +
      '<header class="panel-head">' +
      '<div><h3>График недели</h3><p>Нажмите на день, чтобы изменить</p></div>' +
      '<button type="button" class="text-btn" data-action="open-schedule">Изменить</button>' +
      '</header>' +
      '<div class="schedule-list">' + rows + '</div>' +
      '</section>';
  }

  /* ------------------------------------------------------------------ */
  /* Рендер плана                                                        */
  /* ------------------------------------------------------------------ */

  App.renderPlan = function () {
    var screen = document.getElementById('screen-plan');
    if (!screen) return;
    var state = App.state;
    var templates = state.templates;
    var assigned = App.assignedDayNames();
    var totalExercises = templates.reduce(function (s, t) { return s + t.exercises.length; }, 0);

    var cards = templates.map(function (t, index) {
      var color = App.templateColor(t);
      var days = App.weekdaysForTemplate(t.id);
      var daysHtml = days.length
        ? days.map(function (d) { return '<span class="day-tag">' + d + '</span>'; }).join('')
        : '<span class="day-tag is-empty">не в графике</span>';
      return '<article class="template-card" style="--tone:' + color + '">' +
        '<div class="template-card__top">' +
        '<span class="template-number">' + String(index + 1).padStart(2, '0') + '</span>' +
        '<div class="template-top-actions">' +
        '<button type="button" class="icon-btn icon-btn--sm" data-action="template-menu" data-id="' + t.id + '" aria-label="Действия с тренировкой">' + U.icon('more', 19) + '</button>' +
        '</div></div>' +
        '<button type="button" class="template-card__main" data-action="template-edit" data-id="' + t.id + '">' +
        '<h3>' + esc(t.name) + '</h3>' +
        '<p>' + esc(t.note || App.templateSummary(t)) + '</p>' +
        '<div class="template-meta">' +
        '<span>' + U.icon('layers', 14) + S.exerciseCountLabel(t.exercises.length) + '</span>' +
        '<span>' + U.icon('target', 14) + App.planSets(t) + ' подх.</span>' +
        '<span>' + U.icon('clock', 14) + '≈ ' + S.estimateMinutes(t) + ' мин</span>' +
        '</div>' +
        '<div class="template-thumbs">' + App.templateThumbs(t, 4) + '</div>' +
        '</button>' +
        '<div class="template-card__foot">' +
        '<div class="day-tags">' + daysHtml + '</div>' +
        '<button type="button" class="btn btn--tiny btn--soft" data-action="template-edit" data-id="' + t.id + '">' + U.icon('pencil', 14) + ' Редактировать</button>' +
        '</div>' +
        '</article>';
    }).join('');

    screen.innerHTML =
      '<div class="page-head">' +
      '<div><span class="eyebrow">Конструктор</span><h2>Мои тренировки</h2><p class="page-head__sub">' + (templates.length ? templates.length + ' ' + S.plural(templates.length, 'шаблон', 'шаблона', 'шаблонов') + ' · ' + S.exerciseCountLabel(totalExercises) : 'Создайте свой первый план') + '</p></div>' +
      '<button type="button" class="btn btn--primary btn--small" data-action="template-new">' + U.icon('plus', 17) + ' Создать</button>' +
      '</div>' +

      '<button type="button" class="schedule-banner" data-action="open-schedule">' +
      '<span class="schedule-banner__icon">' + U.icon('calendar', 22) + '</span>' +
      '<span class="schedule-banner__text"><small>Недельный график</small><strong>' + (assigned.length ? assigned.join(' · ') : 'Дни не выбраны') + '</strong></span>' +
      '<span class="schedule-banner__action">' + (assigned.length ? 'Изменить' : 'Настроить') + U.icon('chevron-right', 15) + '</span>' +
      '</button>' +

      (App.analystPlanBanner ? App.analystPlanBanner() : '') +

      (templates.length
        ? '<div class="section-label"><span>Шаблоны</span><span>' + S.exerciseCountLabel(totalExercises) + '</span></div>' + cards
        : '<div class="empty-state">' +
          '<div class="empty-state__art">' + U.icon('dumbbell', 32) + '</div>' +
          '<h3>Пока нет тренировок</h3>' +
          '<p>Создайте шаблон: задайте упражнения, подходы и повторения. Фото подтянутся автоматически.</p>' +
          '<div class="btn-row">' +
          '<button type="button" class="btn btn--primary" data-action="template-new">' + U.icon('plus', 17) + ' Создать тренировку</button>' +
          '<button type="button" class="btn btn--ghost" data-action="load-demo">Загрузить пример</button>' +
          '</div></div>') +

      '<button type="button" class="add-template-btn" data-action="template-new">' +
      '<span class="add-template-btn__icon">' + U.icon('plus', 20) + '</span>' +
      '<span><strong>Новая тренировка</strong><small>Соберите план из базы упражнений</small></span>' +
      '</button>' +

      '<div class="source-note">' +
      U.icon('image', 15) +
      '<span>Иллюстрации упражнений — Exercise data by <a href="https://repdb.co/exercises/" target="_blank" rel="noopener noreferrer">RepDB (repdb.co)</a>. База: ' + S.exerciseCountLabel(S.CATALOG.length) + '.</span>' +
      '</div>';
  };

  /* ------------------------------------------------------------------ */
  /* Рендер дневника                                                     */
  /* ------------------------------------------------------------------ */

  App.renderLog = function () {
    var screen = document.getElementById('screen-log');
    if (!screen) return;
    var state = App.state;
    var stats = S.overallStats(state);
    var history = state.history.slice().sort(function (a, b) {
      return b.date === a.date ? b.finishedAt - a.finishedAt : b.date.localeCompare(a.date);
    });
    var tab = App.ui.logTab === 'weeks' ? 'weeks' : App.ui.logTab === 'max' ? 'max' : 'sessions';
    var weeks = S.weeklySummaries(state, 8);
    var maxCount = Array.isArray(state.maxAttempts) ? state.maxAttempts.length : 0;

    var tabsHtml = '<div class="seg-tabs seg-tabs--three" role="tablist" aria-label="Разделы дневника">' +
      '<button type="button" class="seg-tab seg-tab--violet' + (tab === 'sessions' ? ' is-active' : '') + '" role="tab" aria-selected="' + (tab === 'sessions') + '" data-action="log-view" data-view="sessions">' +
      U.icon('notebook', 15) + '<span>Тренировки</span><b>' + history.length + '</b></button>' +
      '<button type="button" class="seg-tab seg-tab--cyan' + (tab === 'weeks' ? ' is-active' : '') + '" role="tab" aria-selected="' + (tab === 'weeks') + '" data-action="log-view" data-view="weeks">' +
      U.icon('calendar', 15) + '<span>Недели</span><b>8</b></button>' +
      '<button type="button" class="seg-tab seg-tab--amber' + (tab === 'max' ? ' is-active' : '') + '" role="tab" aria-selected="' + (tab === 'max') + '" data-action="log-view" data-view="max">' +
      U.icon('trophy', 15) + '<span>Проходки</span><b>' + maxCount + '</b></button>' +
      '</div>';

    var statsHtml = '<div class="log-stats">' +
      statCard(stats.workouts, S.plural(stats.workouts, 'тренировка', 'тренировки', 'тренировок'), 'layers', 'violet') +
      statCard(stats.totalSets, S.plural(stats.totalSets, 'подход', 'подхода', 'подходов'), 'target', 'coral') +
      statCard(stats.avgMinutes, 'мин в среднем', 'clock', 'cyan') +
      statCard(stats.prs, S.plural(stats.prs, 'личный рекорд', 'личных рекорда', 'личных рекордов'), 'trophy', 'amber') +
      '</div>';

    var bodyHtml = '';
    if (tab === 'max' && App.maxAttemptsHtml) {
      bodyHtml = App.maxAttemptsHtml();
    } else if (!history.length) {
      bodyHtml = '<div class="empty-state empty-state--log">' +
        '<div class="empty-state__art">' + U.icon('notebook', 32) + '</div>' +
        '<h3>Ещё нет записей</h3>' +
        '<p>Начните тренировку из плана — выполненные подходы, повторы и время сохранятся здесь.</p>' +
        '<button type="button" class="btn btn--primary" data-action="go-week">' + U.icon('arrow-left', 17) + ' К неделе</button>' +
        '</div>';
    } else if (tab === 'sessions') {
      var shown = history.slice(0, App.ui.logLimit);
      var groups = [];
      var lastGroup = '';
      shown.forEach(function (h) {
        var label = monthGroup(h.date);
        if (label !== lastGroup) {
          groups.push('<div class="log-month"><span>' + esc(label) + '</span><span>' + monthCount(history, h.date) + '</span></div>');
          lastGroup = label;
        }
        groups.push(renderLogEntry(h, stats.prsBySession));
      });
      var moreHtml = history.length > shown.length
        ? '<button type="button" class="btn btn--ghost btn--wide" data-action="log-more">Показать ещё</button>'
        : '';
      bodyHtml = '<div class="log-session-head"><span><strong>' + shown.length + '</strong> из ' + history.length + ' записей</span><span>' + (stats.avgMinutes ? 'в среднем ' + stats.avgMinutes + ' мин' : '') + '</span></div>' +
        groups.join('') + moreHtml;
    } else {
      bodyHtml = '<div class="week-cards">' + weeks.map(function (w) {
        var pct = w.planned ? Math.min(100, Math.round(w.doneDays / w.planned * 100)) : 0;
        var dots = '';
        for (var i = 0; i < 7; i++) {
          var key = S.dateKey(S.addDays(w.monday, i));
          var plan = S.getDayPlan(state, key);
          var cls = plan.completed ? 'is-done' : plan.template ? 'is-plan' : 'is-rest';
          dots += '<i class="' + cls + '" title="' + esc(S.DAYS_SHORT[i]) + '"></i>';
        }
        return '<button type="button" class="week-card' + (w.current ? ' is-current' : '') + '" data-action="log-week" data-date="' + w.key + '">' +
          '<div class="week-card__top">' +
          '<span class="week-card__range">' + esc(w.range) + '<small>Неделя ' + w.week + (w.current ? ' · текущая' : '') + '</small></span>' +
          '<span class="week-card__pct">' + pct + '%</span>' +
          '</div>' +
          '<div class="week-card__bar"><span style="width:' + pct + '%"></span></div>' +
          '<div class="week-card__days">' + dots + '</div>' +
          '<div class="week-card__metrics">' +
          '<span>' + U.icon('layers', 13) + '<b>' + w.sessions + '</b> ' + S.plural(w.sessions, 'тренировка', 'тренировки', 'тренировок') + '</span>' +
          '<span>' + U.icon('target', 13) + '<b>' + w.sets + '</b> подх.</span>' +
          '<span>' + U.icon('clock', 13) + '<b>' + w.minutes + '</b> мин</span>' +
          '</div>' +
          '</button>';
      }).join('') + '</div>';
    }

    screen.innerHTML =
      '<div class="page-head">' +
      '<div><span class="eyebrow">Дневник</span><h2>Мой прогресс</h2><p class="page-head__sub">' + (history.length ? 'История, рекорды и недельная динамика' : 'Здесь будет история тренировок') + '</p></div>' +
      (stats.streak ? '<span class="page-head__badge">' + U.icon('flame', 14) + ' ' + stats.streak + '</span>' : '') +
      '</div>' +
      tabsHtml +
      ((history.length && tab !== 'max') ? statsHtml : '') +
      bodyHtml +
      '<div class="source-note source-note--quiet">' +
      U.icon('info', 15) + '<span>Данные хранятся только на этом устройстве. Сделайте резервную копию в настройках.</span>' +
      '</div>';
  };

  function statCard(value, label, iconName, variant) {
    return '<div class="stat-card stat-card--' + (variant || 'violet') + '">' +
      '<span class="stat-card__icon">' + U.icon(iconName, 17) + '</span>' +
      '<strong>' + value + '</strong><span>' + esc(label) + '</span></div>';
  }

  function renderLogEntry(h, prsBySession) {
    var expanded = App.ui.expandedLogs.indexOf(h.id) > -1;
    var color = App.templateColor({ color: h.color });
    var prs = Number(prsBySession && prsBySession[h.id]) || 0;
    var exercisesDone = (h.exercises || []).filter(function (e) { return e.doneSets > 0; }).length;
    var d = S.parseKey(h.date);
    var details = (h.exercises || []).map(function (ex) {
      var results = S.setResults(ex);
      var reps = results.length
        ? '<span class="log-ex__reps">' + results.map(function (r) {
          var w = r.weight > 0 ? String(Math.round(r.weight * 100) / 100).replace('.', ',') : '';
          var label = w ? w + '×' + r.reps : String(r.reps);
          var title = (w ? w + ' кг × ' : '') + r.reps + ' повт.';
          return '<i title="' + esc(title) + '">' + esc(label) + '</i>';
        }).join('') + '</span>'
        : '';
      var legacyWeight = !results.length && ex.weight ? '<small>' + esc(ex.weight) + ' кг</small>' : '';
      return '<div class="log-ex">' + App.thumb(ex.image, ex.name, 'thumb--xxs') +
        '<span class="log-ex__name"><span>' + esc(ex.name) + '</span>' +
        (reps || '<small>подходы без повторов</small>') + '</span>' +
        '<span class="log-ex__num">' + ex.doneSets + '/' + ex.sets + legacyWeight + '</span>' +
        '</div>';
    }).join('');
    return '<article class="log-entry' + (expanded ? ' is-open' : '') + '" style="--tone:' + color + '">' +
      '<button type="button" class="log-head" data-action="log-toggle" data-id="' + h.id + '" aria-expanded="' + (expanded ? 'true' : 'false') + '">' +
      '<span class="log-date"><b>' + d.getDate() + '</b><small>' + esc(S.MONTHS_SHORT[d.getMonth()]) + '</small></span>' +
      '<span class="log-head__text"><strong>' + esc(h.name) + '</strong><small>' + esc(logDate(h.date)) + ' · ' + S.formatDuration(h.durationSec) + '</small></span>' +
      '<span class="log-head__sets"><b>' + (h.totalSets || 0) + '</b><small>подх.</small></span>' +
      '<span class="log-head__chev' + (expanded ? ' is-open' : '') + '">' + U.icon('chevron-down', 17) + '</span>' +
      '</button>' +
      '<div class="log-body"' + (expanded ? '' : ' hidden') + '>' +
      '<div class="log-facts">' +
      '<span>' + U.icon('layers', 13) + exercisesDone + ' упр.</span>' +
      (prs ? '<span>' + U.icon('trophy', 13) + '+' + prs + ' ' + S.plural(prs, 'рекорд', 'рекорда', 'рекордов') + '</span>' : '') +
      '<span>' + U.icon('clock', 13) + S.formatDuration(h.durationSec) + '</span>' +
      '</div>' +
      '<div class="log-ex-list">' + details + '</div>' +
      '<div class="log-actions">' +
      '<button type="button" class="btn btn--tiny btn--soft" data-action="log-repeat" data-id="' + h.id + '">' + U.icon('repeat', 14) + ' Повторить</button>' +
      '<button type="button" class="btn btn--tiny btn--ghost-danger" data-action="log-delete" data-id="' + h.id + '">' + U.icon('trash', 14) + ' Удалить</button>' +
      '</div></div>' +
      '</article>';
  }

  App.actions['log-view'] = function (el) {
    var view = el.getAttribute('data-view');
    if (view !== 'weeks' && view !== 'max') view = 'sessions';
    if (App.ui.logTab === view) return;
    App.ui.logTab = view;
    App.renderLog();
  };

  App.actions['log-week'] = function (el) {
    var date = el.getAttribute('data-date');
    if (!date) return;
    App.ui.selectedDate = date;
    App.goTab('week');
    App.renderWeek();
    App.renderPlan();
    App.renderLog();
  };

  function logDate(key) {
    var rel = S.relativeLabel(key);
    if (rel) return rel + ', ' + S.dayDateLabel(key);
    return S.fullDateLabel(key);
  }

  function monthGroup(key) {
    var d = S.parseKey(key);
    var label = S.MONTHS_GEN[d.getMonth()] + ' ' + d.getFullYear();
    return label.charAt(0).toUpperCase() + label.slice(1);
  }

  function monthCount(history, key) {
    var d = S.parseKey(key);
    var count = history.filter(function (h) {
      var hd = S.parseKey(h.date);
      return hd.getMonth() === d.getMonth() && hd.getFullYear() === d.getFullYear();
    }).length;
    return count + ' ' + S.plural(count, 'тренировка', 'тренировки', 'тренировок');
  }

  function formatTime(ts) {
    try {
      return new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit' }).format(new Date(ts));
    } catch (e) { return ''; }
  }

  /* ------------------------------------------------------------------ */
  /* Навигация и общий рендер                                            */
  /* ------------------------------------------------------------------ */

  function renderTabs() {
    document.querySelectorAll('.tab').forEach(function (tab) {
      var active = tab.getAttribute('data-tab') === App.ui.tab;
      tab.classList.toggle('is-active', active);
      if (active) tab.setAttribute('aria-current', 'page');
      else tab.removeAttribute('aria-current');
    });
  }

  App.renderAll = function () {
    App.applyTheme();
    App.renderWeek();
    App.renderPlan();
    App.renderLog();
    if (App.renderNutrition) App.renderNutrition();
    if (App.renderAnalyst) App.renderAnalyst();
    renderTabs();
    App.goTab(App.ui.tab, { scroll: false });
  };

  App.startWeekShift = function (delta) {
    var selected = S.parseKey(App.ui.selectedDate);
    App.ui.selectedDate = S.dateKey(S.addDays(selected, delta * 7));
    App.renderWeek();
    App.renderPlan();
    App.renderLog();
    App.scrollTop('smooth');
  };

  /* ------------------------------------------------------------------ */
  /* Действия                                                           */
  /* ------------------------------------------------------------------ */

  App.actions['tab'] = function (el) {
    App.goTab(el.getAttribute('data-tab'));
  };

  App.actions['go-week'] = function () { App.goTab('week'); };
  App.actions['go-plan'] = function () { App.goTab('plan'); };
  App.actions['go-log'] = function () { App.goTab('log'); };
  App.actions['go-nutrition'] = function () { App.goTab('nutrition'); };

  App.actions['week-prev'] = function () { App.startWeekShift(-1); };
  App.actions['week-next'] = function () { App.startWeekShift(1); };
  App.actions['week-today'] = function () {
    App.ui.selectedDate = S.todayKey();
    App.renderAll();
    App.scrollTop('smooth');
  };
  App.actions['select-date'] = function (el) {
    App.selectDate(el.getAttribute('data-date'));
  };
  App.actions['chart-week'] = function (el) {
    App.selectDate(el.getAttribute('data-date'));
    App.goTab('week');
  };
  App.actions['tip-dismiss'] = function () {
    App.state.settings.tipDismissed = true;
    App.persist(false);
    App.renderWeek();
  };

  App.actions['install-app'] = function () {
    if (App.installApp) App.installApp();
  };

  App.actions['dismiss-install'] = function () {
    App.ui.installTipDismissed = true;
    App.renderWeek();
  };

  App.actions['start-workout'] = function (el) {
    var date = el.getAttribute('data-date') || App.ui.selectedDate;
    var templateId = el.getAttribute('data-template');
    if (App.startWorkout) App.startWorkout({ date: date, templateId: templateId });
  };

  App.actions['workout-resume'] = function () {
    if (App.Workout && App.Workout.open) App.Workout.open();
  };

  App.actions['open-day-actions'] = function (el) {
    if (App.openDayActions) App.openDayActions(el.getAttribute('data-date') || App.ui.selectedDate);
  };

  App.actions['day-add-workout'] = function (el) {
    if (App.chooseTemplateForDate) App.chooseTemplateForDate(el.getAttribute('data-date') || App.ui.selectedDate, { start: true });
  };

  App.actions['open-schedule'] = function () {
    if (App.openScheduleEditor) App.openScheduleEditor();
  };

  App.actions['open-settings'] = function () {
    if (App.openSettings) App.openSettings();
  };

  App.actions['template-new'] = function () {
    if (App.openTemplateEditor) App.openTemplateEditor(null);
  };
  App.actions['template-edit'] = function (el) {
    if (App.openTemplateEditor) App.openTemplateEditor(el.getAttribute('data-id'));
  };
  App.actions['template-menu'] = function (el) {
    if (App.openTemplateMenu) App.openTemplateMenu(el.getAttribute('data-id'));
  };

  App.actions['log-more'] = function () {
    App.ui.logLimit += 12;
    App.renderLog();
  };

  App.actions['log-toggle'] = function (el) {
    var id = el.getAttribute('data-id');
    var idx = App.ui.expandedLogs.indexOf(id);
    if (idx > -1) App.ui.expandedLogs.splice(idx, 1);
    else App.ui.expandedLogs.push(id);
    App.renderLog();
  };

  App.actions['log-delete'] = function (el) {
    var id = el.getAttribute('data-id');
    var entry = App.state.history.filter(function (h) { return h.id === id; })[0];
    if (!entry) return;
    U.confirm({
      title: 'Удалить запись?',
      message: '«' + entry.name + '» от ' + S.dayDateLabel(entry.date),
      detail: 'Запись исчезнет из истории. План тренировок останется без изменений.',
      confirmText: 'Удалить',
      danger: true
    }).then(function (ok) {
      if (!ok) return;
      App.state.history = App.state.history.filter(function (h) { return h.id !== id; });
      App.persist();
      U.toast('Запись удалена', 'success', 'trash');
    });
  };

  App.actions['log-repeat'] = function (el) {
    if (App.repeatFromHistory) App.repeatFromHistory(el.getAttribute('data-id'));
  };

  App.actions['load-demo'] = function () {
    U.confirm({
      title: 'Загрузить пример?',
      message: 'Текущие шаблоны и график будут заменены демонстрационным планом.',
      detail: 'История тренировок сохранится.',
      confirmText: 'Загрузить'
    }).then(function (ok) {
      if (!ok) return;
      var seed = S.seedState();
      App.state.templates = seed.templates;
      App.state.schedule = seed.schedule;
      App.state.overrides = {};
      App.state.settings.seeded = true;
      App.state.settings.tipDismissed = false;
      App.persist();
      U.toast('Пример плана загружен', 'success', 'sparkles');
    });
  };

  /* ------------------------------------------------------------------ */
  /* Глобальные события                                                  */
  /* ------------------------------------------------------------------ */

  function bindWeekSwipe() {
    var screen = document.getElementById('screen-week');
    if (!screen) return;
    var start = null;

    screen.addEventListener('touchstart', function (ev) {
      if (ev.touches.length !== 1 || U.topSheet()) return;
      if (App.Workout && App.Workout.isOpen && App.Workout.isOpen()) return;
      var t = ev.touches[0];
      start = { x: t.clientX, y: t.clientY, swiped: false, dir: 0 };
    }, { passive: true });

    screen.addEventListener('touchmove', function (ev) {
      if (!start || ev.touches.length !== 1) return;
      var t = ev.touches[0];
      var dx = t.clientX - start.x;
      var dy = t.clientY - start.y;
      if (!start.swiped && Math.abs(dx) > 62 && Math.abs(dx) > Math.abs(dy) * 1.35) {
        start.swiped = true;
        start.dir = dx < 0 ? 1 : -1;
      }
    }, { passive: true });

    screen.addEventListener('touchend', function (ev) {
      if (start && start.swiped) {
        ev.preventDefault();
        App.startWeekShift(start.dir);
        U.vibrate(8);
      }
      start = null;
    }, { passive: false });

    screen.addEventListener('touchcancel', function () { start = null; }, { passive: true });
  }

  function tabFromUrl() {
    try {
      var tab = new URLSearchParams(window.location.search).get('tab');
      if (tab === 'week' || tab === 'plan' || tab === 'log' || tab === 'nutrition' || tab === 'analyst') return tab;
    } catch (e) { /* ignore */ }
    return 'week';
  }

  function hideSplash() {
    var splash = document.getElementById('appSplash');
    if (!splash) return;
    requestAnimationFrame(function () {
      setTimeout(function () {
        splash.classList.add('is-hidden');
        setTimeout(function () {
          if (splash.parentNode) splash.parentNode.removeChild(splash);
        }, 460);
      }, 220);
    });
  }

  function bindEvents() {
    document.addEventListener('click', function (ev) {
      var el = ev.target.closest('[data-action]');
      if (!el || el.disabled) return;
      var action = el.getAttribute('data-action');
      var handler = App.actions[action];
      if (handler) {
        ev.preventDefault();
        try { handler(el, ev); } catch (err) {
          console.error(err);
          U.toast('Что-то пошло не так. Попробуйте ещё раз.', 'error');
        }
      }
    });

    /* Битая картинка: без inline onerror (CSP). Событие error не всплывает — ловим на фазе захвата. */
    document.addEventListener('error', function (ev) {
      var t = ev.target;
      if (!t || t.tagName !== 'IMG' || !t.closest) return;
      var thumb = t.closest('.thumb');
      if (thumb) {
        if (t.parentNode) t.parentNode.removeChild(t);
        return;
      }
      var photo = t.closest('.photo-card__img');
      if (photo) photo.classList.add('is-empty');
    }, true);

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && !U.topSheet()) {
        if (App.Workout && App.Workout.isOpen && App.Workout.isOpen()) App.Workout.minimize();
        return;
      }
      var tag = (ev.target && ev.target.tagName) || '';
      var typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || ev.target.isContentEditable;
      if (!typing && App.ui.tab === 'week' && !U.topSheet() &&
        (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') &&
        !(App.Workout && App.Workout.isOpen && App.Workout.isOpen())) {
        ev.preventDefault();
        App.startWeekShift(ev.key === 'ArrowRight' ? 1 : -1);
      }
    });

    window.addEventListener('beforeinstallprompt', function (ev) {
      ev.preventDefault();
      App.deferredPrompt = ev;
      App.renderWeek();
    });

    window.addEventListener('appinstalled', function () {
      App.deferredPrompt = null;
      App.ui.installTipDismissed = true;
      App.renderWeek();
      U.toast('Приложение установлено', 'success', 'smartphone');
    });

    bindWeekSwipe();
  }

  /* ------------------------------------------------------------------ */
  /* Старт                                                               */
  /* ------------------------------------------------------------------ */

  App.init = function () {
    App.state = S.load();
    App.ui.selectedDate = S.todayKey();
    App.ui.tab = tabFromUrl();
    App.applyTheme();
    bindEvents();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(prefers-color-scheme: dark)');
        var onChange = function () {
          if (App.state && App.state.settings.theme === 'auto') App.applyTheme();
        };
        if (mq.addEventListener) mq.addEventListener('change', onChange);
        else if (mq.addListener) mq.addListener(onChange);
      } catch (e) { /* ignore */ }
    }
    if (App.updateBrand) App.updateBrand();
    App.renderAll();
    S.save(App.state);
    hideSplash();
    if (App.Onboarding) App.Onboarding.maybeStart();

    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(function () { /* offline без SW */ });
      });
    }
  };

  window.addEventListener('DOMContentLoaded', App.init);
})();
