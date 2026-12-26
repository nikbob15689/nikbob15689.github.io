/* UI-хелперы: иконки, шторки, уведомления */
(function () {
  'use strict';

  var ICONS = {
    dumbbell: '<path d="m6.5 6.5 11 11"/><path d="m21 21-1-1"/><path d="m3 3 1 1"/><path d="m18 22 4-4"/><path d="m2 6 4-4"/><path d="m3 10 7-7"/><path d="m14 21 7-7"/>',
    calendar: '<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/>',
    layers: '<path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/>',
    chart: '<path d="M3 3v18h18"/><path d="m7 15 4-4 4 3 5-6"/>',
    notebook: '<path d="M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z"/><path d="M8 7h8M8 11h8M8 15h5"/><path d="M2 6h2M2 10h2M2 14h2M2 18h2"/>',
    settings: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3"/><path d="M1 14h6M9 8h6M17 16h6"/>',
    'chevron-left': '<path d="m15 18-6-6 6-6"/>',
    'chevron-right': '<path d="m9 18 6-6-6-6"/>',
    'chevron-down': '<path d="m6 9 6 6 6-6"/>',
    'chevron-up': '<path d="m18 15-6-6-6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    check: '<path d="m20 6-11 11-5-5"/>',
    'check-circle': '<circle cx="12" cy="12" r="9"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    flame: '<path d="M8.5 14.5A3.5 3.5 0 0 0 12 18a3.5 3.5 0 0 0 3.5-3.5c0-3-3.5-5.5-3.5-8.5 0 2-1.5 3-2.5 4.5-.6.9-1 2-1 4Z"/><path d="M12 18a6 6 0 0 0 6-6c0-3.5-2-6-3-8"/>',
    more: '<circle cx="5" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1" fill="currentColor" stroke="none"/>',
    trash: '<path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/>',
    copy: '<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
    pencil: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    camera: '<path d="M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="4"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m21 15-4.5-4.5L7 20"/>',
    play: '<path d="M7 4.5v15l13-7.5-13-7.5Z" fill="currentColor" stroke="none"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    skip: '<path d="M5 5v14l9-7-9-7Z" fill="currentColor" stroke="none"/><path d="M19 5v14"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 19h16"/>',
    upload: '<path d="M12 21V9"/><path d="m7 14 5-5 5 5"/><path d="M4 5h16"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14-4L3 10"/><path d="M3 5v5h5"/><path d="M4 13a8 8 0 0 0 14 4l3-3"/><path d="M21 19v-5h-5"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7l1-1"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/>',
    trophy: '<path d="M8 21h8M12 17v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0V4Z"/><path d="M7 6H4v2a4 4 0 0 0 4 4M17 6h3v2a4 4 0 0 1-4 4"/>',
    'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6"/>',
    'arrow-left': '<path d="M19 12H5M11 18l-6-6 6-6"/>',
    'arrow-up': '<path d="M12 19V5M6 11l6-6 6 6"/>',
    'arrow-down': '<path d="M12 5v14M18 13l-6 6-6-6"/>',
    'calendar-plus': '<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="M12 13v5M9.5 15.5h5"/>',
    move: '<path d="M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3"/><path d="M2 12h20M12 2v20"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
    alert: '<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/>',
    save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/>',
    sparkles: '<path d="m12 3 1.2 3.4L17 8l-3.8 1.6L12 13l-1.2-3.4L7 8l3.8-1.6L12 3Z"/><path d="m5 15 .7 2.3L8 18l-2.3.7L5 21l-.7-2.3L2 18l2.3-.7L5 15Z"/><path d="m19 13 .7 2.3L22 16l-2.3.7L19 19l-.7-2.3L16 16l2.3-.7L19 13Z"/>',
    'shopping-bag': '<path d="M6 7h12l1 14H5L6 7Z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/><path d="M8 7h8M8 11h6"/>',
    smartphone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18h1.5a2.5 2.5 0 0 0 0-5H13a2 2 0 0 1 0-4h5.5A2.5 2.5 0 0 0 21 9.5C21 5.9 16.9 3 12 3Z"/><circle cx="7.5" cy="10.5" r="1" fill="currentColor" stroke="none"/><circle cx="9.5" cy="6.8" r="1" fill="currentColor" stroke="none"/><circle cx="14" cy="6.2" r="1" fill="currentColor" stroke="none"/>',
    droplet: '<path d="M12 2.7 6.8 8a7.3 7.3 0 1 0 10.4 0L12 2.7Z"/><path d="M9 14a3 3 0 0 0 3 3"/>',
    apple: '<path d="M12 7c-1.5-2-4.5-2.4-6.2-.6C3.6 8.7 4.3 14.6 6.8 19c1.2 2 2.7 2.3 3.7 1.5.9-.7 2.1-.7 3 0 1 .8 2.5.5 3.7-1.5 2.5-4.4 3.2-10.3 1-12.6C16.5 4.6 13.5 5 12 7Z"/><path d="M12 7c.2-2 1.4-3.4 3.4-4"/>',
    coffee: '<path d="M4 8h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8Z"/><path d="M17 9h1.5a2.5 2.5 0 0 1 0 5H17"/><path d="M7 3v2M11 2v3M15 3v2"/>',
    bolt: '<path d="M13 2 4.5 13H11l-1 9 8.5-11H12l1-9Z"/>',
    heart: '<path d="M20.8 5.6a5.4 5.4 0 0 0-7.7 0L12 6.7l-1.1-1.1a5.4 5.4 0 0 0-7.7 7.7L12 22l8.8-8.7a5.4 5.4 0 0 0 0-7.7Z"/>',
    scale: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 9a4 4 0 0 0 8 0"/><path d="M12 9 9.5 6.5"/>',
    timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2"/><path d="M9 2h6"/>',
    message: '<path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.6L3 21l1.9-5.6A8.5 8.5 0 1 1 21 11.5Z"/><path d="M8 10h8M8 14h5"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    salad: '<path d="M4 13h16a8 8 0 0 1-16 0Z"/><path d="M7 13c0-3 2-5 5-5s5 2 5 5"/><path d="M12 8c1.5-2 3.5-3 5.5-2.5M12 8c-1-2-3-3-5-2.5"/><path d="M8 21h8"/>',
    activity: '<path d="M3 12h4l2.5-7 5 14L17 12h4"/>',
    'trending-up': '<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    grip: '<circle cx="9" cy="6" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="6" r="1" fill="currentColor" stroke="none"/><circle cx="9" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="9" cy="18" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="18" r="1" fill="currentColor" stroke="none"/>'
  };

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function icon(name, size, cls) {
    var body = ICONS[name] || ICONS.info;
    return '<svg class="icon ' + (cls || '') + '" width="' + (size || 20) + '" height="' + (size || 20) +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
  }

  var scrollLocks = 0;

  function lockScroll() {
    scrollLocks++;
    document.documentElement.classList.add('is-locked');
  }

  function unlockScroll() {
    scrollLocks = Math.max(0, scrollLocks - 1);
    if (!scrollLocks) document.documentElement.classList.remove('is-locked');
  }

  var sheetRoot = null;
  function root() {
    if (!sheetRoot) sheetRoot = document.getElementById('sheetRoot');
    return sheetRoot;
  }

  function topSheet() {
    var layers = root().querySelectorAll('.sheet-layer');
    return layers.length ? layers[layers.length - 1] : null;
  }

  function openSheet(opts) {
    opts = opts || {};
    var layer = document.createElement('div');
    layer.className = 'sheet-layer' + (opts.full ? ' sheet-layer--full' : '');
    layer.innerHTML =
      '<div class="sheet-backdrop" data-sheet-backdrop></div>' +
      '<section class="sheet' + (opts.full ? ' sheet--full' : '') + (opts.className ? ' ' + opts.className : '') + '" role="dialog" aria-modal="true" tabindex="-1">' +
      '<div class="sheet__handle" aria-hidden="true"></div>' +
      '<header class="sheet__head">' +
      '<div class="sheet__heading"><span class="sheet__kicker">' + esc(opts.kicker || '') + '</span>' +
      '<h2 class="sheet__title">' + esc(opts.title || '') + '</h2>' +
      (opts.subtitle ? '<p class="sheet__subtitle">' + esc(opts.subtitle) + '</p>' : '') +
      '</div>' +
      '<button type="button" class="icon-btn sheet__close" data-sheet-close aria-label="Закрыть">' + icon('x', 20) + '</button>' +
      '</header>' +
      '<div class="sheet__body"></div>' +
      '<footer class="sheet__footer" hidden></footer>' +
      '</section>';

    layer._onBeforeClose = opts.onBeforeClose || null;
    layer._onClosed = opts.onClosed || null;
    layer._dismissible = opts.dismissible !== false;
    var body = layer.querySelector('.sheet__body');
    if (opts.content) body.innerHTML = opts.content;
    if (opts.footer) {
      var footer = layer.querySelector('.sheet__footer');
      footer.hidden = false;
      footer.innerHTML = opts.footer;
    }
    layer.querySelector('[data-sheet-backdrop]').addEventListener('click', function () {
      if (layer._dismissible) closeSheet(layer);
    });
    layer.addEventListener('click', function (ev) {
      if (ev.target.closest('[data-sheet-close]')) closeSheet(layer);
    });

    layer._prevFocus = document.activeElement;
    root().appendChild(layer);
    lockScroll();
    requestAnimationFrame(function () {
      layer.classList.add('is-open');
    });
    setTimeout(function () {
      if (!layer._focusSet) {
        var first = layer.querySelector('input:not([type=hidden]), textarea, select, .sheet__body button, .sheet__footer button');
        var panel = layer.querySelector('.sheet');
        if (first && first.offsetParent !== null) {
          first.focus({ preventScroll: true });
          if (first.tagName === 'INPUT' && first.type === 'text') first.setSelectionRange(first.value.length, first.value.length);
        } else {
          panel.focus({ preventScroll: true });
        }
      }
    }, 120);
    return layer;
  }

  function setSheet(layer, opts) {
    if (!layer) return;
    opts = opts || {};
    if (opts.kicker != null) layer.querySelector('.sheet__kicker').textContent = opts.kicker;
    if (opts.title != null) layer.querySelector('.sheet__title').textContent = opts.title;
    var sub = layer.querySelector('.sheet__subtitle');
    if (opts.subtitle != null) {
      if (!sub) {
        sub = document.createElement('p');
        sub.className = 'sheet__subtitle';
        layer.querySelector('.sheet__heading').appendChild(sub);
      }
      sub.textContent = opts.subtitle;
    }
    if (opts.content != null) layer.querySelector('.sheet__body').innerHTML = opts.content;
    if (opts.footer != null) {
      var footer = layer.querySelector('.sheet__footer');
      if (!opts.footer) {
        footer.hidden = true;
        footer.innerHTML = '';
      } else {
        footer.hidden = false;
        footer.innerHTML = opts.footer;
      }
    }
    if (opts.onBeforeClose !== undefined) layer._onBeforeClose = opts.onBeforeClose;
  }

  function closeSheet(layer, opts) {
    layer = layer || topSheet();
    if (!layer || layer._closed || layer.classList.contains('is-closing')) return;
    var proceed = function (ok) {
      if (!ok || layer._closed) return;
      layer._closed = true;
      layer.classList.add('is-closing');
      layer.classList.remove('is-open');
      unlockScroll();
      var prev = layer._prevFocus;
      if (prev && prev.focus) {
        try { prev.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
      }
      setTimeout(function () {
        if (layer.parentNode) layer.parentNode.removeChild(layer);
        if (layer._onClosed) layer._onClosed();
      }, 190);
    };
    if (!opts || !opts.force) {
      if (layer._onBeforeClose) {
        var result;
        try { result = layer._onBeforeClose(); } catch (e) { result = true; }
        if (result && typeof result.then === 'function') {
          result.then(proceed).catch(function () { });
        } else {
          proceed(result !== false);
        }
      } else {
        proceed(true);
      }
    } else {
      proceed(true);
    }
  }

  function closeAllSheets(force) {
    root().querySelectorAll('.sheet-layer').forEach(function (layer) {
      closeSheet(layer, { force: force !== false });
    });
  }

  var toastRoot = null;
  function toast(message, type, iconName) {
    if (!toastRoot) toastRoot = document.getElementById('toastRoot');
    while (toastRoot.children.length > 2) toastRoot.removeChild(toastRoot.firstChild);
    var el = document.createElement('div');
    el.className = 'toast' + (type === 'error' ? ' toast--error' : '') + (type === 'success' ? ' toast--success' : '');
    el.setAttribute('role', 'status');
    el.innerHTML = icon(iconName || (type === 'error' ? 'alert' : type === 'success' ? 'check-circle' : 'info'), 18) +
      '<span>' + esc(message) + '</span>';
    toastRoot.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('is-shown'); });
    setTimeout(function () {
      el.classList.remove('is-shown');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 260);
    }, 2700);
  }

  function confirm(opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      var settled = false;
      var layer = openSheet({
        className: 'sheet--dialog',
        kicker: opts.kicker || 'Подтверждение',
        title: opts.title || 'Вы уверены?',
        subtitle: opts.message || '',
        content: '<div class="dialog-symbol ' + (opts.danger ? 'is-danger' : '') + '">' +
          icon(opts.danger ? 'alert' : 'info', 26) + '</div>' +
          (opts.detail ? '<p class="dialog-detail">' + esc(opts.detail) + '</p>' : ''),
        footer: '<div class="btn-row">' +
          '<button type="button" class="btn btn--ghost" data-confirm-cancel>' + esc(opts.cancelText || 'Отмена') + '</button>' +
          '<button type="button" class="btn ' + (opts.danger ? 'btn--danger' : 'btn--primary') + '" data-confirm-ok>' + esc(opts.confirmText || 'Подтвердить') + '</button>' +
          '</div>',
        onBeforeClose: function () {
          if (!settled) { settled = true; resolve(false); }
          return true;
        }
      });
      layer.querySelector('[data-confirm-cancel]').addEventListener('click', function () {
        if (!settled) { settled = true; resolve(false); }
        closeSheet(layer, { force: true });
      });
      layer.querySelector('[data-confirm-ok]').addEventListener('click', function () {
        if (!settled) { settled = true; resolve(true); }
        closeSheet(layer, { force: true });
      });
    });
  }

  function actionSheet(opts) {
    opts = opts || {};
    var actions = opts.actions || [];
    var content = '<div class="action-list">' + actions.map(function (a, i) {
      return '<button type="button" class="action-item' + (a.danger ? ' is-danger' : '') + (a.disabled ? ' is-disabled' : '') + '" data-action-index="' + i + '"' + (a.disabled ? ' disabled' : '') + '>' +
        '<span class="action-item__icon">' + icon(a.icon || 'arrow-right', 20) + '</span>' +
        '<span class="action-item__text"><strong>' + esc(a.label) + '</strong>' + (a.hint ? '<small>' + esc(a.hint) + '</small>' : '') + '</span>' +
        (a.value ? '<span class="action-item__value">' + esc(a.value) + '</span>' : icon('chevron-right', 18)) +
        '</button>';
    }).join('') + '</div>';
    var layer = openSheet({
      className: 'sheet--actions',
      kicker: opts.kicker || '',
      title: opts.title || 'Действия',
      subtitle: opts.subtitle || '',
      content: content
    });
    layer.querySelectorAll('[data-action-index]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var action = actions[Number(btn.getAttribute('data-action-index'))];
        closeSheet(layer, { force: true });
        if (action && typeof action.onClick === 'function') {
          setTimeout(function () { action.onClick(); }, 140);
        }
      });
    });
    return layer;
  }

  document.addEventListener('keydown', function (e) {
    var layer = topSheet();
    if (!layer) return;
    if (e.key === 'Escape') {
      if (layer._dismissible) {
        e.preventDefault();
        closeSheet(layer);
      }
    }
    if (e.key === 'Tab') {
      var nodes = Array.prototype.slice.call(layer.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]):not([type=hidden]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )).filter(function (n) { return n.offsetParent !== null; });
      if (!nodes.length) return;
      var first = nodes[0];
      var last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus();
      }
    }
  });

  function compressImage(file, maxSide, quality) {
    maxSide = maxSide || 520;
    quality = quality || 0.82;
    return new Promise(function (resolve, reject) {
      if (!file || !/^image\//.test(file.type)) return reject(new Error('Это не изображение'));
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error('Не удалось прочитать файл')); };
      reader.onload = function () {
        var img = new Image();
        img.onerror = function () { reject(new Error('Не удалось открыть изображение')); };
        img.onload = function () {
          var ratio = Math.min(1, maxSide / Math.max(img.width, img.height));
          var w = Math.max(1, Math.round(img.width * ratio));
          var h = Math.max(1, Math.round(img.height * ratio));
          var canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          var ctx = canvas.getContext('2d');
          ctx.fillStyle = '#120C1D';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          try {
            resolve(canvas.toDataURL('image/jpeg', quality));
          } catch (e) {
            reject(new Error('Не удалось сжать изображение'));
          }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function download(filename, text, type) {
    var blob = new Blob([text], { type: type || 'application/json;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      URL.revokeObjectURL(url);
      if (a.parentNode) a.parentNode.removeChild(a);
    }, 600);
  }

  var audioCtx = null;
  function beep(freq, duration) {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq || 880;
      gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.08, audioCtx.currentTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + (duration || 0.18));
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + (duration || 0.2));
    } catch (e) { /* ignore */ }
  }

  function vibrate(pattern) {
    try {
      if (navigator.vibrate) navigator.vibrate(pattern || 18);
    } catch (e) { /* ignore */ }
  }

  function notify(title, body, tag) {
    try {
      if (!('Notification' in window) || Notification.permission !== 'granted') return;
      var options = {
        body: body || '',
        tag: tag || 'fit-app',
        icon: './icons/icon-192.png',
        badge: './icons/favicon-32.png',
        vibrate: [80, 50, 80],
        data: { url: './?tab=week' }
      };
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.ready.then(function (reg) {
          return reg.showNotification(title || 'Мой фитнес', options);
        }).catch(function () { /* ignore */ });
      } else {
        new Notification(title || 'Мой фитнес', options);
      }
    } catch (e) { /* ignore */ }
  }

  function confetti() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var colors = ['#C4A1FF', '#DCC8FF', '#E08CFF', '#8F8BFF', '#D39BD8', '#A6B3FF'];
    var layer = document.createElement('div');
    layer.className = 'confetti-layer';
    for (var i = 0; i < 26; i++) {
      var p = document.createElement('i');
      p.style.left = (12 + Math.random() * 76) + '%';
      p.style.background = colors[i % colors.length];
      p.style.setProperty('--dx', (Math.random() * 240 - 120).toFixed(0) + 'px');
      p.style.setProperty('--rot', (Math.random() * 720 - 360).toFixed(0) + 'deg');
      p.style.animationDelay = (Math.random() * 0.18).toFixed(2) + 's';
      p.style.width = (5 + Math.random() * 6).toFixed(0) + 'px';
      p.style.height = (8 + Math.random() * 8).toFixed(0) + 'px';
      layer.appendChild(p);
    }
    document.body.appendChild(layer);
    setTimeout(function () { if (layer.parentNode) layer.parentNode.removeChild(layer); }, 1800);
  }

  window.UI = {
    icon: icon,
    esc: esc,
    openSheet: openSheet,
    setSheet: setSheet,
    closeSheet: closeSheet,
    closeAllSheets: closeAllSheets,
    topSheet: topSheet,
    toast: toast,
    confirm: confirm,
    actionSheet: actionSheet,
    compressImage: compressImage,
    download: download,
    beep: beep,
    vibrate: vibrate,
    notify: notify,
    confetti: confetti
  };
})();
