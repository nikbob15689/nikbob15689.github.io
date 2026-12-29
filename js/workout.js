/* Экран тренировки, таймер и сохранение результата */
(function () {
  'use strict';

  var App = window.App;
  var S = window.Store;
  var U = window.UI;
  var esc = U.esc;

  var overlay = null;
  var ticker = null;
  var weightTimer = null;
  var restNotified = 0;
  var wakeLock = null;

  function requestWakeLock() {
    try {
      if (!('wakeLock' in navigator) || !navigator.wakeLock || wakeLock || document.visibilityState !== 'visible') return;
      navigator.wakeLock.request('screen').then(function (lock) {
        wakeLock = lock;
        lock.addEventListener('release', function () { wakeLock = null; });
      }).catch(function () { /* ignore */ });
    } catch (e) { /* ignore */ }
  }

  function releaseWakeLock() {
    try {
      if (wakeLock && wakeLock.release) wakeLock.release();
    } catch (e) { /* ignore */ }
    wakeLock = null;
  }

  document.addEventListener('visibilitychange', function () {
    if (overlay && document.visibilityState === 'visible') requestWakeLock();
  });

  var Workout = {
    isOpen: function () { return !!overlay; },
    open: openOverlay,
    minimize: minimize
  };
  App.Workout = Workout;

  function activeDoneSets(active) {
    return active.exercises.reduce(function (s, e) {
      return s + (e.done ? e.done.filter(Boolean).length : 0);
    }, 0);
  }

  function totalSets(active) {
    return active.exercises.reduce(function (s, e) { return s + (Number(e.sets) || 0); }, 0);
  }

  App.startWorkout = function (opts) {
    opts = opts || {};
    var date = opts.date || App.ui.selectedDate || S.todayKey();
    var template = opts.template || null;
    if (!template && opts.templateId) template = S.getTemplate(App.state, opts.templateId);
    if (!template) {
      var plan = S.getDayPlan(App.state, date);
      template = plan.template;
    }
    if (!template) {
      U.toast('Сначала выберите тренировку', 'error');
      return;
    }
    if (!template.exercises.length) {
      U.toast('В тренировке пока нет упражнений', 'error');
      return;
    }

    var begin = function () {
      var active = {
        id: S.uid('active'),
        date: date,
        templateId: template.id || null,
        name: template.name,
        color: template.color,
        startedAt: Date.now(),
        restEnd: null,
        restStartedAt: null,
        restDuration: null,
        exercises: template.exercises.map(function (ex) {
          var count = Math.max(1, Number(ex.sets) || 1);
          var baseWeight = ex.weight == null ? '' : String(ex.weight);
          var sourceWeights = Array.isArray(ex.setWeights) ? ex.setWeights : [];
          var setWeights = [];
          for (var s = 0; s < count; s++) {
            var rawWeight = s < sourceWeights.length && sourceWeights[s] != null ? sourceWeights[s] : baseWeight;
            setWeights.push(S.sanitizeWeightInput(rawWeight));
          }
          return {
            id: S.uid('aex'),
            name: ex.name,
            image: ex.image || '',
            sets: count,
            reps: String(ex.reps || '10'),
            weight: baseWeight,
            setWeights: setWeights,
            note: ex.note || '',
            superset: ex.superset || '',
            done: new Array(count).fill(false),
            repsDone: new Array(count).fill('')
          };
        })
      };
      S.normalizeSupersets(active.exercises);
      App.state.active = active;
      App.ui.selectedDate = date;
      App.saveQuiet();
      App.renderWeek();
      App.renderPlan();
      App.renderLog();
      openOverlay();
      U.vibrate(16);
    };

    if (App.state.active) {
      U.actionSheet({
        kicker: 'Незавершённая тренировка',
        title: 'Есть активная тренировка',
        subtitle: App.state.active.name + ' · ' + activeDoneSets(App.state.active) + ' подх. отмечено',
        actions: [
          {
            icon: 'play',
            label: 'Продолжить текущую',
            hint: 'Вернуться к сохранённому прогрессу',
            onClick: openOverlay
          },
          {
            icon: 'plus',
            label: 'Начать новую',
            hint: 'Прогресс текущей тренировки будет потерян',
            danger: true,
            onClick: function () {
              App.state.active = null;
              begin();
            }
          }
        ]
      });
      return;
    }

    begin();
  };

  function openOverlay() {
    var active = App.state.active;
    if (!active) return;
    if (overlay) { renderOverlay(); return; }

    document.documentElement.classList.add('is-workout-open');
    overlay = document.createElement('div');
    overlay.className = 'workout-layer';
    overlay.innerHTML =
      '<div class="workout-shell">' +
      '<header class="workout-head">' +
      '<div class="workout-head__row">' +
      '<button type="button" class="icon-btn workout-close" data-wk="minimize" aria-label="Свернуть тренировку">' + U.icon('chevron-down', 22) + '</button>' +
      '<div class="workout-head__title"><span class="eyebrow">Тренировка</span><strong id="wk-title">' + esc(active.name) + '</strong></div>' +
      '<button type="button" class="icon-btn workout-menu" data-wk="menu" aria-label="Меню тренировки">' + U.icon('more', 20) + '</button>' +
      '</div>' +
      '<div class="workout-meta">' +
      '<span class="wk-timer">' + U.icon('clock', 14) + '<b data-wk-elapsed>00:00</b></span>' +
      '<span>' + esc(S.fullDateLabel(active.date)) + '</span>' +
      '<span data-wk-progress-label>0 из 0</span>' +
      '</div>' +
      '<div class="workout-progress"><span data-wk-progress></span></div>' +
      '</header>' +
      '<main class="workout-body" id="workoutBody"></main>' +
      '<footer class="workout-foot">' +
      '<div class="rest-bar" id="restBar" hidden></div>' +
      '<button type="button" class="btn btn--primary btn--wide wk-finish" data-wk="finish">' + U.icon('check-circle', 18) + ' Завершить тренировку</button>' +
      '<p class="workout-foot__hint" data-wk-foot-hint>Отметьте выполненные подходы</p>' +
      '</footer>' +
      '</div>';

    document.getElementById('workoutRoot').appendChild(overlay);
    renderOverlay();
    overlay.addEventListener('click', handleClick);
    overlay.addEventListener('input', handleInput);
    startTicker();
    requestWakeLock();
    requestAnimationFrame(function () { overlay.classList.add('is-open'); });
  }

  function renderOverlay() {
    var active = App.state.active;
    if (!overlay || !active) return;
    var title = overlay.querySelector('#wk-title');
    if (title) title.textContent = active.name;
    var body = overlay.querySelector('#workoutBody');
    var total = totalSets(active);
    var done = activeDoneSets(active);
    body.innerHTML =
      '<div class="workout-intro">' +
      '<span class="workout-intro__icon">' + U.icon('flame', 18) + '</span>' +
      '<p>Введите фактический вес и число повторений в каждом подходе и отметьте его. Между подходами запустится таймер отдыха. В суперсете подходы идут по кругу.</p>' +
      '</div>' +
      buildExerciseCards(active) +
      '<p class="workout-bottom-note">' + U.icon('info', 14) + ' Тренировку можно свернуть — прогресс сохранится.</p>';

    var progressLabel = overlay.querySelector('[data-wk-progress-label]');
    if (progressLabel) progressLabel.textContent = done + ' из ' + total;
    var progress = overlay.querySelector('[data-wk-progress]');
    if (progress) progress.style.width = (total ? Math.round(done / total * 100) : 0) + '%';
    var finish = overlay.querySelector('[data-wk="finish"]');
    if (finish) finish.disabled = done === 0;
    var hint = overlay.querySelector('[data-wk-foot-hint]');
    if (hint) hint.textContent = done === 0 ? 'Отметьте хотя бы один подход' : done + ' из ' + total + ' ' + S.plural(total, 'подхода', 'подходов', 'подходов') + ' · можно завершать';
    updateRestBar();
    tick();
  }

  function buildExerciseCards(active) {
    var groups = S.supersetGroups(active.exercises);
    var byIndex = {};
    groups.forEach(function (g) {
      g.indexes.forEach(function (idx) { byIndex[idx] = g; });
    });
    var letters = ['А', 'Б', 'В', 'Г', 'Д'];
    var out = '';
    var open = '';
    active.exercises.forEach(function (ex, i) {
      var group = byIndex[i];
      if (group && group.id !== open) {
        if (open) out += '</div>';
        out += '<div class="ws-superset">' +
          '<div class="ws-superset__head">' +
          '<span class="ws-superset__badge">' + U.icon('repeat', 12) + ' Суперсет</span>' +
          '<span class="ws-superset__meta">' + group.exercises.length + ' ' + S.plural(group.exercises.length, 'упражнение', 'упражнения', 'упражнений') + ' · отдых после круга</span>' +
          '</div>' +
          '<p class="ws-superset__hint">' + group.exercises.map(function (x) { return esc(x.name); }).join(' → ') + '</p>';
        open = group.id;
      } else if (!group && open) {
        out += '</div>';
        open = '';
      }
      out += exerciseCard(ex, i, group, letters);
    });
    if (open) out += '</div>';
    return out;
  }

  function exerciseCard(ex, i, group, letters) {
    var count = ex.done.filter(Boolean).length;
    var complete = count >= ex.sets;
    var target = S.targetReps(ex.reps);
    var position = group ? group.indexes.indexOf(i) : -1;
    var label = group ? (letters[position] || String(position + 1)) : String(i + 1).padStart(2, '0');
    var setRows = '';
    for (var s = 0; s < ex.sets; s++) {
      var value = ex.repsDone && ex.repsDone[s] != null ? ex.repsDone[s] : '';
      var weightValue = ex.setWeights && ex.setWeights[s] != null ? ex.setWeights[s] : (ex.weight || '');
      setRows += '<div class="set-line' + (ex.done[s] ? ' is-done' : '') + '" data-ws-setline="' + i + ':' + s + '">' +
        '<button type="button" class="set-btn set-check' + (ex.done[s] ? ' is-done' : '') + '" data-wk="set" data-i="' + i + '" data-s="' + s + '" aria-pressed="' + (ex.done[s] ? 'true' : 'false') + '" aria-label="Отметить подход ' + (s + 1) + '">' +
        '<span>' + (s + 1) + '</span></button>' +
        '<input type="text" class="set-reps" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" placeholder="' + esc(target.label) + '" value="' + esc(value) + '" data-wk-reps data-i="' + i + '" data-s="' + s + '" aria-label="Повторения в подходе ' + (s + 1) + '">' +
        '<span class="set-line__unit">повт.</span>' +
        '<input type="text" class="set-weight" inputmode="decimal" pattern="[0-9.,]*" maxlength="7" autocomplete="off" placeholder="—" value="' + esc(weightValue) + '" data-wk-weight data-i="' + i + '" data-s="' + s + '" aria-label="Вес в подходе ' + (s + 1) + ', кг">' +
        '<span class="set-line__unit">кг</span>' +
        '<span class="set-line__state">' + (ex.done[s] ? U.icon('check', 14) : '') + '</span>' +
        '</div>';
    }
    return '<article class="ws-ex' + (complete ? ' is-complete' : '') + (group ? ' ws-ex--ss' : '') + '" data-ws-card="' + i + '">' +
      '<div class="ws-ex__head">' +
      '<button type="button" class="ws-ex__photo" data-wk="photo" data-i="' + i + '" aria-label="Посмотреть фото">' +
      App.thumb(ex.image, ex.name, 'thumb--lg') +
      '<span class="ws-ex__zoom">' + U.icon('eye', 12) + '</span>' +
      '</button>' +
      '<div class="ws-ex__info">' +
      '<span class="ws-ex__index' + (group ? ' ws-ex__index--ss' : '') + '">' + label + '</span>' +
      '<h3>' + esc(ex.name) + '</h3>' +
      '<div class="ws-ex__target">' + ex.sets + ' × ' + esc(ex.reps) + (ex.weight ? ' · план <span data-wk-weight-label="' + i + '">' + esc(ex.weight) + '</span> кг' : '') + '</div>' +
      (ex.note ? '<p class="ws-ex__note">' + esc(ex.note) + '</p>' : '') +
      '</div>' +
      '<span class="ws-ex__count" data-ws-count="' + i + '">' + count + '/' + ex.sets + '</span>' +
      '</div>' +
      '<div class="ws-ex__sets">' +
      '<span class="ws-ex__sets-label">' + (group ? 'Круги · вес и повторы' : 'Подходы · вес и повторы') + '</span>' +
      '<div class="set-list">' + setRows + '</div>' +
      '</div>' +
      '<div class="ws-ex__foot"' + (complete ? '' : ' hidden') + '>' +
      '<span class="ws-ex__done-hint">' + (complete ? U.icon('check-circle', 14) + ' готово' : '') + '</span>' +
      '</div>' +
      '</article>';
  }

  function supersetAt(active, index) {
    var groups = S.supersetGroups(active.exercises);
    for (var i = 0; i < groups.length; i++) {
      if (groups[i].indexes.indexOf(index) > -1) return groups[i];
    }
    return null;
  }

  function roundMembers(active, group, setIndex) {
    return group.indexes.filter(function (idx) {
      return (Number(active.exercises[idx].sets) || 0) > setIndex;
    });
  }

  function handleClick(ev) {
    var el = ev.target.closest('[data-wk]');
    if (!el) return;
    var action = el.getAttribute('data-wk');
    var active = App.state.active;
    if (!active) return;

    if (action === 'minimize') {
      minimize();
      return;
    }
    if (action === 'menu') {
      U.actionSheet({
        kicker: 'Тренировка',
        title: active.name,
        actions: [
          {
            icon: 'chevron-down',
            label: 'Свернуть',
            hint: 'Прогресс сохранится, можно продолжить позже',
            onClick: minimize
          },
          {
            icon: 'trash',
            label: 'Отменить тренировку',
            hint: 'Все отмеченные подходы будут удалены',
            danger: true,
            onClick: function () {
              U.confirm({
                title: 'Отменить тренировку?',
                message: 'Прогресс этой тренировки будет удалён.',
                detail: 'В дневник ничего не попадёт. План останется без изменений.',
                confirmText: 'Отменить',
                danger: true
              }).then(function (ok) {
                if (!ok) return;
                App.state.active = null;
                App.saveQuiet();
                closeOverlay();
                App.ui.tab = 'week';
                App.renderAll();
                U.toast('Тренировка отменена', 'success', 'trash');
              });
            }
          }
        ]
      });
      return;
    }
    if (action === 'finish') {
      finishWorkout();
      return;
    }
    if (action === 'set') {
      var i = Number(el.getAttribute('data-i'));
      var s = Number(el.getAttribute('data-s'));
      var ex = active.exercises[i];
      if (!ex) return;
      var wasDone = !!ex.done[s];
      var repsInput = overlay.querySelector('[data-wk-reps][data-i="' + i + '"][data-s="' + s + '"]');
      var repsValue = String((repsInput ? repsInput.value : (ex.repsDone && ex.repsDone[s])) || '').replace(/\D/g, '').slice(0, 3);
      if (!wasDone && !repsValue) {
        if (repsInput) repsInput.focus();
        U.toast('Укажите число повторений в подходе', 'error');
        return;
      }
      if (repsValue) ex.repsDone[s] = repsValue;
      var weightInput = overlay.querySelector('[data-wk-weight][data-i="' + i + '"][data-s="' + s + '"]');
      if (weightInput) {
        var weightValue = S.sanitizeWeightInput(weightInput.value);
        if (weightInput.value !== weightValue) weightInput.value = weightValue;
        if (!Array.isArray(ex.setWeights)) ex.setWeights = [];
        ex.setWeights[s] = weightValue;
      }
      ex.done[s] = !wasDone;
      var group = supersetAt(active, i);
      var roundDone = true;
      if (group) {
        roundMembers(active, group, s).forEach(function (idx) {
          if (!active.exercises[idx].done[s]) roundDone = false;
        });
      }
      if (!wasDone && (!group || roundDone)) {
        var sec = Math.max(15, Number(App.state.settings.restSec) || 90);
        active.restEnd = Date.now() + sec * 1000;
        active.restStartedAt = Date.now();
        active.restDuration = sec * 1000;
        restNotified = 0;
        if (App.state.settings.vibration) U.vibrate(14);
        if (App.state.settings.sound) U.beep(760, 0.07);
      }
      App.saveQuiet();
      updateSetUi(i);
      updateRestBar();
      if (!wasDone) {
        var jump = -1;
        if (group) {
          jump = roundMembers(active, group, s).filter(function (idx) {
            return idx !== i && !active.exercises[idx].done[s];
          })[0];
        }
        if (jump == null || jump < 0) {
          if (ex.done.filter(Boolean).length >= ex.sets) jump = i + 1;
        }
        if (jump > -1 && jump < active.exercises.length) {
          setTimeout(function () {
            var next = overlay.querySelector('[data-ws-card="' + jump + '"]');
            if (next) next.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 250);
        }
      }
      return;
    }
    if (action === 'rest-skip') {
      active.restEnd = null;
      active.restStartedAt = null;
      active.restDuration = null;
      App.saveQuiet();
      updateRestBar();
      return;
    }
    if (action === 'rest-plus') {
      if (active.restEnd) {
        active.restEnd += 15000;
        active.restDuration = (active.restDuration || 0) + 15000;
        App.saveQuiet();
        updateRestBar();
      }
      return;
    }
    if (action === 'photo') {
      openPhoto(Number(el.getAttribute('data-i')));
    }
  }

  function handleInput(ev) {
    var repsInput = ev.target.closest('[data-wk-reps]');
    if (repsInput) {
      var ri = Number(repsInput.getAttribute('data-i'));
      var rs = Number(repsInput.getAttribute('data-s'));
      var activeReps = App.state.active;
      if (!activeReps || !activeReps.exercises[ri]) return;
      var digits = repsInput.value.replace(/\D/g, '').slice(0, 3);
      if (repsInput.value !== digits) repsInput.value = digits;
      activeReps.exercises[ri].repsDone[rs] = digits;
      clearTimeout(weightTimer);
      weightTimer = setTimeout(function () {
        if (App.state.active) App.saveQuiet();
      }, 320);
      return;
    }
    var input = ev.target.closest('[data-wk-weight]');
    if (!input) return;
    var i = Number(input.getAttribute('data-i'));
    var s = Number(input.getAttribute('data-s'));
    var active = App.state.active;
    var ex = active && active.exercises[i];
    if (!ex) return;
    var cleaned = S.sanitizeWeightInput(input.value);
    if (input.value !== cleaned) input.value = cleaned;
    if (!Array.isArray(ex.setWeights)) ex.setWeights = [];
    for (var k = 0; k < ex.sets; k++) {
      if (typeof ex.setWeights[k] !== 'string') {
        ex.setWeights[k] = S.sanitizeWeightInput(ex.weight == null ? '' : ex.weight);
      }
    }
    ex.setWeights[s] = cleaned;
    clearTimeout(weightTimer);
    weightTimer = setTimeout(function () {
      if (App.state.active) App.saveQuiet();
    }, 320);
  }

  function updateSetUi(i) {
    var active = App.state.active;
    var ex = active.exercises[i];
    if (!ex) return;
    var card = overlay.querySelector('[data-ws-card="' + i + '"]');
    if (!card) return;
    var count = ex.done.filter(Boolean).length;
    card.querySelectorAll('[data-wk="set"]').forEach(function (btn) {
      var s = Number(btn.getAttribute('data-s'));
      btn.classList.toggle('is-done', !!ex.done[s]);
      btn.setAttribute('aria-pressed', ex.done[s] ? 'true' : 'false');
      var line = btn.closest('.set-line');
      if (line) {
        line.classList.toggle('is-done', !!ex.done[s]);
        var state = line.querySelector('.set-line__state');
        if (state) state.innerHTML = ex.done[s] ? U.icon('check', 14) : '';
      }
    });
    card.classList.toggle('is-complete', count >= ex.sets);
    var counter = card.querySelector('[data-ws-count]');
    if (counter) counter.textContent = count + '/' + ex.sets;
    var hint = card.querySelector('.ws-ex__done-hint');
    if (hint) hint.innerHTML = count >= ex.sets ? U.icon('check-circle', 14) + ' готово' : '';
    var foot = card.querySelector('.ws-ex__foot');
    if (foot) foot.hidden = count < ex.sets;

    var total = totalSets(active);
    var done = activeDoneSets(active);
    var progressLabel = overlay.querySelector('[data-wk-progress-label]');
    if (progressLabel) progressLabel.textContent = done + ' из ' + total;
    var progress = overlay.querySelector('[data-wk-progress]');
    if (progress) progress.style.width = (total ? Math.round(done / total * 100) : 0) + '%';
    var finish = overlay.querySelector('[data-wk="finish"]');
    if (finish) finish.disabled = done === 0;
    var footHint = overlay.querySelector('[data-wk-foot-hint]');
    if (footHint) footHint.textContent = done === 0 ? 'Отметьте хотя бы один подход' : done + ' из ' + total + ' ' + S.plural(total, 'подхода', 'подходов', 'подходов') + ' · можно завершать';
  }

  function updateRestBar() {
    if (!overlay) return;
    var active = App.state.active;
    var bar = overlay.querySelector('#restBar');
    if (!bar) return;
    if (!active || !active.restEnd) {
      bar.hidden = true;
      bar.innerHTML = '';
      return;
    }
    var remain = active.restEnd - Date.now();
    if (remain <= 0) {
      bar.hidden = true;
      return;
    }
    bar.hidden = false;
    var pct = 100;
    if (active.restDuration) {
      pct = Math.max(0, Math.min(100, remain / active.restDuration * 100));
    }
    bar.innerHTML =
      '<div class="rest-bar__top">' +
      '<span class="rest-bar__icon">' + U.icon('clock', 18) + '</span>' +
      '<span class="rest-bar__label">Отдых</span>' +
      '<strong class="rest-bar__time" data-wk-rest>' + S.formatClock(remain) + '</strong>' +
      '<div class="rest-bar__actions">' +
      '<button type="button" class="rest-chip" data-wk="rest-plus">+15 с</button>' +
      '<button type="button" class="rest-chip rest-chip--skip" data-wk="rest-skip">Пропустить</button>' +
      '</div></div>' +
      '<div class="rest-bar__track"><span style="width:' + pct + '%"></span></div>';
  }

  function startTicker() {
    stopTicker();
    ticker = setInterval(tick, 1000);
    tick();
  }

  function stopTicker() {
    if (ticker) clearInterval(ticker);
    ticker = null;
  }

  function tick() {
    if (!overlay) return;
    var active = App.state.active;
    if (!active) {
      closeOverlay();
      return;
    }
    var elapsed = overlay.querySelector('[data-wk-elapsed]');
    if (elapsed) elapsed.textContent = S.formatClock(Date.now() - active.startedAt);
    if (active.restEnd) {
      var remain = active.restEnd - Date.now();
      if (remain > 0) {
        var rest = overlay.querySelector('[data-wk-rest]');
        if (rest) rest.textContent = S.formatClock(remain);
        var track = overlay.querySelector('.rest-bar__track span');
        if (track && active.restDuration) track.style.width = Math.max(0, remain / active.restDuration * 100) + '%';
      } else {
        if (restNotified !== active.restEnd) {
          restNotified = active.restEnd;
          if (App.state.settings.sound) U.beep(980, 0.22);
          if (App.state.settings.vibration) U.vibrate([60, 50, 60]);
          if (App.state.settings.notifications && document.visibilityState === 'hidden') {
            U.notify('Отдых закончен', 'Пора выполнить следующий подход', 'rest-done');
          }
        }
        active.restEnd = null;
        active.restStartedAt = null;
        active.restDuration = null;
        App.saveQuiet();
        updateRestBar();
      }
    }
  }

  function minimize() {
    if (!overlay) return;
    if (weightTimer) {
      clearTimeout(weightTimer);
      weightTimer = null;
      if (App.state.active) App.saveQuiet();
    }
    closeOverlay();
    App.ui.tab = 'week';
    App.renderAll();
    U.toast('Тренировка свёрнута — можно продолжить', 'default', 'chevron-down');
  }

  function closeOverlay() {
    stopTicker();
    releaseWakeLock();
    if (overlay) {
      overlay.classList.remove('is-open');
      var el = overlay;
      overlay = null;
      setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 200);
    }
    document.documentElement.classList.remove('is-workout-open');
  }

  function openPhoto(i) {
    var active = App.state.active;
    var ex = active && active.exercises[i];
    if (!ex) return;
    var cat = S.catalogByName(ex.name);
    U.openSheet({
      className: 'sheet--photo',
      kicker: 'Упражнение',
      title: ex.name,
      content: '<div class="photo-view">' + (ex.image
        ? '<img src="' + esc(ex.image) + '" alt="' + esc(ex.name) + '">'
        : '<div class="photo-view__empty">' + U.icon('image', 36) + '<span>Нет фотографии</span></div>') + '</div>' +
        '<div class="photo-view__meta"><span>' + ex.sets + ' × ' + esc(ex.reps) + (ex.weight ? ' · план ' + esc(ex.weight) + ' кг' : '') + '</span>' +
        (cat ? '<a href="' + esc(cat.page) + '" target="_blank" rel="noopener noreferrer">Открыть на ' + esc(cat.provider) + ' ↗</a>' : '') + '</div>'
    });
  }

  function finishWorkout() {
    var active = App.state.active;
    if (!active) return;
    var done = activeDoneSets(active);
    if (!done) {
      U.toast('Отметьте хотя бы один подход', 'error');
      return;
    }
    if (weightTimer) {
      clearTimeout(weightTimer);
      weightTimer = null;
    }
    var finishedAt = Date.now();
    var entry = {
      id: S.uid('hist'),
      date: active.date,
      templateId: active.templateId || null,
      name: active.name,
      color: active.color,
      startedAt: active.startedAt,
      finishedAt: finishedAt,
      durationSec: Math.max(1, Math.round((finishedAt - active.startedAt) / 1000)),
      exercises: active.exercises.map(function (ex) {
        var setReps = [];
        var setWeights = [];
        ex.done.forEach(function (isDone, si) {
          if (!isDone) return;
          var n = Number(String((ex.repsDone && ex.repsDone[si]) || '').replace(/\D/g, ''));
          if (!n) n = S.targetReps(ex.reps).low;
          setReps.push(n);
          var rawWeight = Array.isArray(ex.setWeights) && si < ex.setWeights.length && ex.setWeights[si] != null
            ? ex.setWeights[si]
            : ex.weight;
          setWeights.push(S.sanitizeWeightInput(rawWeight));
        });
        return {
          name: ex.name,
          image: ex.image && ex.image.indexOf('data:') !== 0 ? ex.image : '',
          sets: ex.sets,
          doneSets: setReps.length,
          reps: ex.reps,
          weight: ex.weight || '',
          setReps: setReps,
          setWeights: setWeights,
          superset: ex.superset || ''
        };
      })
    };
    entry.totalSets = entry.exercises.reduce(function (s, e) { return s + e.doneSets; }, 0);
    App.state.history.push(entry);
    App.state.active = null;
    App.saveQuiet();
    closeOverlay();
    App.ui.tab = 'week';
    App.ui.selectedDate = entry.date;
    App.renderAll();
    App.scrollTop('smooth');
    U.confetti();
    if (App.state.settings.sound) U.beep(880, 0.16);
    if (App.state.settings.vibration) U.vibrate([40, 40, 80]);
    showFinishSummary(entry);
  }

  function showFinishSummary(entry) {
    var exercisesDone = entry.exercises.filter(function (e) { return e.doneSets > 0; }).length;
    U.openSheet({
      className: 'sheet--finish',
      kicker: 'Тренировка сохранена',
      title: 'Отличная работа!',
      content:
        '<div class="finish-check">' + U.icon('check', 34) + '</div>' +
        '<div class="finish-name">' + esc(entry.name) + '<span>' + esc(S.fullDateLabel(entry.date)) + '</span></div>' +
        '<div class="finish-stats">' +
        '<div><strong>' + entry.totalSets + '</strong><span>' + S.plural(entry.totalSets, 'подход', 'подхода', 'подходов') + '</span></div>' +
        '<div><strong>' + exercisesDone + '</strong><span>' + S.plural(exercisesDone, 'упражнение', 'упражнения', 'упражнений') + '</span></div>' +
        '<div><strong>' + S.formatDuration(entry.durationSec) + '</strong><span>времени</span></div>' +
        '</div>' +
        '<p class="finish-note">Запись добавлена в дневник. Следующая тренировка по графику — на главной.</p>',
      footer: '<button type="button" class="btn btn--primary btn--wide" data-sheet-close>Готово</button>'
    });
  }

  App.repeatFromHistory = function (id) {
    var h = App.state.history.filter(function (x) { return x.id === id; })[0];
    if (!h) return;
    var template = {
      id: null,
      name: h.name,
      color: h.color,
      exercises: h.exercises.map(function (ex) {
        return {
          name: ex.name,
          image: ex.image,
          sets: Math.max(1, Number(ex.sets) || 1),
          reps: ex.reps || '10',
          weight: ex.weight || '',
          setWeights: Array.isArray(ex.setWeights) ? ex.setWeights.slice(0, 30) : [],
          note: '',
          superset: ex.superset || ''
        };
      })
    };
    App.startWorkout({ date: S.todayKey(), template: template });
  };
})();
