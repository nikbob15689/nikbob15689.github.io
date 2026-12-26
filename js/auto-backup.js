/* Автосохранение на устройстве (Android APK):
   копия в «Загрузки/MoyFitness/MoyFitness-backup.json», внутренний снимок для
   системного резервного копирования Android и восстановление из выбранной папки (SAF). */
(function () {
  'use strict';

  var S = window.Store;
  var U = window.UI;
  var DEBOUNCE_MS = 350;
  var RETRY_MS = 4000;
  var MAX_RETRIES = 2;

  var pendingPayload = null;
  var pendingStateJson = null;
  var timer = 0;
  var retryTimer = 0;
  var retryCount = 0;
  var lastSavedStateJson = '';
  var lastWrite = null;
  var restoredInfo = null;
  var folderBusy = false;

  function getBridge() {
    try { return window.AndroidApp || null; } catch (e) { return null; }
  }

  function isNative() {
    var b = getBridge();
    return !!(b && typeof b.saveAutoBackup === 'function' && typeof b.readAutoBackup === 'function');
  }

  function parseJson(text, fallback) {
    if (typeof text !== 'string' || !text) return fallback;
    try { return JSON.parse(text); } catch (e) { return fallback; }
  }

  function emit() {
    try { document.dispatchEvent(new CustomEvent('autobackup:change')); } catch (e) { /* ignore */ }
  }

  function hasLocalData() {
    try {
      var raw = window.localStorage.getItem(S.KEY);
      if (!raw) return false;
      var parsed = JSON.parse(raw);
      return !!(parsed && parsed.version);
    } catch (e) { return false; }
  }

  function candidateIsValid(c) {
    if (!c || typeof c !== 'object' || typeof c.text !== 'string') return false;
    try {
      S.validateImport(JSON.parse(c.text));
      return true;
    } catch (e) { return false; }
  }

  function readNativeBest() {
    if (!isNative()) return null;
    try {
      var res = parseJson(getBridge().readAutoBackup(), null);
      if (res && res.ok && candidateIsValid(res)) return res;
    } catch (e) { /* ignore */ }
    return null;
  }

  /* Формат автосохранения — тот же JSON, что понимает импорт резервной копии:
     обёртка { app, kind, savedAt, state }, где state — схема fitapp.v1 (v5). */
  function envelope(state) {
    return JSON.stringify({
      app: 'Мой фитнес',
      kind: 'auto-backup',
      schema: S.VERSION,
      savedAt: Date.now(),
      state: state
    });
  }

  function formatWhen(ts) {
    var n = Number(ts) || 0;
    if (!n) return '';
    try {
      var d = new Date(n);
      var now = new Date();
      var pad = function (v) { return (v < 10 ? '0' : '') + v; };
      var time = pad(d.getHours()) + ':' + pad(d.getMinutes());
      if (d.toDateString() === now.toDateString()) return 'сегодня, ' + time;
      return pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear() + ', ' + time;
    } catch (e) { return ''; }
  }

  function clearTimers() {
    if (timer) { clearTimeout(timer); timer = 0; }
    if (retryTimer) { clearTimeout(retryTimer); retryTimer = 0; }
  }

  function clearPending() {
    clearTimers();
    pendingPayload = null;
    pendingStateJson = null;
  }

  /* ------------------------- запись ------------------------- */

  function onStateSaved(state) {
    if (!isNative()) return;
    /* Пока первичное знакомство не завершено, копию не пишем: пустой/демо-план
       не должен затирать прежнее автосохранение пользователя. */
    var ready = !!(state && state.settings && state.settings.onboarded === true);
    if (!ready) {
      clearPending();
      return;
    }
    var stateJson;
    try { stateJson = JSON.stringify(state); } catch (e) { return; }
    if (stateJson === lastSavedStateJson && !pendingPayload) return;
    retryCount = 0;
    if (retryTimer) { clearTimeout(retryTimer); retryTimer = 0; }
    pendingStateJson = stateJson;
    pendingPayload = envelope(state);
    if (timer) clearTimeout(timer);
    timer = setTimeout(function () { timer = 0; flush(); }, DEBOUNCE_MS);
  }

  function flush() {
    clearTimers();
    if (!isNative() || !pendingPayload) return lastWrite;
    var payload = pendingPayload;
    var stateJson = pendingStateJson;
    pendingPayload = null;
    pendingStateJson = null;
    var res;
    try {
      res = parseJson(getBridge().saveAutoBackup(payload), null);
    } catch (e) {
      res = { ok: false, error: String(e && e.message || e) };
    }
    if (!res || typeof res !== 'object') res = { ok: false, error: 'Хранилище не ответило' };
    lastWrite = res;
    if (res.ok) {
      retryCount = 0;
      lastSavedStateJson = stateJson;
    } else {
      lastSavedStateJson = '';
      if (retryCount < MAX_RETRIES) {
        retryCount++;
        pendingPayload = payload;
        pendingStateJson = stateJson;
        retryTimer = setTimeout(function () { retryTimer = 0; flush(); }, RETRY_MS);
      }
    }
    emit();
    return lastWrite;
  }

  function saveNow() {
    if (!isNative()) return { ok: false, error: 'Автосохранение доступно в приложении для Android' };
    var state = window.App && window.App.state;
    if (!state || !state.settings || state.settings.onboarded !== true) {
      return { ok: false, error: 'Сначала завершите знакомство с приложением' };
    }
    var stateJson;
    try { stateJson = JSON.stringify(state); } catch (e) { return { ok: false, error: 'Не удалось подготовить копию' }; }
    clearTimers();
    retryCount = 0;
    pendingStateJson = stateJson;
    pendingPayload = envelope(state);
    return flush();
  }

  /* --------------------- восстановление при запуске --------------------- */

  var origSave = S.save;
  var origLoad = S.load;

  S.save = function (state) {
    var res = origSave.apply(S, arguments);
    if (res && res.ok) onStateSaved(state);
    return res;
  };

  S.load = function () {
    var state = origLoad.apply(S, arguments);
    if (hasLocalData()) return state;
    /* В localStorage данных нет (первый запуск, переустановка, очистка):
       пробуем внутренний снимок (системный Auto Backup) и доступные публичные копии. */
    var cand = readNativeBest();
    if (!cand) return state;
    try {
      var payload = JSON.parse(cand.text);
      var imported = S.validateImport(payload);
      restoredInfo = {
        source: cand.source || '',
        savedAt: Number(cand.savedAt) || Number(payload.savedAt) || 0,
        name: cand.name || ''
      };
      /* Сразу фиксируем восстановленное в localStorage и не перезаписываем копию
         до первого реального изменения данных. */
      try { origSave(imported); } catch (e) { /* ignore */ }
      try { lastSavedStateJson = JSON.stringify(imported); } catch (e2) { /* ignore */ }
      return imported;
    } catch (e) {
      return state;
    }
  };

  /* --------------------- выбор папки и разрешения --------------------- */

  function chooseFolder() {
    if (!isNative() || typeof getBridge().chooseBackupFolder !== 'function') {
      U.toast('Восстановление из папки доступно в приложении для Android', 'error');
      return;
    }
    if (folderBusy) return;
    folderBusy = true;
    try {
      getBridge().chooseBackupFolder();
    } catch (e) {
      folderBusy = false;
      U.toast('Не удалось открыть выбор папки', 'error');
    }
  }

  function requestLegacyPermission() {
    if (!isNative() || typeof getBridge().requestLegacyStorage !== 'function') return;
    try {
      getBridge().requestLegacyStorage();
    } catch (e) {
      U.toast('Не удалось запросить разрешение', 'error');
    }
  }

  /* Полная очистка автосохранений (кнопка «Очистить все данные»):
     внутренний снимок, файлы в Загрузках и в выбранной папке SAF. */
  function clearBackups() {
    clearPending();
    retryCount = 0;
    lastSavedStateJson = '';
    lastWrite = null;
    var ok = true;
    if (isNative() && typeof getBridge().clearAutoBackup === 'function') {
      try {
        var res = parseJson(getBridge().clearAutoBackup(), null);
        ok = !!(res && res.ok);
      } catch (e) { ok = false; }
    }
    emit();
    return ok;
  }

  function onLegacyPermission(granted) {
    var ok = granted === true || granted === 'true';
    if (ok) {
      var res = saveNow();
      if (res && res.ok) {
        U.toast(res.public ? 'Доступ к «Загрузкам» разрешён — копия сохранена в папке MoyFitness' : 'Доступ разрешён, но копия записана только во внутреннюю память', res.public ? 'success' : 'error', 'save');
      } else {
        U.toast(res && res.error ? res.error : 'Не удалось сохранить копию в «Загрузки»', 'error');
      }
    } else {
      U.toast('Разрешение не выдано — копия хранится во внутренней памяти', 'error');
    }
    emit();
  }

  function onFolderPicked(raw) {
    folderBusy = false;
    var res = parseJson(raw, null);
    if (!res) {
      U.toast('Не удалось прочитать ответ выбора папки', 'error');
      emit();
      return;
    }
    if (res.ready) {
      /* Крупный JSON копии забираем из нативного моста отдельным вызовом. */
      var rawCandidate = null;
      try { rawCandidate = getBridge().takeFolderCandidate(); } catch (e0) { rawCandidate = null; }
      res = parseJson(rawCandidate, null);
      if (!res) {
        U.toast('Не удалось получить копию из выбранной папки', 'error');
        emit();
        return;
      }
    }
    if (res.canceled) {
      emit();
      return;
    }
    if (!res.ok) {
      U.toast(res.error || 'Не удалось прочитать выбранную папку', 'error');
      emit();
      return;
    }
    var payload;
    try {
      payload = JSON.parse(res.text);
    } catch (e) {
      U.toast('Резервная копия в папке повреждена', 'error');
      emit();
      return;
    }
    var imported;
    try {
      imported = S.validateImport(payload);
    } catch (e2) {
      U.toast(e2 && e2.message ? e2.message : 'Некорректная резервная копия', 'error');
      emit();
      return;
    }
    var when = Number(res.savedAt) || Number(payload.savedAt) || 0;
    var detail = (res.name ? 'Файл ' + res.name + (when ? ' от ' + formatWhen(when) : '') + '. ' : '') +
      'В копии: ' + imported.templates.length + ' ' + S.plural(imported.templates.length, 'шаблон', 'шаблона', 'шаблонов') +
      ' и ' + imported.history.length + ' ' + S.plural(imported.history.length, 'запись', 'записи', 'записей') + ' истории.';
    U.confirm({
      kicker: 'Автосохранение',
      title: 'Восстановить данные из папки?',
      message: 'Текущие планы, история, питание и настройки будут заменены копией из выбранной папки.',
      detail: detail,
      confirmText: 'Восстановить',
      danger: true
    }).then(function (ok) {
      if (!ok) { emit(); return; }
      var App = window.App;
      if (App && typeof App.applyImportedState === 'function') {
        App.applyImportedState(imported);
      } else if (App) {
        App.state = imported;
        origSave(imported);
        if (App.updateBrand) App.updateBrand();
        if (App.renderAll) App.renderAll();
      }
      /* Сразу сохраняем восстановленные данные в выбранную папку и внутренний снимок. */
      lastSavedStateJson = '';
      var saved = saveNow();
      if (saved && saved.ok) {
        U.toast('Данные восстановлены из папки', 'success', 'check-circle');
      } else {
        U.toast('Данные восстановлены, но копию в папку записать не удалось', 'error');
      }
    });
  }

  /* ------------------------- статус ------------------------- */

  function readInfo() {
    if (!isNative() || typeof getBridge().getBackupInfo !== 'function') return null;
    try { return parseJson(getBridge().getBackupInfo(), null); } catch (e) { return null; }
  }

  function status() {
    var info = readInfo() || {};
    var writeOk = !!(lastWrite && lastWrite.ok);
    var writeErr = lastWrite && lastWrite.ok === false ? String(lastWrite.error || 'Не удалось сохранить копию') : '';
    var savedAt = Math.max(Number(info.lastSavedAt) || 0, writeOk ? Number(lastWrite.savedAt) || 0 : 0);
    var publicAt = Math.max(Number(info.lastPublicAt) || 0, writeOk && lastWrite.public ? Number(lastWrite.savedAt) || 0 : 0);
    var source = (writeOk && lastWrite.source && lastWrite.source !== 'none' ? lastWrite.source : '') || info.lastPublicSource || '';
    var needPermission = typeof info.needPermission === 'boolean' ? info.needPermission : !!(lastWrite && lastWrite.needPermission);
    return {
      available: isNative(),
      error: writeErr,
      pending: !!(pendingPayload || timer || retryTimer),
      savedAt: savedAt,
      publicAt: publicAt,
      source: source || '',
      internalExists: !!info.internalExists,
      internalSavedAt: Number(info.internalSavedAt) || 0,
      safLinked: !!info.safLinked,
      safWritable: !!info.safWritable,
      legacy: !!info.legacy,
      legacyPermission: info.legacyPermission !== false,
      needPermission: needPermission,
      restored: restoredInfo
    };
  }

  /* ------------------------- события ------------------------- */

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') flush();
  });
  window.addEventListener('pagehide', function () { flush(); });

  function onReady() {
    if (restoredInfo) {
      var when = restoredInfo.savedAt ? ' от ' + formatWhen(restoredInfo.savedAt) : '';
      U.toast('Данные восстановлены из автосохранения' + when, 'success', 'save');
    }
    emit();
  }

  window.AutoBackup = {
    isNative: isNative,
    status: status,
    saveNow: saveNow,
    flush: flush,
    chooseFolder: chooseFolder,
    requestLegacyPermission: requestLegacyPermission,
    formatWhen: formatWhen,
    restored: function () { return restoredInfo; },
    clearBackups: clearBackups,
    onFolderPicked: onFolderPicked,
    onLegacyPermission: onLegacyPermission
  };
  if (window.App) window.App.AutoBackup = window.AutoBackup;

  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', onReady);
  } else {
    onReady();
  }
})();
