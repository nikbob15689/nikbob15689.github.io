/* Ранняя загрузка: тема из localStorage, класс js и скрытие splash.
   Вынесено из index.html, чтобы работал строгий CSP без inline-скриптов. */
(function () {
  'use strict';
  try {
    var raw = localStorage.getItem('fitapp.v1');
    var parsed = raw ? JSON.parse(raw) : null;
    var settings = parsed && parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : {};
    var theme = settings.theme || 'light';
    if (theme === 'auto') theme = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme === 'dark' ? 'dark' : 'light');
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'light');
  }
  document.documentElement.classList.add('js');
  setTimeout(function () {
    var splash = document.getElementById('appSplash');
    if (splash) splash.classList.add('is-hidden');
  }, 6000);
})();
