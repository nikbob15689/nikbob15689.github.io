/* Проходки: разовые попытки в жиме, приседе и становой тяге */
(function () {
  'use strict';

  var App = window.App;
  var S = window.Store;
  var U = window.UI;
  var esc = U.esc;

  App.ui.maxLiftFilter = App.ui.maxLiftFilter || 'all';

  function round1(n) { return Math.round((Number(n) || 0) * 10) / 10; }

  function fmt(n) {
    var v = round1(n);
    if (!v) return '—';
    return Math.abs(v - Math.round(v)) < 0.05 ? String(Math.round(v)) : v.toFixed(1).replace('.', ',');
  }

  function e1rm(weight, reps) {
    var w = Number(weight) || 0;
    var r = Number(reps) || 0;
    if (!(w > 0) || !(r > 0)) return 0;
    return round1(w * (1 + r / 30));
  }

  function liftById(id) {
    return S.LIFTS.filter(function (l) { return l.id === id; })[0] || S.LIFTS[0];
  }

  function allAttempts() {
    return (App.state.maxAttempts || []).slice();
  }

  function compareChronological(a, b) {
    if (a.date !== b.date) return String(a.date).localeCompare(String(b.date));
    var ta = Number(a.createdAt) || 0;
    var tb = Number(b.createdAt) || 0;
    if (ta !== tb) return ta - tb;
    return String(a.id).localeCompare(String(b.id));
  }

  function prMap() {
    var best = {};
    var flags = {};
    allAttempts().slice().sort(compareChronological).forEach(function (a) {
      var prev = best[a.lift] || 0;
      if (a.e1rm > prev + 0.01) {
        flags[a.id] = prev > 0 ? 'pr' : 'first';
        best[a.lift] = a.e1rm;
      }
    });
    return flags;
  }

  function bestAttempt(liftId) {
    var list = allAttempts().filter(function (a) { return a.lift === liftId; });
    if (!list.length) return null;
    return list.slice().sort(function (a, b) {
      if (b.e1rm !== a.e1rm) return b.e1rm - a.e1rm;
      return b.date.localeCompare(a.date);
    })[0];
  }

  function trainingBest(name) {
    var key = S.normalize(name);
    var best = null;
    (App.state.history || []).forEach(function (h) {
      (h.exercises || []).forEach(function (ex) {
        if (S.normalize(ex.name) !== key) return;
        var weight = S.weightValue(ex.weight);
        if (!(weight > 0)) return;
        (ex.setReps || []).forEach(function (reps) {
          var value = e1rm(weight, reps);
          if (value > 0 && (!best || value > best.metric)) {
            best = { metric: value, weight: weight, reps: Number(reps) || 0, date: h.date };
          }
        });
      });
    });
    return best;
  }

  function liftCard(lift) {
    var best = bestAttempt(lift.id);
    var train = trainingBest(lift.exercise);
    var list = allAttempts().filter(function (a) { return a.lift === lift.id; })
      .sort(function (a, b) { return compareChronological(b, a); });
    var last = list[0] || null;
    var diff = best && train ? round1(best.e1rm - train.metric) : 0;
    var compare = '';
    if (best && train) {
      compare = diff > 0
        ? 'Проходка выше тренировочного максимума на ' + fmt(diff) + ' кг'
        : diff < 0
          ? 'Тренировочный максимум выше на ' + fmt(Math.abs(diff)) + ' кг'
          : 'Проходка и тренировки дают одинаковый максимум';
    } else if (best) {
      compare = 'Добавьте рабочие подходы в дневник, чтобы сравнить с тренировками';
    } else if (train) {
      compare = 'В тренировках уже есть расчётный максимум ' + fmt(train.metric) + ' кг';
    } else {
      compare = 'Пока нет данных — добавьте первую попытку';
    }
    var lastLine = last
      ? 'Последняя: ' + fmt(last.weight) + ' × ' + last.reps + ' · ' + S.dayDateLabel(last.date)
      : 'Попыток пока нет';
    return '<article class="max-card">' +
      '<div class="max-card__top">' +
      '<span class="max-card__icon">' + U.icon(lift.id === 'bench' ? 'dumbbell' : lift.id === 'squat' ? 'layers' : 'activity', 18) + '</span>' +
      '<span class="max-card__title"><strong>' + esc(lift.name) + '</strong><small>' + esc(lastLine) + '</small></span>' +
      '<span class="max-card__value"><b>' + fmt(best ? best.e1rm : 0) + '</b><small>кг e1RM</small></span>' +
      '</div>' +
      '<div class="max-card__meta">' +
      '<span>' + U.icon('trophy', 13) + (best ? fmt(best.weight) + ' × ' + best.reps + ' · ' + S.dayDateLabel(best.date) : 'нет попыток') + '</span>' +
      '<span>' + U.icon('chart', 13) + 'В тренировках: ' + (train ? fmt(train.metric) + ' кг' : '—') + '</span>' +
      '</div>' +
      '<p class="max-card__compare">' + esc(compare) + '</p>' +
      '<button type="button" class="btn btn--tiny btn--soft" data-action="max-add" data-lift="' + lift.id + '">' + U.icon('plus', 14) + ' Добавить попытку</button>' +
      '</article>';
  }

  App.maxAttemptsHtml = function () {
    var filter = App.ui.maxLiftFilter || 'all';
    var flags = prMap();
    var attempts = allAttempts().slice().sort(function (a, b) {
      return compareChronological(b, a);
    });
    var shown = filter === 'all' ? attempts : attempts.filter(function (a) { return a.lift === filter; });

    var filterHtml = '<div class="chip-row max-filters">' +
      '<button type="button" class="chip' + (filter === 'all' ? ' is-active' : '') + '" data-action="max-filter" data-lift="all">Все</button>' +
      S.LIFTS.map(function (l) {
        return '<button type="button" class="chip' + (filter === l.id ? ' is-active' : '') + '" data-action="max-filter" data-lift="' + l.id + '">' + esc(l.short) + '</button>';
      }).join('') +
      '</div>';

    var history = shown.length
      ? '<div class="max-history">' + shown.slice(0, 40).map(function (a) {
        var lift = liftById(a.lift);
        var flag = flags[a.id];
        return '<article class="max-row">' +
          '<span class="max-row__date"><b>' + S.parseKey(a.date).getDate() + '</b><small>' + esc(S.MONTHS_SHORT[S.parseKey(a.date).getMonth()]) + '</small></span>' +
          '<span class="max-row__text"><strong>' + esc(lift.short) + ' · ' + fmt(a.weight) + ' кг × ' + a.reps + '</strong>' +
          '<small>' + fmt(a.e1rm) + ' кг e1RM' + (flag === 'pr' ? ' · новый рекорд' : flag === 'first' ? ' · первый результат' : '') + (a.note ? ' · ' + esc(a.note) : '') + '</small></span>' +
          (flag === 'pr' || flag === 'first' ? '<span class="pill pill--accent">' + U.icon('trophy', 12) + (flag === 'pr' ? ' PR' : ' старт') + '</span>' : '') +
          '<button type="button" class="icon-btn icon-btn--sm" data-action="max-menu" data-id="' + a.id + '" aria-label="Действия с попыткой">' + U.icon('more', 17) + '</button>' +
          '</article>';
      }).join('') + '</div>'
      : '<div class="empty-state empty-state--small"><div class="empty-state__art">' + U.icon('trophy', 24) + '</div>' +
        '<h3>Пока нет проходок</h3><p>Запишите попытку в жиме, приседе или становой — приложение посчитает e1RM по формуле Эпли и отметит рекорд.</p></div>';

    return '<div class="max-hero">' +
      '<span class="max-hero__art">' + U.icon('trophy', 28) + '</span>' +
      '<div><span class="eyebrow">Силовой тест</span><h3>Проходки</h3>' +
      '<p>Разовые тяжёлые попытки в трёх базовых движениях. e1RM считается по формуле Эпли: вес × (1 + повторы / 30).</p></div>' +
      '<button type="button" class="btn btn--primary btn--small" data-action="max-add">' + U.icon('plus', 16) + ' Записать</button>' +
      '</div>' +
      '<div class="max-grid">' + S.LIFTS.map(liftCard).join('') + '</div>' +
      '<div class="max-note">' + U.icon('alert', 14) + '<span>Проходка — не тренировка на каждый день. Разминайтесь, ставьте страховку и не идите на максимум при боли или плохом самочувствии.</span></div>' +
      '<div class="section-label"><span>История попыток</span><span>' + attempts.length + '</span></div>' +
      filterHtml +
      history;
  };

  App.actions['max-filter'] = function (el) {
    var lift = el.getAttribute('data-lift') || 'all';
    App.ui.maxLiftFilter = lift === 'all' || S.LIFTS.some(function (l) { return l.id === lift; }) ? lift : 'all';
    App.renderLog();
  };

  App.actions['max-add'] = function (el) {
    openMaxAttempt(el && el.getAttribute('data-lift') || App.ui.maxLiftFilter, null);
  };

  App.actions['max-menu'] = function (el) {
    var id = el.getAttribute('data-id');
    var attempt = allAttempts().filter(function (a) { return a.id === id; })[0];
    if (!attempt) return;
    var lift = liftById(attempt.lift);
    U.actionSheet({
      kicker: 'Проходка',
      title: lift.short + ' · ' + fmt(attempt.weight) + ' × ' + attempt.reps,
      subtitle: fmt(attempt.e1rm) + ' кг e1RM · ' + S.dayDateLabel(attempt.date),
      actions: [
        {
          icon: 'pencil',
          label: 'Изменить',
          onClick: function () { openMaxAttempt(attempt.lift, attempt); }
        },
        {
          icon: 'trash',
          label: 'Удалить попытку',
          danger: true,
          onClick: function () {
            U.confirm({
              title: 'Удалить попытку?',
              message: lift.short + ' · ' + fmt(attempt.weight) + ' × ' + attempt.reps,
              detail: 'Рекорды по этой попытке будут пересчитаны.',
              confirmText: 'Удалить',
              danger: true
            }).then(function (ok) {
              if (!ok) return;
              App.state.maxAttempts = allAttempts().filter(function (a) { return a.id !== id; });
              App.persist();
              App.renderLog();
              U.toast('Попытка удалена', 'success', 'trash');
            });
          }
        }
      ]
    });
  };

  function openMaxAttempt(liftId, existing) {
    var isNew = !existing;
    var draft = existing ? S.clone(existing) : {
      id: S.uid('lift'),
      date: S.todayKey(),
      lift: liftId && liftId !== 'all' ? liftId : 'bench',
      weight: '',
      reps: 1,
      note: ''
    };
    var saved = false;
    var layer = U.openSheet({
      kicker: isNew ? 'Новая проходка' : 'Изменить проходку',
      title: isNew ? 'Записать попытку' : 'Проходка',
      subtitle: 'e1RM считается автоматически по формуле Эпли',
      content: maxForm(draft),
      footer: '<button type="button" class="btn btn--primary btn--wide" data-max="save">' + U.icon('save', 17) + ' Сохранить попытку</button>',
      onBeforeClose: function () {
        if (saved) return true;
        return U.confirm({
          title: 'Закрыть без сохранения?',
          message: 'Попытка не будет записана.',
          confirmText: 'Закрыть',
          cancelText: 'Продолжить'
        }).then(function (ok) { if (ok) saved = true; return ok; });
      }
    });

    function updatePreview() {
      var box = layer.querySelector('#max-preview');
      if (!box) return;
      var value = e1rm(draft.weight, draft.reps);
      var best = bestAttempt(draft.lift);
      var other = allAttempts().filter(function (a) { return a.lift === draft.lift && (!existing || a.id !== existing.id); });
      var prev = other.reduce(function (m, a) { return Math.max(m, a.e1rm); }, 0);
      var bad = !(Number(draft.weight) > 0);
      box.innerHTML =
        '<div class="max-preview__value"><b>' + (bad ? '—' : fmt(value)) + '</b><span>кг e1RM</span></div>' +
        '<div class="max-preview__text">' +
        (bad
          ? '<strong>Введите вес снаряда</strong><span>Повторы от 1 до 30</span>'
          : prev > 0 && value > prev + 0.01
            ? '<strong class="is-success">Новый рекорд +' + fmt(value - prev) + ' кг</strong><span>Предыдущий максимум ' + fmt(prev) + ' кг</span>'
            : prev > 0
              ? '<strong>До рекорда ' + fmt(Math.max(0, prev - value)) + ' кг</strong><span>Лучший результат ' + fmt(prev) + ' кг</span>'
              : '<strong>Первый результат по движению</strong><span>Он станет ориентиром</span>') +
        '</div>';
    }

    function updateSetsPreview() {
      var reps = layer.querySelector('#max-reps');
      if (reps) draft.reps = Math.max(1, Math.min(30, Math.round(Number(reps.value) || 1)));
    }

    layer.addEventListener('input', function (ev) {
      var t = ev.target;
      if (t.id === 'max-weight') draft.weight = t.value;
      else if (t.id === 'max-reps') { draft.reps = t.value.replace(/\D/g, '').slice(0, 2); t.value = draft.reps; }
      else if (t.id === 'max-date') draft.date = t.value;
      else if (t.id === 'max-note') draft.note = t.value;
      updatePreview();
    });

    layer.addEventListener('click', function (ev) {
      var chip = ev.target.closest('[data-max-lift]');
      if (chip) {
        draft.lift = chip.getAttribute('data-max-lift');
        layer.querySelectorAll('[data-max-lift]').forEach(function (b) {
          b.classList.toggle('is-active', b.getAttribute('data-max-lift') === draft.lift);
        });
        updatePreview();
        return;
      }
      if (ev.target.closest('[data-max="save"]')) {
        var weight = Number(String(draft.weight).replace(',', '.').replace(/[^\d.]/g, ''));
        var reps = Math.max(1, Math.min(30, Math.round(Number(draft.reps) || 1)));
        if (!(weight > 0)) {
          U.toast('Укажите вес снаряда', 'error');
          var input = layer.querySelector('#max-weight');
          if (input) input.focus();
          return;
        }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(String(draft.date || ''))) draft.date = S.todayKey();
        var prev = allAttempts().filter(function (a) { return a.lift === draft.lift && (!existing || a.id !== existing.id); })
          .reduce(function (m, a) { return Math.max(m, a.e1rm); }, 0);
        var item = {
          id: draft.id || S.uid('lift'),
          date: draft.date,
          lift: draft.lift,
          weight: weight,
          reps: reps,
          e1rm: e1rm(weight, reps),
          note: String(draft.note || '').trim(),
          createdAt: existing && existing.createdAt ? existing.createdAt : Date.now()
        };
        var list = allAttempts().filter(function (a) { return a.id !== item.id; });
        list.push(item);
        App.state.maxAttempts = S.normalizeMaxAttempts(list);
        App.persist();
        App.renderLog();
        saved = true;
        U.closeSheet(layer, { force: true });
        U.toast(prev > 0 && item.e1rm > prev + 0.01 ? 'Новый рекорд: ' + fmt(item.e1rm) + ' кг' : 'Попытка сохранена', 'success', 'trophy');
      }
    });

    updatePreview();
  }

  function maxForm(draft) {
    var liftChips = S.LIFTS.map(function (l) {
      return '<button type="button" class="chip' + (draft.lift === l.id ? ' is-active' : '') + '" data-max-lift="' + l.id + '">' + esc(l.short) + '</button>';
    }).join('');
    return '<div class="max-form">' +
      '<div class="field"><span class="field-label">Движение</span><div class="chip-row">' + liftChips + '</div></div>' +
      '<div class="max-input-row">' +
      '<div class="field"><label for="max-weight">Вес, кг</label><input class="input input--lg" id="max-weight" inputmode="decimal" maxlength="7" placeholder="Например, 100" value="' + esc(draft.weight) + '"></div>' +
      '<div class="field"><label for="max-reps">Повторы</label><input class="input input--lg" id="max-reps" inputmode="numeric" maxlength="2" placeholder="1" value="' + esc(draft.reps) + '"></div>' +
      '</div>' +
      '<div class="field"><label for="max-date">Дата</label><input class="input" type="date" id="max-date" value="' + esc(draft.date) + '"></div>' +
      '<div class="field"><label for="max-note">Заметка <span class="label-optional">необязательно</span></label><input class="input" id="max-note" maxlength="120" placeholder="Например: с страховкой, после разминки" value="' + esc(draft.note) + '"></div>' +
      '<div class="max-preview" id="max-preview"></div>' +
      '<div class="max-form__note">' + U.icon('info', 14) + '<span>Формула Эпли хорошо оценивает 1ПМ при 1–10 повторениях. При большем числе повторов оценка менее точна.</span></div>' +
      '</div>';
  }
})();
