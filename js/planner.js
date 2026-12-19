/* Планирование: день, переносы, график недели */
(function () {
  'use strict';

  var App = window.App;
  var S = window.Store;
  var U = window.UI;
  var esc = U.esc;

  App.actions = App.actions || {};

  function planTitle(plan) {
    if (plan.template) return plan.template.name;
    if (plan.completed) return 'Тренировка выполнена';
    return 'День отдыха';
  }

  App.openDayActions = function (dateKey) {
    var date = dateKey || App.ui.selectedDate;
    var plan = S.getDayPlan(App.state, date);
    var actions = [];

    if (plan.template) {
      actions.push({
        icon: 'play',
        label: plan.completed ? 'Выполнить ещё раз' : 'Начать тренировку',
        hint: App.templateSummary(plan.template),
        onClick: function () {
          App.startWorkout({ date: date, templateId: plan.template.id });
        },
        disabled: !plan.template.exercises.length
      });
    }
    if (plan.completed && !plan.template) {
      actions.push({
        icon: 'plus',
        label: 'Добавить тренировку',
        hint: 'Разово на этот день',
        onClick: function () { App.chooseTemplateForDate(date, { start: true }); }
      });
    }

    actions.push({
      icon: 'calendar-plus',
      label: plan.template ? 'Заменить тренировку' : 'Выбрать тренировку',
      hint: 'Только на ' + S.dayDateLabel(date),
      onClick: function () { App.chooseTemplateForDate(date, { start: false }); }
    });

    if (plan.template) {
      actions.push({
        icon: 'move',
        label: 'Перенести на другой день',
        hint: 'Освободить этот день',
        onClick: function () { App.openMoveSheet(date, 'move'); }
      });
      actions.push({
        icon: 'copy',
        label: 'Скопировать на другой день',
        hint: 'Здесь тренировка останется',
        onClick: function () { App.openMoveSheet(date, 'copy'); }
      });
      actions.push({
        icon: 'moon',
        label: 'Поставить отдых',
        hint: 'Убрать тренировку только из этого дня',
        onClick: function () { setRest(date); }
      });
    }

    if (plan.isOverride) {
      actions.push({
        icon: 'refresh',
        label: 'Вернуть по графику',
        hint: 'Убрать разовое изменение',
        onClick: function () { resetDay(date); }
      });
    }

    actions.push({
      icon: 'calendar',
      label: 'Настроить график навсегда',
      hint: 'Общий план по дням недели',
      onClick: function () { App.openScheduleEditor(plan.wd); }
    });

    if (plan.template) {
      actions.push({
        icon: 'pencil',
        label: 'Редактировать план',
        hint: 'Упражнения, подходы, повторения',
        onClick: function () { App.openTemplateEditor(plan.template.id); }
      });
    }

    if (plan.completed) {
      actions.push({
        icon: 'notebook',
        label: 'Открыть дневник',
        hint: 'История и результаты',
        onClick: function () { App.goTab('log'); }
      });
    }

    U.actionSheet({
      kicker: S.relativeLabel(date) || S.DAYS_FULL[plan.wd],
      title: S.fullDateLabel(date),
      subtitle: planTitle(plan) + (plan.isOverride ? ' · разовое изменение' : ''),
      actions: actions
    });
  };

  function setRest(date) {
    App.state.overrides[date] = { templateId: null };
    App.persist();
    U.toast('На этот день поставлен отдых', 'success', 'moon');
  }

  function resetDay(date) {
    delete App.state.overrides[date];
    App.persist();
    U.toast('День возвращён к недельному графику', 'success', 'refresh');
  }

  App.chooseTemplateForDate = function (date, opts) {
    opts = opts || {};
    var plan = S.getDayPlan(App.state, date);
    var templates = App.state.templates;
    var html;

    if (!templates.length) {
      html = '<div class="empty-state empty-state--sheet">' +
        '<div class="empty-state__art">' + U.icon('dumbbell', 28) + '</div>' +
        '<h3>Нет тренировок</h3>' +
        '<p>Сначала создайте шаблон тренировки, затем поставьте его в график.</p>' +
        '<button type="button" class="btn btn--primary" data-pick-new>' + U.icon('plus', 17) + ' Создать тренировку</button>' +
        '</div>';
    } else {
      html = '<div class="pick-list">' + templates.map(function (t) {
        return '<button type="button" class="pick-row" data-pick="' + t.id + '" style="--tone:' + App.templateColor(t) + '">' +
          '<span class="pick-row__dot"></span>' +
          '<span class="pick-row__main"><strong>' + esc(t.name) + '</strong><small>' + esc(App.templateSummary(t)) + '</small></span>' +
          '<span class="pick-row__thumbs">' + App.templateThumbs(t, 3) + '</span>' +
          '<span class="pick-row__chev">' + U.icon('chevron-right', 17) + '</span>' +
          '</button>';
      }).join('') + '</div>' +
        '<div class="pick-foot"><button type="button" class="btn btn--ghost btn--wide" data-pick-new>' + U.icon('plus', 16) + ' Новая тренировка</button></div>';
    }

    var layer = U.openSheet({
      className: 'sheet--picker',
      kicker: S.relativeLabel(date) || 'План на день',
      title: opts.start ? 'Что выполняем?' : 'Выберите тренировку',
      subtitle: S.fullDateLabel(date) + ' · ' + (plan.template ? 'сейчас: ' + plan.template.name : 'сейчас: отдых'),
      content: html
    });

    layer.addEventListener('click', function (ev) {
      var pick = ev.target.closest('[data-pick]');
      if (pick) {
        var id = pick.getAttribute('data-pick');
        var template = S.getTemplate(App.state, id);
        if (!template) return;
        var wd = S.weekdayIndex(S.parseKey(date));
        var isExtra = !!opts.start && (!!plan.template || plan.completed);
        if (!isExtra) {
          if (App.state.schedule[wd] === template.id) delete App.state.overrides[date];
          else App.state.overrides[date] = { templateId: template.id };
          App.persist();
        }
        U.closeSheet(layer, { force: true });
        if (opts.start) {
          setTimeout(function () {
            App.startWorkout({ date: date, templateId: template.id });
          }, 160);
        } else {
          U.toast(isExtra ? 'Тренировка выбрана' : 'Тренировка поставлена на ' + S.dayDateLabel(date), 'success', 'calendar');
        }
        return;
      }
      var newBtn = ev.target.closest('[data-pick-new]');
      if (newBtn) {
        U.closeSheet(layer, { force: true });
        setTimeout(function () { App.openTemplateEditor(null); }, 150);
      }
    });

    var foot = U.topSheet();
    if (foot && plan.template && plan.isOverride) {
      // не добавляем лишних кнопок — сброс доступен через меню дня
    }
  };

  App.openMoveSheet = function (date, mode) {
    var plan = S.getDayPlan(App.state, date);
    if (!plan.template) return;
    var tomorrow = S.dateKey(S.addDays(new Date(), 1));
    var quick = [];
    for (var i = 1; i <= 7; i++) {
      var d = S.addDays(S.parseKey(S.todayKey()), i);
      var k = S.dateKey(d);
      if (k === date) continue;
      var p = S.getDayPlan(App.state, k);
      quick.push({
        key: k,
        label: S.relativeLabel(k) || S.DAYS_SHORT[S.weekdayIndex(d)],
        date: d.getDate() + ' ' + S.MONTHS_SHORT[d.getMonth()],
        busy: !!p.template,
        busyName: p.template ? p.template.name : ''
      });
    }
    var quickHtml = quick.map(function (q) {
      return '<button type="button" class="move-day" data-move-quick="' + q.key + '">' +
        '<span class="move-day__label">' + esc(q.label) + '</span>' +
        '<span class="move-day__date">' + esc(q.date) + '</span>' +
        (q.busy ? '<span class="move-day__busy" title="' + esc(q.busyName) + '">занято</span>' : '<span class="move-day__busy is-free">свободно</span>') +
        '</button>';
    }).join('');

    var layer = U.openSheet({
      kicker: mode === 'move' ? 'Перенос' : 'Копирование',
      title: mode === 'move' ? 'Куда перенести?' : 'Куда скопировать?',
      subtitle: plan.template.name,
      content:
        '<div class="field"><label for="move-date">Дата</label>' +
        '<input class="input" type="date" id="move-date" value="' + tomorrow + '" min="' + S.todayKey() + '"></div>' +
        '<div class="field-label">Ближайшие дни</div>' +
        '<div class="move-grid">' + quickHtml + '</div>' +
        '<p class="field-hint">' + (mode === 'move'
          ? 'В исходном дне будет отдых. Остальные недели не изменятся.'
          : 'Исходная тренировка останется на месте.') + '</p>',
      footer: '<div class="btn-row"><button type="button" class="btn btn--ghost" data-move-cancel>Отмена</button>' +
        '<button type="button" class="btn btn--primary" data-move-submit>' + (mode === 'move' ? 'Перенести' : 'Скопировать') + '</button></div>',
      className: 'sheet--move'
    });

    var dateInput = layer.querySelector('#move-date');
    function chooseQuick(key) {
      dateInput.value = key;
      layer.querySelectorAll('[data-move-quick]').forEach(function (b) {
        b.classList.toggle('is-active', b.getAttribute('data-move-quick') === key);
      });
    }

    layer.addEventListener('click', function (ev) {
      var q = ev.target.closest('[data-move-quick]');
      if (q) { chooseQuick(q.getAttribute('data-move-quick')); return; }
      if (ev.target.closest('[data-move-cancel]')) { U.closeSheet(layer, { force: true }); return; }
      if (ev.target.closest('[data-move-submit]')) {
        var target = dateInput.value;
        if (!target) { U.toast('Выберите дату', 'error'); return; }
        if (target === date) { U.toast('Выберите другую дату', 'error'); return; }
        var dest = S.getDayPlan(App.state, target);
        var apply = function () {
          var templateId = plan.template.id;
          if (mode === 'move') {
            App.state.overrides[date] = { templateId: null };
          }
          App.state.overrides[target] = { templateId: templateId };
          App.ui.selectedDate = target;
          App.persist();
          U.closeSheet(layer, { force: true });
          U.toast((mode === 'move' ? 'Перенесено на ' : 'Скопировано на ') + S.dayDateLabel(target), 'success', mode === 'move' ? 'move' : 'copy');
        };
        if (dest.template || dest.sessions.length) {
          U.confirm({
            title: 'В этот день уже есть план',
            message: S.fullDateLabel(target) + (dest.template ? ' · ' + dest.template.name : dest.sessions.length ? ' · есть выполненная тренировка' : ''),
            detail: 'Новая тренировка заменит план на этот день. История тренировок не пострадает.',
            confirmText: mode === 'move' ? 'Перенести' : 'Скопировать'
          }).then(function (ok) { if (ok) apply(); });
        } else {
          apply();
        }
      }
    });

    if (quick[0]) chooseQuick(dateInput.value);
  };

  App.openScheduleEditor = function (focusWd) {
    var templates = App.state.templates;
    var draft = App.state.schedule.slice();
    var initial = JSON.stringify(draft);
    var saved = false;

    var rows = S.DAYS_FULL.map(function (name, i) {
      var options = '<option value="">Отдых</option>' + templates.map(function (t) {
        return '<option value="' + esc(t.id) + '"' + (draft[i] === t.id ? ' selected' : '') + '>' + esc(t.name) + '</option>';
      }).join('');
      return '<div class="schedule-edit-row' + (focusWd === i ? ' is-focused' : '') + '">' +
        '<span class="schedule-edit-day"><b>' + S.DAYS_SHORT[i] + '</b><span>' + esc(name) + '</span></span>' +
        '<select class="select" data-schedule-day="' + i + '" aria-label="' + esc(name) + '">' + options + '</select>' +
        '</div>';
    }).join('');

    var content = templates.length
      ? '<div class="schedule-edit">' + rows + '</div>' +
        '<p class="field-hint">Этот график повторяется каждую неделю. Разовые замены, сделанные на главной, останутся в силе.</p>'
      : '<div class="empty-state empty-state--sheet"><div class="empty-state__art">' + U.icon('calendar', 28) + '</div>' +
        '<h3>Сначала нужен план</h3><p>Создайте тренировку, а затем поставьте её на нужные дни недели.</p>' +
        '<button type="button" class="btn btn--primary" data-sch-new>' + U.icon('plus', 17) + ' Создать тренировку</button></div>';

    var layer = U.openSheet({
      full: true,
      className: 'sheet--schedule',
      kicker: 'Повторяется каждую неделю',
      title: 'График тренировок',
      subtitle: templates.length ? 'Выберите тренировку для каждого дня' : '',
      content: content,
      footer: templates.length
        ? '<button type="button" class="btn btn--primary btn--wide" data-sch-save>' + U.icon('save', 17) + ' Сохранить график</button>'
        : '',
      onBeforeClose: function () {
        if (saved || JSON.stringify(draft) === initial) return true;
        return U.confirm({
          title: 'Закрыть без сохранения?',
          message: 'Изменения в графике не будут сохранены.',
          confirmText: 'Закрыть',
          cancelText: 'Продолжить'
        }).then(function (ok) { if (ok) saved = true; return ok; });
      }
    });

    layer.addEventListener('change', function (ev) {
      var sel = ev.target.closest('[data-schedule-day]');
      if (!sel) return;
      draft[Number(sel.getAttribute('data-schedule-day'))] = sel.value || null;
    });
    layer.addEventListener('click', function (ev) {
      if (ev.target.closest('[data-sch-save]')) {
        App.state.schedule = draft.slice();
        saved = true;
        App.persist();
        U.closeSheet(layer, { force: true });
        U.toast('График обновлён', 'success', 'calendar');
        return;
      }
      if (ev.target.closest('[data-sch-new]')) {
        U.closeSheet(layer, { force: true });
        setTimeout(function () { App.openTemplateEditor(null); }, 150);
      }
    });
  };
})();
