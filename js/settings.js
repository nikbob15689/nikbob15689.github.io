/* Настройки, резервные копии, установка */
(function () {
  'use strict';

  var App = window.App;
  var S = window.Store;
  var U = window.UI;
  var esc = U.esc;

  App.updateBrand = function () {
    var el = document.getElementById('brandKicker');
    if (!el) return;
    var name = String(App.state && App.state.profile && App.state.profile.name || '').trim();
    el.textContent = name ? 'Привет, ' + name.toUpperCase() : 'Fit plan';
    el.title = name || '';
  };

  function storageSize() {
    try {
      var size = new Blob([JSON.stringify(App.state)]).size;
      if (size < 1024) return size + ' Б';
      return (size / 1024).toFixed(size > 1024 * 200 ? 0 : 1) + ' КБ';
    } catch (e) { return '—'; }
  }

  function themeButton(value, label, iconName, current) {
    return '<button type="button" class="theme-option' + (current === value ? ' is-active' : '') + '" data-set="theme-' + value + '" aria-pressed="' + (current === value ? 'true' : 'false') + '">' +
      '<span class="theme-option__icon">' + U.icon(iconName, 17) + '</span>' +
      '<span>' + esc(label) + '</span>' +
      '</button>';
  }

  /* Применение импортированной или восстановленной из папки копии. */
  function applyImportedState(imported) {
    App.state = imported;
    S.save(App.state);
    App.ui.selectedDate = S.todayKey();
    App.ui.tab = 'week';
    App.ui.logLimit = 12;
    App.ui.expandedLogs = [];
    App.ui.logTab = 'sessions';
    App.ui.analystTab = 'overview';
    App.ui.analystChat = [];
    App.ui.analystCtx = { topicId: null, exercise: null, lastQuestion: '' };
    App.ui.analystTyping = false;
    U.closeAllSheets(true);
    App.updateBrand();
    App.renderAll();
  }

  function backupSourceLabel(source) {
    if (source === 'saf') return 'выбранная папка';
    if (source === 'mediastore') return 'Загрузки (Android)';
    if (source === 'file') return 'Загрузки';
    if (source === 'internal') return 'внутренняя память';
    return '';
  }

  function autoBackupHtml() {
    var ab = App.AutoBackup;
    if (!ab || !ab.isNative()) {
      return '<div class="autobackup-card">' +
        '<p class="autobackup-note">' + U.icon('info', 15) + '<span>В приложении для Android копия автоматически сохраняется в папку <b>Загрузки/MoyFitness</b> и возвращается после обновления или переустановки. В браузере и на iOS сохраняйте резервную копию кнопкой ниже.</span></p>' +
        '</div>';
    }
    var st = ab.status();
    var stateClass = 'is-idle';
    var stateTitle = 'Автосохранение включено';
    var stateText = 'Первая копия появится после сохранения';
    if (st.error) {
      stateClass = 'is-error';
      stateTitle = 'Не удалось сохранить копию';
      stateText = st.error;
    } else if (st.needPermission) {
      stateClass = 'is-warn';
      stateTitle = 'Нужно разрешение';
      stateText = 'На Android 7–9 разрешите запись в «Загрузки» — копия появится в папке.';
    } else if (st.savedAt) {
      stateClass = 'is-ok';
      stateTitle = 'Копия сохранена';
      stateText = ab.formatWhen(st.savedAt) + (st.pending ? ' · сохраняется…' : '');
    } else if (st.internalExists) {
      stateClass = 'is-ok';
      stateTitle = 'Копия на устройстве';
      stateText = ab.formatWhen(st.internalSavedAt || st.savedAt) || 'готова к восстановлению';
    }
    var sourceText = backupSourceLabel(st.source);
    var lastText = st.savedAt ? ab.formatWhen(st.savedAt) + (sourceText ? ' · ' + sourceText : '') : 'ещё не было';
    var html = '<div class="autobackup-card ' + stateClass + '">' +
      '<div class="autobackup-state">' +
      '<span class="autobackup-dot" aria-hidden="true"></span>' +
      '<div class="autobackup-state__text"><strong>' + esc(stateTitle) + '</strong><small>' + esc(stateText) + '</small></div>' +
      '</div>' +
      '<dl class="autobackup-facts">' +
      '<div><dt>Папка</dt><dd>Загрузки/MoyFitness' + (st.safLinked ? ' <em>· доступ выбран вручную</em>' : '') + '</dd></div>' +
      '<div><dt>Файл</dt><dd>MoyFitness-backup.json</dd></div>' +
      '<div><dt>Последнее сохранение</dt><dd>' + esc(lastText) + '</dd></div>' +
      '<div><dt>Бэкап Android</dt><dd>' + (st.internalExists ? 'внутренняя копия есть' : 'включён') + '</dd></div>' +
      (st.restored ? '<div><dt>Восстановлено</dt><dd>' + esc(ab.formatWhen(st.restored.savedAt) || 'при запуске') + '</dd></div>' : '') +
      '</dl>' +
      '</div>';
    var actions = '';
    if (st.needPermission) {
      actions += '<button type="button" class="settings-action" data-set="backup-permission">' +
        '<span class="settings-action__icon">' + U.icon('folder', 19) + '</span>' +
        '<span><strong>Разрешить запись в «Загрузки»</strong><small>Android 7–9: копия появится в папке Загрузки/MoyFitness</small></span>' +
        U.icon('chevron-right', 17) +
        '</button>';
    }
    actions += '<button type="button" class="settings-action" data-set="backup-now">' +
      '<span class="settings-action__icon">' + U.icon('save', 19) + '</span>' +
      '<span><strong>Сохранить копию сейчас</strong><small>Обновить MoyFitness-backup.json в папке</small></span>' +
      U.icon('chevron-right', 17) +
      '</button>' +
      '<button type="button" class="settings-action" data-set="backup-folder">' +
      '<span class="settings-action__icon">' + U.icon('folder', 19) + '</span>' +
      '<span><strong>Восстановить из папки</strong><small>После переустановки выберите Загрузки → MoyFitness</small></span>' +
      U.icon('chevron-right', 17) +
      '</button>';
    return html + actions;
  }

  App.actions['open-settings'] = function () {
    App.openSettings();
  };

  App.openSettings = function () {
    var onBackupChange = function () {
      var box = layer && layer.querySelector('#autoBackupBox');
      if (box && layer.parentNode) box.innerHTML = autoBackupHtml();
    };
    var layer = U.openSheet({
      full: true,
      className: 'sheet--settings',
      kicker: 'Приложение',
      title: 'Настройки',
      subtitle: 'Всё хранится на этом устройстве',
      content: '',
      onClosed: function () {
        document.removeEventListener('autobackup:change', onBackupChange);
        App.updateBrand();
        App.renderAll();
      }
    });
    document.addEventListener('autobackup:change', onBackupChange);

    function render() {
      var st = App.state.settings;
      var name = App.state.profile.name || '';
      var notificationsSupported = 'Notification' in window && 'serviceWorker' in navigator;
      var notificationRow = notificationsSupported
        ? '<label class="setting-row setting-row--toggle">' +
          '<span class="setting-row__text"><strong>Уведомления об отдыхе</strong><small>Напомним, когда таймер закончится, если приложение свёрнуто</small></span>' +
          '<input type="checkbox" class="switch-input" id="set-notifications"' + (st.notifications ? ' checked' : '') + '><span class="switch"></span>' +
          '</label>'
        : '';
      U.setSheet(layer, {
        content:
          '<div class="settings-section">' +
          '<h3>Профиль</h3>' +
          '<div class="field"><label for="set-name">Ваше имя</label>' +
          '<input class="input" id="set-name" maxlength="24" placeholder="Как к вам обращаться?" value="' + esc(name) + '" autocomplete="off">' +
          '<p class="field-hint">Появится в шапке приложения.</p></div>' +
          '</div>' +

          '<div class="settings-section">' +
          '<h3>Тема</h3>' +
          '<div class="theme-picker" role="group" aria-label="Тема оформления">' +
          themeButton('light', 'Светлая', 'sun', st.theme) +
          themeButton('dark', 'Тёмная', 'moon', st.theme) +
          themeButton('auto', 'Системная', 'smartphone', st.theme) +
          '</div>' +
          '<p class="field-hint">Светлая тема — как в новом дизайне, тёмная — для вечерних тренировок.</p>' +
          '</div>' +

          '<div class="settings-section">' +
          '<h3>Тренировка</h3>' +
          '<div class="setting-row">' +
          '<div class="setting-row__text"><strong>Отдых между подходами</strong><small>Таймер запускается после подхода</small></div>' +
          '<div class="stepper stepper--compact">' +
          '<button type="button" class="stepper__btn" data-set="rest-minus" aria-label="Меньше отдыха">' + U.icon('minus', 15) + '</button>' +
          '<span class="stepper__value" id="set-rest-value">' + st.restSec + ' с</span>' +
          '<button type="button" class="stepper__btn" data-set="rest-plus" aria-label="Больше отдыха">' + U.icon('plus', 15) + '</button>' +
          '</div></div>' +
          '<label class="setting-row setting-row--toggle">' +
          '<span class="setting-row__text"><strong>Звук таймера</strong><small>Короткий сигнал в конце отдыха</small></span>' +
          '<input type="checkbox" class="switch-input" id="set-sound"' + (st.sound ? ' checked' : '') + '><span class="switch"></span>' +
          '</label>' +
          '<label class="setting-row setting-row--toggle">' +
          '<span class="setting-row__text"><strong>Вибрация</strong><small>Отклик на действия и окончание отдыха</small></span>' +
          '<input type="checkbox" class="switch-input" id="set-vibration"' + (st.vibration ? ' checked' : '') + '><span class="switch"></span>' +
          '</label>' +
          notificationRow +
          '</div>' +

          '<div class="settings-section">' +
          '<h3>Ассистент</h3>' +
          '<label class="setting-row setting-row--toggle">' +
          '<span class="setting-row__text"><strong>Онлайн-ответы</strong><small>Запрос и обезличенная статистика тренировок уходят в интернет. Без сети — локальная база.</small></span>' +
          '<input type="checkbox" class="switch-input" id="set-online"' + (st.onlineAssistant !== false ? ' checked' : '') + '><span class="switch"></span>' +
          '</label>' +
          '<p class="field-hint">Ассистент отвечает только по тренировкам и восстановлению; вопросы о питании — во вкладке «Питание». Отключите, если нужен полностью офлайн-режим.</p>' +
          '</div>' +

          '<div class="settings-section">' +
          '<h3>Данные</h3>' +
          '<button type="button" class="settings-action" data-set="export">' +
          '<span class="settings-action__icon">' + U.icon('download', 19) + '</span>' +
          '<span><strong>Скачать резервную копию</strong><small>Файл JSON со всеми планами и историей</small></span>' +
          U.icon('chevron-right', 17) +
          '</button>' +
          '<button type="button" class="settings-action" data-set="import">' +
          '<span class="settings-action__icon">' + U.icon('upload', 19) + '</span>' +
          '<span><strong>Импортировать копию</strong><small>Восстановить данные из файла</small></span>' +
          U.icon('chevron-right', 17) +
          '</button>' +
          '<button type="button" class="settings-action" data-set="demo">' +
          '<span class="settings-action__icon">' + U.icon('sparkles', 19) + '</span>' +
          '<span><strong>Загрузить пример плана</strong><small>Демо-тренировки и график</small></span>' +
          U.icon('chevron-right', 17) +
          '</button>' +
          '<button type="button" class="settings-action is-danger" data-set="clear">' +
          '<span class="settings-action__icon">' + U.icon('trash', 19) + '</span>' +
          '<span><strong>Очистить все данные</strong><small>Планы, история и настройки</small></span>' +
          U.icon('chevron-right', 17) +
          '</button>' +
          '<p class="storage-line">' + U.icon('info', 13) + ' Занято на устройстве: ' + storageSize() + '</p>' +
          '</div>' +

          '<div class="settings-section settings-section--backup">' +
          '<h3>Автосохранение на устройстве</h3>' +
          '<div id="autoBackupBox">' + autoBackupHtml() + '</div>' +
          '</div>' +

          '<div class="settings-section">' +
          '<h3>Приложение</h3>' +
          '<button type="button" class="settings-action" data-set="onboarding">' +
          '<span class="settings-action__icon">' + U.icon('sparkles', 19) + '</span>' +
          '<span><strong>Пройти обучение заново</strong><small>Приветствие, имя и краткий обзор вкладок</small></span>' +
          U.icon('chevron-right', 17) +
          '</button>' +
          '<button type="button" class="settings-action" data-set="install">' +
          '<span class="settings-action__icon">' + U.icon('smartphone', 19) + '</span>' +
          '<span><strong>' + (App.deferredPrompt ? 'Установить приложение' : 'Как установить на телефон') + '</strong><small>Ярлык на главном экране, полный экран</small></span>' +
          U.icon('chevron-right', 17) +
          '</button>' +
          '<button type="button" class="settings-action" data-set="about">' +
          '<span class="settings-action__icon">' + U.icon('info', 19) + '</span>' +
          '<span><strong>О приложении и иллюстрациях</strong><small>Источник упражнений и версия</small></span>' +
          U.icon('chevron-right', 17) +
          '</button>' +
          '<p class="settings-version">Мой фитнес · версия 2.5.0 · онлайн-ассистент</p>' +
          '</div>'
      });
    }

    render();

    layer.addEventListener('input', function (ev) {
      if (ev.target.id === 'set-name') {
        App.state.profile.name = ev.target.value;
        App.updateBrand();
        App.saveQuiet();
      }
    });

    layer.addEventListener('change', function (ev) {
      if (ev.target.id === 'set-sound') {
        App.state.settings.sound = ev.target.checked;
        App.saveQuiet();
      } else if (ev.target.id === 'set-vibration') {
        App.state.settings.vibration = ev.target.checked;
        App.saveQuiet();
      } else if (ev.target.id === 'set-notifications') {
        var checkbox = ev.target;
        if (!checkbox.checked) {
          App.state.settings.notifications = false;
          App.saveQuiet();
          return;
        }
        requestNotificationPermission().then(function (granted) {
          App.state.settings.notifications = granted;
          if (!granted) checkbox.checked = false;
          App.saveQuiet();
          if (granted) {
            U.toast('Уведомления включены', 'success', 'check-circle');
          } else {
            U.toast('Разрешите уведомления в настройках браузера', 'error');
          }
        });
      } else if (ev.target.id === 'set-online') {
        App.state.settings.onlineAssistant = ev.target.checked;
        App.saveQuiet();
        if (App.ui && App.ui.tab === 'analyst') App.renderAnalyst();
        U.toast(ev.target.checked ? 'Онлайн-ассистент включён' : 'Ассистент работает из локальной базы', 'success', 'sparkles');
      }
    });

    layer.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-set]');
      if (!t) return;
      var action = t.getAttribute('data-set');
      if (action === 'rest-minus' || action === 'rest-plus') {
        var delta = action === 'rest-plus' ? 15 : -15;
        App.state.settings.restSec = Math.max(15, Math.min(300, App.state.settings.restSec + delta));
        var out = layer.querySelector('#set-rest-value');
        if (out) out.textContent = App.state.settings.restSec + ' с';
        App.saveQuiet();
        return;
      }
      if (action.indexOf('theme-') === 0) {
        var theme = action.slice(6);
        App.setTheme(theme);
        layer.querySelectorAll('[data-set^="theme-"]').forEach(function (btn) {
          var active = btn.getAttribute('data-set') === action;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        U.toast(theme === 'dark' ? 'Тёмная тема включена' : theme === 'light' ? 'Светлая тема включена' : 'Тема как в системе', 'success', theme === 'dark' ? 'moon' : 'sun');
        return;
      }
      if (action === 'export') {
        var stamp = S.todayKey();
        U.download('fit-app-backup-' + stamp + '.json', S.exportJson(App.state));
        U.toast('Резервная копия скачана', 'success', 'download');
        return;
      }
      if (action === 'import') {
        var input = document.getElementById('importInput');
        if (input) input.click();
        return;
      }
      if (action === 'demo') {
        loadDemo(layer);
        return;
      }
      if (action === 'clear') {
        clearAll(layer);
        return;
      }
      if (action === 'install') {
        installApp();
        return;
      }
      if (action === 'onboarding') {
        U.closeAllSheets(true);
        setTimeout(function () {
          if (App.Onboarding) App.Onboarding.start({ replay: true });
        }, 230);
        return;
      }
      if (action === 'backup-now') {
        if (!App.AutoBackup) return;
        var saved = App.AutoBackup.saveNow();
        if (saved && saved.ok) {
          if (saved.public) {
            U.toast('Копия сохранена: ' + (saved.folder || 'Загрузки/MoyFitness') + '/' + (saved.filename || 'MoyFitness-backup.json'), 'success', 'save');
          } else {
            U.toast('Копия сохранена во внутренней памяти' + (saved.needPermission ? '. Разрешите доступ к «Загрузкам»' : ''), saved.needPermission ? 'error' : 'success', 'save');
          }
        } else {
          U.toast(saved && saved.error ? saved.error : 'Не удалось сохранить копию', 'error');
        }
        return;
      }
      if (action === 'backup-folder') {
        if (App.AutoBackup) App.AutoBackup.chooseFolder();
        return;
      }
      if (action === 'backup-permission') {
        if (App.AutoBackup) App.AutoBackup.requestLegacyPermission();
        return;
      }
      if (action === 'about') {
        openAbout();
      }
    });
  };

  function loadDemo(layer) {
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
      App.saveQuiet();
      U.closeAllSheets(true);
      App.ui.tab = 'week';
      App.ui.selectedDate = S.todayKey();
      App.renderAll();
      U.toast('Пример плана загружен', 'success', 'sparkles');
    });
  }

  function clearAll(layer) {
    U.confirm({
      title: 'Очистить все данные?',
      message: 'Будут удалены все тренировки, график, история и настройки.',
      detail: 'Это действие нельзя отменить. Перед очисткой можно скачать резервную копию.',
      confirmText: 'Очистить всё',
      danger: true
    }).then(function (ok) {
      if (!ok) return;
      App.state = S.emptyState();
      if (App.AutoBackup && typeof App.AutoBackup.clearBackups === 'function') {
        App.AutoBackup.clearBackups();
      }
      S.save(App.state);
      U.closeAllSheets(true);
      App.ui.tab = 'week';
      App.ui.selectedDate = S.todayKey();
      App.ui.expandedLogs = [];
      App.ui.logTab = 'sessions';
      App.ui.analystTab = 'overview';
      App.ui.analystChat = [];
      App.ui.analystCtx = { topicId: null, exercise: null, lastQuestion: '' };
      App.ui.analystTyping = false;
      App.updateBrand();
      App.renderAll();
      if (App.Onboarding) {
        setTimeout(function () { App.Onboarding.start({ firstRun: true }); }, 230);
      } else {
        U.toast('Данные очищены', 'success', 'trash');
      }
    });
  }

  function requestNotificationPermission() {
    try {
      if (!('Notification' in window)) return Promise.resolve(false);
      if (Notification.permission === 'granted') return Promise.resolve(true);
      if (Notification.permission === 'denied') return Promise.resolve(false);
      var result = Notification.requestPermission();
      return Promise.resolve(result).then(function (permission) {
        return permission === 'granted';
      }).catch(function () { return false; });
    } catch (e) {
      return Promise.resolve(false);
    }
  }

  function installApp() {
    if (App.deferredPrompt) {
      var prompt = App.deferredPrompt;
      App.deferredPrompt = null;
      prompt.prompt();
      prompt.userChoice.then(function (choice) {
        if (choice && choice.outcome === 'accepted') {
          U.toast('Приложение установлено', 'success', 'smartphone');
        }
      }).catch(function () { });
      return;
    }
    var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var standalone = false;
    try {
      standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
    } catch (e) { /* ignore */ }
    var steps = isIOS
      ? '<ol class="steps"><li>Откройте приложение в <b>Safari</b> по HTTPS-ссылке.</li><li>Нажмите кнопку <b>«Поделиться»</b> <span class="install-glyph">□↑</span> в нижней панели.</li><li>Выберите <b>«На экран "Домой"»</b> и нажмите <b>«Добавить»</b>.</li><li>Запустите значок «Мой фитнес» с домашнего экрана — приложение откроется на весь экран и будет работать без интернета.</li></ol>' +
        '<p class="field-hint">На iPhone и iPad приложение ставится прямо из Safari — без App Store, компьютера и Wi-Fi. Если ссылка открыта в другом браузере, скопируйте её в Safari.</p>'
      : '<ol class="steps"><li>Откройте приложение в <b>Chrome</b> по HTTPS-ссылке или установите <b>APK</b> со страницы загрузки.</li><li>В Chrome откройте меню <b>⋮</b> и выберите <b>«Установить приложение»</b> / <b>«Добавить на главный экран»</b>.</li><li>Подтвердите установку — значок появится на домашнем экране.</li></ol>' +
        '<p class="field-hint">Если приложение открыто с компьютера или из файла, установка на телефон недоступна: откройте страницу установки по ссылке.</p>';
    var pageLink = /^https?:$/.test(location.protocol) && !standalone
      ? '<a class="btn btn--soft btn--wide install-page-link" href="download.html">' + U.icon('download', 16) + ' Страница установки: APK и iOS</a>'
      : '';
    U.openSheet({
      kicker: 'Установка',
      title: isIOS ? 'Установка на iPhone и iPad' : 'Установка на телефон',
      subtitle: 'Приложение откроется без адресной строки',
      content: '<div class="install-art">' + U.icon('smartphone', 38) + '</div>' + steps +
        (isIOS ? '<div class="source-note source-note--quiet">' + U.icon('info', 15) + '<span>Для установки на iPhone нужна HTTPS-ссылка: Safari добавляет на домашний экран только защищённые сайты. Локальный адрес с компьютера для этого не подходит.</span></div>' : '') +
        pageLink,
      footer: '<button type="button" class="btn btn--primary btn--wide" data-sheet-close>Понятно</button>'
    });
  }

  function openAbout() {
    U.openSheet({
      kicker: 'О приложении',
      title: 'Мой фитнес',
      content:
        '<div class="about-hero">' + U.icon('dumbbell', 30) + '<div><strong>Планировщик тренировок</strong><span>Недели, суперсеты, проходки и питание</span></div></div>' +
        '<p class="about-text">Приложение помогает вести собственный план: выбирайте дни недели, составляйте тренировки с суперсетами, записывайте повторы в каждом подходе, следите за прогрессом и проходками в жиме, приседе и тяге. В базе 345 иллюстраций упражнений с вариациями: если у упражнения есть варианты, их можно переключать прямо в редакторе. ИИ-ассистент отвечает на вопросы о тренировках и восстановлении: при наличии сети — онлайн через AI Horde, GrexLabs или Pollinations, при сбое — из локальной базы. Он следит за организмом: силовой динамикой, весом тела, сном, энергией и крепатурой. Питание, КБЖУ и дневник еды — в отдельной вкладке «Питание».</p>' +
        '<div class="about-row"><span>Иллюстрации упражнений</span><a href="https://repdb.co/exercises/" target="_blank" rel="noopener noreferrer">Exercise data by RepDB (repdb.co) ↗</a></div>' +
        '<div class="about-row"><span>ИИ-ассистент</span><strong>3 сервиса + локальная база</strong></div>' +
        '<div class="about-row"><span>Трекинг организма</span><strong>вес, сон, энергия, крепатура</strong></div>' +
        '<div class="about-row"><span>Темы</span><strong>светлая и тёмная</strong></div>' +
        '<div class="about-row"><span>Автосохранение</span><strong>Загрузки/MoyFitness (Android)</strong></div>' +
        '<div class="about-row"><span>Версия</span><strong>2.5.0</strong></div>' +
        '<div class="about-row"><span>Хранение данных</span><strong>локально</strong></div>' +
        '<p class="about-legal">Иллюстрации упражнений — Exercise data by RepDB (<a href="https://repdb.co" target="_blank" rel="noopener noreferrer">repdb.co</a>), используются по лицензии RepDB Free Tier. Приложение не связано с RepDB.</p>',
      footer: '<button type="button" class="btn btn--ghost btn--wide" data-sheet-close>Закрыть</button>'
    });
  }

  /* Импорт */
  var MAX_IMPORT_BYTES = 12 * 1024 * 1024;

  function bindImport() {
    var input = document.getElementById('importInput');
    if (!input) return;
    input.addEventListener('change', function () {
      var file = input.files && input.files[0];
      input.value = '';
      if (!file) return;
      if (file.size === 0) {
        U.toast('Файл пустой — выберите резервную копию', 'error');
        return;
      }
      if (file.size > MAX_IMPORT_BYTES) {
        U.toast('Файл слишком большой: максимум 12 МБ', 'error');
        return;
      }
      var reader = new FileReader();
      reader.onerror = function () { U.toast('Не удалось прочитать файл', 'error'); };
      reader.onabort = function () { U.toast('Чтение файла прервано', 'error'); };
      reader.onload = function () {
        if (typeof reader.result !== 'string') {
          U.toast('Не удалось прочитать файл', 'error');
          return;
        }
        var raw;
        try {
          raw = JSON.parse(reader.result);
        } catch (e) {
          U.toast('Файл повреждён: это не JSON', 'error');
          return;
        }
        var imported;
        try {
          imported = S.validateImport(raw);
        } catch (e) {
          U.toast(e && e.name === 'Error' && e.message ? e.message : 'Некорректный файл', 'error');
          return;
        }
        U.confirm({
          title: 'Импортировать данные?',
          message: 'Текущие планы, история и настройки будут заменены.',
          detail: 'В файле: ' + imported.templates.length + ' ' + S.plural(imported.templates.length, 'шаблон', 'шаблона', 'шаблонов') + ' и ' + imported.history.length + ' ' + S.plural(imported.history.length, 'запись', 'записи', 'записей') + ' истории.',
          confirmText: 'Импортировать',
          danger: true
        }).then(function (ok) {
          if (!ok) return;
          applyImportedState(imported);
          U.toast('Данные восстановлены', 'success', 'upload');
        });
      };
      reader.readAsText(file, 'utf-8');
    });
  }

  App.installApp = installApp;
  App.requestNotificationPermission = requestNotificationPermission;
  App.applyImportedState = applyImportedState;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindImport);
  } else {
    bindImport();
  }
})();
