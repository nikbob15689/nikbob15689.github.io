/* Страница установки: показывает текущий URL и строит QR-код.
   Вынесено из download.html, чтобы работал строгий CSP без inline-скриптов. */
(function () {
  'use strict';
  var url = location.href.split('#')[0];
  var block = document.getElementById('qrBlock');
  var box = document.getElementById('qrCode');
  var fallback = document.getElementById('qrFallback');
  var pageUrl = document.getElementById('pageUrl');
  var urlLine = document.getElementById('urlLine');
  if (pageUrl) pageUrl.textContent = url;
  if (urlLine) urlLine.textContent = url;

  if (!/^https?:$/.test(location.protocol) || !block) return;
  block.hidden = false;
  try {
    if (typeof qrcode !== 'function') throw new Error('qrcode library is not loaded');
    var qr = qrcode(0, 'M');
    qr.addData(url);
    qr.make();
    box.innerHTML = qr.createSvgTag({
      cellSize: 5,
      margin: 4,
      alt: 'QR-код: открыть страницу «Мой фитнес» на телефоне'
    });
  } catch (e) {
    box.hidden = true;
    if (fallback) fallback.hidden = false;
  }
})();
