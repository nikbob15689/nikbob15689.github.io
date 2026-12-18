/* Первичное приветствие с именем и короткая инструкция по приложению */
(function () {
  'use strict';

  var App = window.App;
  var S = window.Store;
  var U = window.UI;
  var esc = U.esc;

  var LAST_STEP = 2;

  var MARK_SVG = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="m6.5 6.5 11 11"/><path d="m21 21-1-1"/><path d="m3 3 1 1"/><path d="m18 22 4-4"/><path d="m2 6 4-4"/><path d="m3 10 7-7"/><path d="m14 21 7-7"/></svg>';

  var TAB_GUIDE = [
    { icon: 'calendar', tone: 'violet', title: 'Неделя', text: 'График на неделю, статус дней и быстрый старт тренировки.' },
    { icon: 'layers', tone: 'coral', title: 'План', text: 'Шаблоны тренировок, упражнения с иллюстрациями, подходы и суперсеты.' },
    { icon: 'notebook', tone: 'amber', title: 'Дневник', text: 'История тренировок, статистика и проходки в жиме, приседе и тяге.' },
    { icon: 'salad', tone: 'cyan', title: 'Питание', text: 'Калькулятор КБЖУ, дневник еды, вес и советы по рациону.' },
    { icon: 'sparkles', tone: 'pink', title: 'Аналитик', text: 'ИИ-ассистент: разбор весов, динамика, организм и чат.' }
  ];

  var st = { open: false, step: 0, name: '', replay: false, layer: null, lastFocus: null };

  function profileName() {
    return String(App.state && App.state.profile && App.state.profile.name || '').trim();
  }

  function dotsHtml() {
    var out = '';
    for (var i = 0; i <= LAST_STEP; i++) {
      out += '<i class="' + (i === st.step ? 'is-active' : i < st.step ? 'is-done' : '') + '"></i>';
    }
    return out;
  }

  function stepWelcome() {
    return '<div class="onboarding__step" data-onboarding-step="0">' +
      '<div class="onboarding__art onboarding__art--hello">' +
      '<span class="onboarding__art-mark">' + MARK_SVG + '</span>' +
      '<span class="onboarding__art-pill onboarding__art-pill--a">' + U.icon('dumbbell', 14) + ' тренировки</span>' +
      '<span class="onboarding__art-pill onboarding__art-pill--b">' + U.icon('heart', 14) + ' организм</span>' +
      '</div>' +
      '<span class="onboarding__eyebrow">' + (st.replay ? 'Обучение' : 'Добро пожаловать') + '</span>' +
      '<h1 class="onboarding__title" id="onboardingTitle">Давайте знакомиться!</h1>' +
      '<p class="onboarding__lead">Это «Мой фитнес» — личный план тренировок, дневник, питание и ИИ-ассистент. Все данные хранятся только на этом устройстве.</p>' +
      '<label class="onboarding__label" for="onboardingName">Как к вам обращаться?</label>' +
      '<input class="input onboarding__input" id="onboardingName" name="onboardingName" maxlength="24" placeholder="Например, Алекс" autocomplete="given-name" autocapitalize="words" enterkeyhint="next" value="' + esc(st.name) + '" aria-describedby="onboardingNameError">' +
      '<p class="onboarding__error" id="onboardingNameError" hidden>Напишите имя — оно появится в приветствии и в шапке приложения.</p>' +
      '<p class="field-hint onboarding__hint">Имя можно изменить в любой момент в настройках.</p>' +
      '</div>';
  }

  function stepTour() {
    var items = TAB_GUIDE.map(function (t) {
      return '<div class="onboarding-tab seg-tab--' + t.tone + '">' +
        '<span class="onboarding-tab__icon">' + U.icon(t.icon, 17) + '</span>' +
        '<span class="onboarding-tab__text"><strong>' + esc(t.title) + '</strong><small>' + esc(t.text) + '</small></span>' +
        '</div>';
    }).join('');
    return '<div class="onboarding__step" data-onboarding-step="1">' +
      '<span class="onboarding__eyebrow">Коротко о главном</span>' +
      '<h1 class="onboarding__title" id="onboardingTitle">Пять вкладок — весь ваш фитнес</h1>' +
      '<p class="onboarding__lead">Переключайтесь по нижней панели. Начните с «Недели»: выберите день и нажмите «Начать тренировку».</p>' +
      '<div class="onboarding-tabs">' + items + '</div>' +
      '<div class="onboarding__tip">' + U.icon('info', 15) + '<span>Записывайте повторы после каждого подхода — так аналитик поймёт, когда повышать вес, и будет следить за организмом.</span></div>' +
      '</div>';
  }

  function stepReady() {
    var name = String(st.name || '').trim();
    return '<div class="onboarding__step" data-onboarding-step="2">' +
      '<div class="onboarding__art onboarding__art--done">' +
      '<span class="onboarding__art-check">' + U.icon('check', 34) + '</span>' +
      '</div>' +
      '<span class="onboarding__eyebrow">Всё готово</span>' +
      '<h1 class="onboarding__title" id="onboardingTitle">' + (name ? 'Приятных тренировок, ' + esc(name) + '!' : 'Приятных тренировок!') + '</h1>' +
      '<p class="onboarding__lead">Три подсказки напоследок — и можно начинать:</p>' +
      '<ul class="onboarding__list">' +
      '<li><span class="onboarding__list-icon">' + U.icon('play', 15) + '</span><span><strong>Тренировка</strong>На вкладке «Неделя» нажмите «Начать тренировку», отмечайте подходы и повторы.</span></li>' +
      '<li><span class="onboarding__list-icon">' + U.icon('heart', 15) + '</span><span><strong>Организм</strong>В «Аналитике» нажмите «Отметить самочувствие» — ассистент будет следить за сном, энергией, крепатурой и весом.</span></li>' +
      '<li><span class="onboarding__list-icon">' + U.icon('smartphone', 15) + '</span><span><strong>Установка</strong>В настройках откройте «Как установить на телефон», чтобы добавить приложение на главный экран.</span></li>' +
      '</ul>' +
      '</div>';
  }

  function render() {
    var layer = st.layer;
    if (!layer) return;
    var sheet = layer.querySelector('.onboarding__sheet');
    if (!sheet) return;
    var body = st.step === 0 ? stepWelcome() : st.step === 1 ? stepTour() : stepReady();
    var skip = st.step === 1
      ? '<button type="button" class="onboarding__skip" data-action="onboarding-skip">Пропустить</button>'
      : '<span class="onboarding__skip onboarding__skip--ghost" aria-hidden="true"></span>';
    var nextLabel = st.step === 0 ? 'Далее' : st.step === 1 ? 'Понятно' : 'Начать';
    var back = st.step > 0
      ? '<button type="button" class="btn btn--ghost onboarding__back" data-action="onboarding-back">' + U.icon('arrow-left', 16) + ' Назад</button>'
      : '';
    sheet.innerHTML =
      '<header class="onboarding__top">' +
      '<span class="onboarding__brand"><span class="onboarding__mark">' + MARK_SVG + '</span><span>Мой фитнес</span></span>' +
      skip +
      '</header>' +
      '<div class="onboarding__body" data-onboarding-body>' + body + '</div>' +
      '<footer class="onboarding__foot">' +
      '<div class="onboarding__dots" aria-hidden="true">' + dotsHtml() + '</div>' +
      '<div class="onboarding__nav">' + back +
      '<button type="button" class="btn btn--primary onboarding__next" data-action="onboarding-next">' +
      (st.step === LAST_STEP ? U.icon('check', 17) : '') + ' ' + nextLabel +
      (st.step < LAST_STEP ? U.icon('arrow-right', 16) : '') + '</button>' +
      '</div>' +
      '</footer>';

    if (st.step === 0) {
      var input = sheet.querySelector('#onboardingName');
      if (input) {
        setTimeout(function () {
          if (st.open && st.step === 0 && document.body.contains(input)) {
            try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); }
          }
        }, 120);
      }
    }
  }

  function showError(message) {
    var layer = st.layer;
    if (!layer) return;
    var err = layer.querySelector('#onboardingNameError');
    var input = layer.querySelector('#onboardingName');
    if (err) {
      err.hidden = false;
      err.textContent = message;
    }
    if (input) {
      input.classList.add('is-invalid');
      try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); }
    }
  }

  function clearError() {
    var layer = st.layer;
    if (!layer) return;
    var err = layer.querySelector('#onboardingNameError');
    var input = layer.querySelector('#onboardingName');
    if (err) err.hidden = true;
    if (input) input.classList.remove('is-invalid');
  }

  function startNext() {
    if (!st.open) return;
    if (st.step === 0) {
      var input = st.layer && st.layer.querySelector('#onboardingName');
      if (input) st.name = input.value;
      var name = String(st.name || '').replace(/\s+/g, ' ').trim();
      if (!name) {
        showError('Напишите имя — оно появится в приветствии и в шапке приложения.');
        return;
      }
      st.name = name.slice(0, 24);
      st.step = 1;
      render();
      return;
    }
    if (st.step < LAST_STEP) {
      st.step++;
      render();
      return;
    }
    finish(false);
  }

  function startBack() {
    if (!st.open || st.step <= 0) return;
    st.step--;
    render();
  }

  function finish(skipped) {
    if (!st.open) return;
    var name = String(st.name || '').replace(/\s+/g, ' ').trim().slice(0, 24);
    if (name) App.state.profile.name = name;
    App.state.settings.onboarded = true;
    var res = S.save(App.state);
    if (!res.ok && res.error) U.toast(res.error, 'error');
    var layer = st.layer;
    var replay = st.replay;
    st.open = false;
    st.layer = null;
    if (App.updateBrand) App.updateBrand();
    if (App.renderAll) App.renderAll();
    if (layer) {
      layer.classList.remove('is-open');
      layer.classList.add('is-closing');
      setTimeout(function () {
        if (layer.parentNode) layer.parentNode.removeChild(layer);
      }, 300);
    }
    if (!skipped) {
      U.toast(replay ? 'Обучение завершено' : 'Добро пожаловать' + (name ? ', ' + name : '') + '!', 'success', replay ? 'check-circle' : 'sparkles');
    }
    if (st.lastFocus && st.lastFocus.focus && document.body.contains(st.lastFocus)) {
      try { st.lastFocus.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    }
    st.lastFocus = null;
  }

  function start(opts) {
    opts = opts || {};
    if (st.open) finish(true);
    if (!App.state) return;
    st.open = true;
    st.step = 0;
    st.replay = !!opts.replay;
    st.name = profileName();
    st.lastFocus = document.activeElement;
    var layer = document.createElement('div');
    layer.className = 'onboarding';
    layer.id = 'onboarding';
    layer.innerHTML = '<div class="onboarding__sheet" role="dialog" aria-modal="true" aria-labelledby="onboardingTitle" tabindex="-1"></div>';
    document.body.appendChild(layer);
    st.layer = layer;
    layer.addEventListener('input', function (ev) {
      if (ev.target && ev.target.id === 'onboardingName') {
        st.name = ev.target.value;
        if (String(st.name || '').trim()) clearError();
      }
    });
    layer.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' && st.step === 0 && ev.target && ev.target.id === 'onboardingName') {
        ev.preventDefault();
        startNext();
      }
    });
    render();
    requestAnimationFrame(function () { layer.classList.add('is-open'); });
  }

  function maybeStart() {
    if (!App.state || !App.state.settings) return;
    if (App.state.settings.onboarded === false) start({ firstRun: true });
  }

  App.Onboarding = {
    start: start,
    maybeStart: maybeStart,
    isOpen: function () { return st.open; }
  };

  App.actions['onboarding-next'] = function () { startNext(); };
  App.actions['onboarding-back'] = function () { startBack(); };
  App.actions['onboarding-skip'] = function () {
    if (!st.open || st.step !== 1) return;
    finish(true);
  };
})();
