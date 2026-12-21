/* Редакторы тренировок, упражнений и базы */
(function () {
  'use strict';

  var App = window.App;
  var S = window.Store;
  var U = window.UI;
  var esc = U.esc;

  App.actions = App.actions || {};

  function nextColor() {
    var used = App.state.templates.map(function (t) { return t.color; });
    var free = S.COLORS.filter(function (c) { return used.indexOf(c.value) === -1; });
    return (free[0] || S.COLORS[App.state.templates.length % S.COLORS.length]).value;
  }

  /* ------------------------------------------------------------------ */
  /* Меню шаблона                                                       */
  /* ------------------------------------------------------------------ */

  App.actions['template-menu'] = function (el) {
    App.openTemplateMenu(el.getAttribute('data-id'));
  };

  App.openTemplateMenu = function (id) {
    var state = App.state;
    var t = S.getTemplate(state, id);
    if (!t) return;
    var index = state.templates.indexOf(t);
    var inSchedule = state.schedule.filter(function (x) { return x === t.id; }).length;
    var actions = [
      {
        icon: 'pencil',
        label: 'Редактировать',
        hint: 'Упражнения и параметры',
        onClick: function () { App.openTemplateEditor(t.id); }
      },
      {
        icon: 'copy',
        label: 'Дублировать',
        hint: 'Создать копию шаблона',
        onClick: function () { duplicateTemplate(t.id); }
      },
      {
        icon: 'calendar',
        label: 'Поставить в график',
        hint: inSchedule ? 'Уже стоит: ' + App.weekdaysForTemplate(t.id).join(', ') : 'Выбрать дни недели',
        onClick: function () { App.openScheduleEditor(); }
      }
    ];
    if (index > 0) {
      actions.push({
        icon: 'arrow-up',
        label: 'Переместить выше',
        onClick: function () { moveTemplate(t.id, -1); }
      });
    }
    if (index < state.templates.length - 1) {
      actions.push({
        icon: 'arrow-down',
        label: 'Переместить ниже',
        onClick: function () { moveTemplate(t.id, 1); }
      });
    }
    actions.push({
      icon: 'trash',
      label: 'Удалить тренировку',
      hint: inSchedule ? 'Используется в графике: ' + App.weekdaysForTemplate(t.id).join(', ') : 'Удалить шаблон',
      danger: true,
      onClick: function () { deleteTemplate(t.id); }
    });
    U.actionSheet({
      kicker: 'Тренировка',
      title: t.name,
      subtitle: App.templateSummary(t),
      actions: actions
    });
  };

  function duplicateTemplate(id) {
    var t = S.getTemplate(App.state, id);
    if (!t) return;
    var copy = S.clone(t);
    copy.id = S.uid('tpl');
    copy.name = t.name + ' (копия)';
    copy.exercises = copy.exercises.map(function (ex) {
      ex.id = S.uid('ex');
      return ex;
    });
    var index = App.state.templates.indexOf(t);
    App.state.templates.splice(index + 1, 0, copy);
    App.persist();
    U.toast('Копия создана', 'success', 'copy');
  }

  function moveTemplate(id, dir) {
    var arr = App.state.templates;
    var i = arr.findIndex(function (t) { return t.id === id; });
    var j = i + dir;
    if (i < 0 || j < 0 || j >= arr.length) return;
    var tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
    App.persist();
  }

  function deleteTemplate(id) {
    var t = S.getTemplate(App.state, id);
    if (!t) return;
    var inSchedule = App.state.schedule.some(function (x) { return x === id; });
    U.confirm({
      title: 'Удалить «' + t.name + '»?',
      message: 'Шаблон исчезнет из плана.',
      detail: inSchedule ? 'В расписании эти дни станут днями отдыха. История тренировок сохранится.' : 'История тренировок сохранится.',
      confirmText: 'Удалить',
      danger: true
    }).then(function (ok) {
      if (!ok) return;
      App.state.templates = App.state.templates.filter(function (x) { return x.id !== id; });
      App.state.schedule = App.state.schedule.map(function (x) { return x === id ? null : x; });
      Object.keys(App.state.overrides).forEach(function (key) {
        var o = App.state.overrides[key];
        if (o && o.templateId === id) App.state.overrides[key] = { templateId: null };
      });
      App.persist();
      U.toast('Тренировка удалена', 'success', 'trash');
    });
  }

  /* ------------------------------------------------------------------ */
  /* Редактор шаблона                                                    */
  /* ------------------------------------------------------------------ */

  App.actions['template-edit'] = function (el) {
    App.openTemplateEditor(el.getAttribute('data-id'));
  };

  App.openTemplateEditor = function (id) {
    var existing = id ? S.getTemplate(App.state, id) : null;
    var isNew = !existing;
    var draft = existing ? S.clone(existing) : {
      id: S.uid('tpl'),
      name: '',
      note: '',
      color: nextColor(),
      exercises: []
    };
    var initial = JSON.stringify(draft);
    var saved = false;

    var layer = U.openSheet({
      full: true,
      className: 'sheet--editor',
      kicker: isNew ? 'Новый шаблон' : 'Редактирование',
      title: isNew ? 'Создать тренировку' : 'Изменить тренировку',
      subtitle: isNew ? 'Соберите упражнения, подходы и повторения' : draft.name,
      content: '',
      footer: '<button type="button" class="btn btn--primary btn--wide" data-te="save">' + U.icon('save', 17) + ' Сохранить тренировку</button>',
      onBeforeClose: function () {
        if (saved || JSON.stringify(draft) === initial) return true;
        return U.confirm({
          title: 'Выйти без сохранения?',
          message: 'Изменения в тренировке не сохранятся.',
          confirmText: 'Выйти',
          cancelText: 'Продолжить редактирование'
        }).then(function (ok) {
          if (ok) saved = true;
          return ok;
        });
      }
    });

    function render() {
      U.setSheet(layer, {
        title: isNew ? 'Создать тренировку' : 'Изменить тренировку',
        subtitle: draft.name || (isNew ? 'Соберите упражнения, подходы и повторения' : ''),
        content: templateEditorContent(draft),
        footer: '<button type="button" class="btn btn--primary btn--wide" data-te="save">' + U.icon('save', 17) + ' Сохранить тренировку</button>'
      });
    }

    render();

    layer.addEventListener('input', function (ev) {
      var t = ev.target;
      if (t.id === 'te-name') {
        draft.name = t.value;
        var titleEl = layer.querySelector('.sheet__title');
        if (titleEl) titleEl.textContent = isNew ? 'Создать тренировку' : 'Изменить тренировку';
      } else if (t.id === 'te-note') {
        draft.note = t.value;
      }
    });

    layer.addEventListener('click', function (ev) {
      var color = ev.target.closest('[data-te-color]');
      if (color) {
        draft.color = color.getAttribute('data-te-color');
        layer.querySelectorAll('[data-te-color]').forEach(function (b) {
          b.classList.toggle('is-active', b.getAttribute('data-te-color') === draft.color);
        });
        return;
      }
      if (ev.target.closest('[data-te="save"]')) {
        saveTemplate();
        return;
      }
      if (ev.target.closest('[data-te="add"]')) {
        openExerciseSheet(null);
        return;
      }
      var editBtn = ev.target.closest('[data-te="edit-ex"]');
      if (editBtn) {
        var ex = findExercise(editBtn.getAttribute('data-ex-id'));
        if (ex) openExerciseSheet(ex);
        return;
      }
      var menuBtn = ev.target.closest('[data-te="ex-menu"]');
      if (menuBtn) {
        openExerciseMenu(menuBtn.getAttribute('data-ex-id'));
        return;
      }
      var ssBreak = ev.target.closest('[data-te="ss-break"]');
      if (ssBreak) {
        breakSuperset(ssBreak.getAttribute('data-ss'));
      }
    });

    function findExercise(exId) {
      return draft.exercises.filter(function (x) { return x.id === exId; })[0] || null;
    }

    function linkSuperset(index, otherIndex) {
      var a = draft.exercises[index];
      var b = draft.exercises[otherIndex];
      if (!a || !b) return;
      var gid = a.superset || b.superset || S.uid('ss');
      a.superset = gid;
      b.superset = gid;
      S.normalizeSupersets(draft.exercises);
      render();
      U.toast('Суперсет создан · отдых после круга', 'success', 'repeat');
    }

    function breakSuperset(gid) {
      if (!gid) return;
      draft.exercises.forEach(function (ex) {
        if (ex.superset === gid) ex.superset = '';
      });
      render();
      U.toast('Суперсет расформирован', 'success', 'repeat');
    }

    function openExerciseMenu(exId) {
      var ex = findExercise(exId);
      if (!ex) return;
      var index = draft.exercises.indexOf(ex);
      var actions = [
        {
          icon: 'pencil',
          label: 'Редактировать',
          onClick: function () { openExerciseSheet(ex); }
        },
        {
          icon: 'copy',
          label: 'Дублировать',
          onClick: function () {
            var copy = S.clone(ex);
            copy.id = S.uid('ex');
            copy.name = ex.name + ' (копия)';
            copy.superset = '';
            draft.exercises.splice(index + 1, 0, copy);
            S.normalizeSupersets(draft.exercises);
            render();
          }
        }
      ];
      if (ex.superset) {
        actions.push({
          icon: 'x',
          label: 'Убрать из суперсета',
          onClick: function () {
            ex.superset = '';
            S.normalizeSupersets(draft.exercises);
            render();
            U.toast('Упражнение выведено из суперсета', 'success', 'repeat');
          }
        });
      } else {
        var prev = index > 0 ? draft.exercises[index - 1] : null;
        var next = index < draft.exercises.length - 1 ? draft.exercises[index + 1] : null;
        if (prev) {
          actions.push({
            icon: 'repeat',
            label: 'Суперсет с предыдущим',
            hint: prev.name,
            onClick: function () { linkSuperset(index, index - 1); }
          });
        }
        if (next) {
          actions.push({
            icon: 'repeat',
            label: 'Суперсет со следующим',
            hint: next.name,
            onClick: function () { linkSuperset(index, index + 1); }
          });
        }
      }
      if (index > 0) actions.push({
        icon: 'arrow-up', label: 'Выше', onClick: function () {
          var tmp = draft.exercises[index - 1];
          draft.exercises[index - 1] = draft.exercises[index];
          draft.exercises[index] = tmp;
          render();
        }
      });
      if (index < draft.exercises.length - 1) actions.push({
        icon: 'arrow-down', label: 'Ниже', onClick: function () {
          var tmp = draft.exercises[index + 1];
          draft.exercises[index + 1] = draft.exercises[index];
          draft.exercises[index] = tmp;
          render();
        }
      });
      actions.push({
        icon: 'trash',
        label: 'Удалить упражнение',
        danger: true,
        onClick: function () {
          U.confirm({
            title: 'Удалить упражнение?',
            message: ex.name,
            confirmText: 'Удалить',
            danger: true
          }).then(function (ok) {
            if (!ok) return;
            draft.exercises = draft.exercises.filter(function (x) { return x.id !== ex.id; });
            render();
          });
        }
      });
      U.actionSheet({ kicker: 'Упражнение', title: ex.name, actions: actions });
    }

    function openExerciseSheet(ex) {
      App.openExerciseEditor(ex, function (updated) {
        var found = findExercise(updated.id);
        if (found) {
          updated.superset = found.superset || '';
          var idx = draft.exercises.indexOf(found);
          draft.exercises[idx] = updated;
        } else {
          updated.superset = '';
          draft.exercises.push(updated);
        }
        S.normalizeSupersets(draft.exercises);
        render();
      });
    }

    function saveTemplate() {
      var name = String(draft.name || '').trim();
      if (!name) {
        U.toast('Введите название тренировки', 'error');
        var nameInput = layer.querySelector('#te-name');
        if (nameInput) nameInput.focus();
        return;
      }
      if (!draft.exercises.length) {
        U.toast('Добавьте хотя бы одно упражнение', 'error');
        return;
      }
      draft.name = name;
      draft.note = String(draft.note || '').trim();
      var normalized = S.normalizeTemplate(draft);
      normalized.id = draft.id;
      if (isNew) {
        App.state.templates.push(normalized);
      } else {
        var idx = App.state.templates.findIndex(function (t) { return t.id === existing.id; });
        if (idx > -1) App.state.templates[idx] = normalized;
        else App.state.templates.push(normalized);
      }
      saved = true;
      App.persist();
      U.closeSheet(layer, { force: true });
      U.toast(isNew ? 'Тренировка создана' : 'План обновлён', 'success', 'check-circle');
    }
  };

  function templateEditorContent(draft) {
    var colors = S.COLORS.map(function (c) {
      return '<button type="button" class="color-dot' + (c.value === draft.color ? ' is-active' : '') + '" style="--swatch:' + c.value + '" data-te-color="' + c.value + '" aria-label="' + esc(c.name) + '"></button>';
    }).join('');

    var groups = S.supersetGroups(draft.exercises);
    var groupByIndex = {};
    groups.forEach(function (g) {
      g.indexes.forEach(function (idx) { groupByIndex[idx] = g; });
    });
    var letters = ['А', 'Б', 'В', 'Г', 'Д'];

    var rows = '';
    var openGroup = '';
    draft.exercises.forEach(function (ex, i) {
      var group = groupByIndex[i];
      if (group && group.id !== openGroup) {
        if (openGroup) rows += '</div>';
        rows += '<div class="editor-ss">' +
          '<div class="editor-ss__head">' +
          '<span class="editor-ss__badge">' + U.icon('repeat', 12) + ' Суперсет</span>' +
          '<span class="editor-ss__meta">' + group.exercises.length + ' ' + S.plural(group.exercises.length, 'упражнение', 'упражнения', 'упражнений') + ' · отдых после круга</span>' +
          '<button type="button" class="text-btn text-btn--muted" data-te="ss-break" data-ss="' + esc(group.id) + '">Разъединить</button>' +
          '</div>';
        openGroup = group.id;
      } else if (!group && openGroup) {
        rows += '</div>';
        openGroup = '';
      }
      var position = group ? group.indexes.indexOf(i) : -1;
      var label = group ? (letters[position] || String(position + 1)) : String(i + 1);
      rows += '<div class="editor-ex' + (group ? ' editor-ex--ss' : '') + '">' +
        '<button type="button" class="editor-ex__main" data-te="edit-ex" data-ex-id="' + ex.id + '">' +
        App.thumb(ex.image, ex.name, 'thumb--xs') +
        '<span class="editor-ex__text"><strong>' + esc(ex.name) + '</strong>' +
        '<small>' + (ex.sets || 3) + ' × ' + esc(ex.reps || '10') + (ex.weight ? ' · ' + esc(ex.weight) + ' кг' : '') + '</small></span>' +
        '</button>' +
        '<span class="editor-ex__num' + (group ? ' editor-ex__num--ss' : '') + '">' + label + '</span>' +
        '<button type="button" class="icon-btn icon-btn--sm" data-te="ex-menu" data-ex-id="' + ex.id + '" aria-label="Меню упражнения">' + U.icon('more', 18) + '</button>' +
        '</div>';
    });
    if (openGroup) rows += '</div>';

    var sets = draft.exercises.reduce(function (s, e) { return s + (Number(e.sets) || 0); }, 0);
    var minutes = S.estimateMinutes({ exercises: draft.exercises });
    var ssCount = groups.length;

    return '<div class="editor-form">' +
      '<div class="field"><label for="te-name">Название</label>' +
      '<input class="input input--lg" id="te-name" maxlength="50" placeholder="Например: Грудь и трицепс" value="' + esc(draft.name) + '" autocomplete="off"></div>' +
      '<div class="field"><label for="te-note">Подпись <span class="label-optional">необязательно</span></label>' +
      '<input class="input" id="te-note" maxlength="70" placeholder="Например: база · грудь и руки" value="' + esc(draft.note) + '" autocomplete="off"></div>' +
      '<div class="field"><span class="field-label">Цвет</span><div class="color-row">' + colors + '</div></div>' +
      '<div class="editor-section-head"><h3>Упражнения</h3><span class="pill pill--soft">' + draft.exercises.length + '</span></div>' +
      (ssCount ? '<p class="editor-ss-note">' + U.icon('repeat', 13) + ' Суперсет: подходы выполняются по кругу, отдых — после последнего упражнения круга.</p>' : '') +
      (draft.exercises.length
        ? '<div class="editor-list">' + rows + '</div>'
        : '<div class="editor-empty">' + U.icon('dumbbell', 24) + '<p>Пока пусто. Добавьте первое упражнение — фото подберётся по названию.</p></div>') +
      '<button type="button" class="add-exercise-btn" data-te="add">' + U.icon('plus', 18) + '<span><strong>Добавить упражнение</strong><small>Из базы с фото или своё</small></span></button>' +
      '<p class="editor-ss-hint">' + U.icon('info', 12) + ' Меню ⋯ упражнения → «Суперсет с предыдущим / следующим».</p>' +
      '<div class="editor-summary"><span>' + sets + ' ' + S.plural(sets, 'подход', 'подхода', 'подходов') + '</span><i></i><span>≈ ' + minutes + ' мин</span><i></i><span>' + S.exerciseCountLabel(draft.exercises.length) + (ssCount ? ' · ' + ssCount + ' ' + S.plural(ssCount, 'суперсет', 'суперсета', 'суперсетов') : '') + '</span></div>' +
      '</div>';
  }

  /* ------------------------------------------------------------------ */
  /* Редактор упражнения                                                 */
  /* ------------------------------------------------------------------ */

  App.openExerciseEditor = function (exercise, onSave) {
    var isNew = !exercise;
    var draft = exercise ? S.clone(exercise) : {
      id: S.uid('ex'),
      name: '',
      image: '',
      source: '',
      sets: 3,
      reps: '10',
      weight: '',
      note: ''
    };
    if (!draft.source && draft.image) {
      draft.source = S.catalogByName(draft.name) && S.catalogByName(draft.name).image === draft.image ? 'site' : 'custom';
    }
    var suggestions = [];
    var variationList = [];
    var saved = false;
    var initial = JSON.stringify(draft);

    var layer = U.openSheet({
      full: true,
      className: 'sheet--exercise',
      kicker: isNew ? 'Новое упражнение' : 'Редактирование',
      title: isNew ? 'Добавить упражнение' : 'Упражнение',
      subtitle: 'Фото подбирается автоматически по названию',
      content: '',
      footer: '<button type="button" class="btn btn--primary btn--wide" data-ex="save">' + U.icon('check', 18) + ' Готово</button>',
      onBeforeClose: function () {
        if (saved || JSON.stringify(draft) === initial) return true;
        return U.confirm({
          title: 'Закрыть без сохранения?',
          message: 'Изменения упражнения не будут сохранены.',
          confirmText: 'Закрыть',
          cancelText: 'Продолжить'
        }).then(function (ok) { if (ok) saved = true; return ok; });
      }
    });

    function photoHtml() {
      var match = S.catalogByName(draft.name);
      var status;
      if (draft.source === 'custom' && draft.image) {
        status = '<span class="photo-source"><span class="dot dot--accent"></span> Своё фото</span>';
      } else if (draft.image) {
        var prov = match ? esc(match.provider || 'RepDB') : 'RepDB';
        if (match && /^https?:\/\//i.test(match.page || '')) {
          prov = '<a href="' + esc(match.page) + '" target="_blank" rel="noopener noreferrer">' + prov + '</a>';
          prov = 'Фото с ' + prov;
        } else if (!match || /^https?:\/\//i.test(match.page || '')) {
          prov = 'Фото с ' + prov;
        }
        status = '<span class="photo-source"><span class="dot dot--accent"></span> ' + prov + '</span>';
      } else if (draft.source === 'none') {
        status = '<span class="photo-source is-muted">Фото отключено</span>';
      } else if (match) {
        status = '<span class="photo-source is-muted">Фото подберётся автоматически</span>';
      } else {
        status = '<span class="photo-source is-muted">Можно добавить своё фото</span>';
      }
      return '<div class="photo-card">' +
        '<div class="photo-card__img">' + (draft.image
          ? '<img src="' + esc(draft.image) + '" alt="' + esc(draft.name) + '">'
          : '') + '<span class="photo-card__ph">' + U.icon('image', 30) + '</span></div>' +
        '<div class="photo-card__side">' + status +
        '<div class="photo-card__buttons">' +
        '<button type="button" class="btn btn--tiny btn--soft" data-ex="upload">' + U.icon('camera', 14) + ' Загрузить</button>' +
        (draft.image ? '<button type="button" class="text-btn text-btn--danger" data-ex="remove-photo">Убрать</button>' : '') +
        (!draft.image && draft.source === 'none' && match ? '<button type="button" class="text-btn" data-ex="restore-photo">Вернуть фото</button>' : '') +
        '</div></div></div>';
    }

    function renderPhoto() {
      var holder = layer.querySelector('#ex-photo');
      if (holder) holder.innerHTML = photoHtml();
    }

    function renderSuggestions() {
      var box = layer.querySelector('#ex-suggestions');
      if (!box) return;
      var q = String(draft.name || '').trim();
      suggestions = q.length >= 1 ? S.searchCatalog(q).slice(0, 6) : [];
      if (!q) {
        box.innerHTML = '';
        box.hidden = true;
        return;
      }
      box.hidden = false;
      if (!suggestions.length) {
        box.innerHTML = '<div class="suggest-empty">Точного совпадения нет. Можно сохранить своё упражнение и добавить фото вручную.</div>';
        return;
      }
      box.innerHTML = suggestions.map(function (cat, i) {
        return '<button type="button" class="suggest-row" data-sugg="' + i + '">' +
          App.thumb(cat.image, cat.name, 'thumb--xxs') +
          '<span class="suggest-row__text"><strong>' + esc(cat.name) + '</strong><small>' + esc(cat.group) + '</small></span>' +
          '<span class="suggest-row__pick">' + U.icon('plus', 16) + '</span>' +
          '</button>';
      }).join('');
    }

    function renderVariations() {
      var box = layer.querySelector('#ex-variations');
      if (!box) return;
      var current = S.catalogByName(draft.name);
      variationList = current ? S.variationsOf(current) : [];
      if (!current || variationList.length < 2) {
        variationList = [];
        box.innerHTML = '';
        box.hidden = true;
        return;
      }
      box.hidden = false;
      box.innerHTML = '<div class="ex-variations__head">' + U.icon('repeat', 13) +
          '<span>' + esc(S.familyTitle(current.family)) + ' · ' + variationList.length + ' ' +
          S.plural(variationList.length, 'вариант', 'варианта', 'вариантов') + '</span></div>' +
        '<p class="ex-variations__hint">Нажмите на вариант, чтобы заменить упражнение. Подходы, повторения, вес и заметка сохранятся.</p>' +
        '<div class="ex-variations__list">' + variationList.map(function (cat, i) {
          var active = cat.name === current.name;
          return '<button type="button" class="variation-chip' + (active ? ' is-active' : '') + '" data-var-i="' + i + '"' +
            (active ? ' aria-current="true"' : '') + '>' +
            App.thumb(cat.image, cat.name, 'thumb--xxs') +
            '<span class="variation-chip__text">' + esc(cat.name) + '</span>' +
            (active ? U.icon('check', 12) : '') + '</button>';
        }).join('') + '</div>';
    }

    function updateHint() {
      var hint = layer.querySelector('#ex-hint');
      if (!hint) return;
      var match = S.catalogByName(draft.name);
      if (draft.source === 'none') {
        hint.textContent = 'Фото отключено. Измените название или загрузите своё.';
      } else if (match && draft.source !== 'custom') {
        hint.innerHTML = '<span class="is-success">' + U.icon('check-circle', 13) + ' Фото найдено автоматически</span>';
      } else if (match) {
        hint.innerHTML = 'Совпадение с базой: ' + esc(match.name);
      } else if (String(draft.name || '').trim()) {
        hint.textContent = 'Нет точного названия в базе. Выберите подсказку или сохраните своё.';
      } else {
        hint.textContent = 'Начните вводить название — например, «жим штанги».';
      }
    }

    function autoPhoto() {
      if (draft.source === 'custom' || draft.source === 'none') return;
      var match = S.catalogByName(draft.name);
      if (match) {
        if (draft.image !== match.image) {
          draft.image = match.image;
          draft.source = 'site';
          return true;
        }
      } else if (draft.source === 'site') {
        draft.image = '';
        draft.source = '';
        return true;
      }
      return false;
    }

    function contentHtml() {
      var catCount = S.CATALOG.length;
      return '<div class="ex-form">' +
        '<div class="field ex-name-field">' +
        '<label for="ex-name">Название упражнения</label>' +
        '<div class="search-box">' + U.icon('search', 18) + '<input id="ex-name" placeholder="Начните вводить: жим, тяга, присед…" value="' + esc(draft.name) + '" autocomplete="off"></div>' +
        '<p class="field-hint" id="ex-hint"></p>' +
        '<div class="suggestions" id="ex-suggestions" hidden></div>' +
        '</div>' +
        '<div class="photo-block" id="ex-photo">' + photoHtml() + '</div>' +
        '<div class="ex-variations" id="ex-variations" hidden></div>' +
        '<button type="button" class="btn btn--soft btn--wide" data-ex="catalog">' + U.icon('search', 16) + ' Выбрать из базы · ' + catCount + '</button>' +
        '<div class="param-grid">' +
        '<div class="field"><span class="field-label">Подходы</span><div class="stepper">' +
        '<button type="button" class="stepper__btn" data-ex="sets-minus" aria-label="Меньше подходов">' + U.icon('minus', 16) + '</button>' +
        '<span class="stepper__value" id="ex-sets">' + draft.sets + '</span>' +
        '<button type="button" class="stepper__btn" data-ex="sets-plus" aria-label="Больше подходов">' + U.icon('plus', 16) + '</button>' +
        '</div></div>' +
        '<div class="field"><label for="ex-reps">Повторения</label>' +
        '<input class="input" id="ex-reps" inputmode="text" maxlength="12" placeholder="8–12" value="' + esc(draft.reps) + '"></div>' +
        '</div>' +
        '<div class="field"><label for="ex-weight">Рабочий вес, кг <span class="label-optional">необязательно</span></label>' +
        '<input class="input" id="ex-weight" inputmode="decimal" maxlength="10" placeholder="Например, 40" value="' + esc(draft.weight) + '"></div>' +
        '<div class="field"><label for="ex-note">Заметка <span class="label-optional">необязательно</span></label>' +
        '<textarea class="input textarea" id="ex-note" rows="2" maxlength="180" placeholder="Темп, наклон, техника…">' + esc(draft.note) + '</textarea></div>' +
        '<div class="exercise-source-note">' + U.icon('info', 14) + '<span>Иллюстрации берутся из базы RepDB и сохраняются в приложении. Можно загрузить своё фото или выбрать вариацию упражнения.</span></div>' +
        '</div>' +
        '<input type="file" id="ex-file" accept="image/*" hidden>';
    }

    U.setSheet(layer, {
      title: isNew ? 'Добавить упражнение' : 'Упражнение',
      subtitle: 'Фото подбирается автоматически по названию',
      content: contentHtml(),
      footer: '<button type="button" class="btn btn--primary btn--wide" data-ex="save">' + U.icon('check', 18) + ' Готово</button>'
    });
    updateHint();
    renderSuggestions();
    renderVariations();

    layer.addEventListener('input', function (ev) {
      var t = ev.target;
      if (t.id === 'ex-name') {
        draft.name = t.value;
        if (draft.source === 'none') draft.source = '';
        var changed = autoPhoto();
        updateHint();
        renderSuggestions();
        renderVariations();
        if (changed) renderPhoto();
      } else if (t.id === 'ex-reps') {
        draft.reps = t.value;
      } else if (t.id === 'ex-weight') {
        draft.weight = t.value;
      } else if (t.id === 'ex-note') {
        draft.note = t.value;
      }
    });

    layer.addEventListener('click', function (ev) {
      var t = ev.target;
      var variant = t.closest('[data-var-i]');
      if (variant) {
        var catVar = variationList[Number(variant.getAttribute('data-var-i'))];
        var curCat = S.catalogByName(draft.name);
        if (catVar && (!curCat || catVar.name !== curCat.name)) {
          draft.name = catVar.name;
          draft.image = catVar.image;
          draft.source = 'site';
          var varInput = layer.querySelector('#ex-name');
          if (varInput) varInput.value = catVar.name;
          renderPhoto();
          updateHint();
          renderSuggestions();
          renderVariations();
          var varBox = layer.querySelector('#ex-variations');
          if (varBox && varBox.scrollIntoView) { try { varBox.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { /* ignore */ } }
        }
        return;
      }
      var sugg = t.closest('[data-sugg]');
      if (sugg) {
        var cat = suggestions[Number(sugg.getAttribute('data-sugg'))];
        if (cat) {
          draft.name = cat.name;
          draft.image = cat.image;
          draft.source = 'site';
          var input = layer.querySelector('#ex-name');
          if (input) input.value = cat.name;
          renderPhoto();
          updateHint();
          renderSuggestions();
          renderVariations();
          var reps = layer.querySelector('#ex-reps');
          if (reps) reps.focus();
        }
        return;
      }
      if (t.closest('[data-ex="catalog"]')) {
        openCatalog();
        return;
      }
      if (t.closest('[data-ex="upload"]')) {
        var file = layer.querySelector('#ex-file');
        if (file) file.click();
        return;
      }
      if (t.closest('[data-ex="remove-photo"]')) {
        draft.image = '';
        draft.source = 'none';
        renderPhoto();
        updateHint();
        return;
      }
      if (t.closest('[data-ex="restore-photo"]')) {
        var found = S.catalogByName(draft.name);
        if (found) {
          draft.image = found.image;
          draft.source = 'site';
          renderPhoto();
          updateHint();
        }
        return;
      }
      if (t.closest('[data-ex="sets-minus"]')) {
        draft.sets = Math.max(1, Number(draft.sets) - 1);
        var v = layer.querySelector('#ex-sets');
        if (v) v.textContent = draft.sets;
        return;
      }
      if (t.closest('[data-ex="sets-plus"]')) {
        draft.sets = Math.min(20, Number(draft.sets) + 1);
        var v2 = layer.querySelector('#ex-sets');
        if (v2) v2.textContent = draft.sets;
        return;
      }
      if (t.closest('[data-ex="save"]')) {
        var name = String(draft.name || '').trim();
        if (!name) {
          U.toast('Введите название упражнения', 'error');
          var nameInput = layer.querySelector('#ex-name');
          if (nameInput) nameInput.focus();
          return;
        }
        draft.name = name;
        if (!draft.image && draft.source !== 'none') {
          var match = S.catalogByName(draft.name);
          if (match) {
            draft.image = match.image;
            draft.source = 'site';
          }
        }
        draft.sets = Math.max(1, Math.min(20, Number(draft.sets) || 3));
        draft.reps = String(draft.reps || '10').trim() || '10';
        var result = {
          id: draft.id || S.uid('ex'),
          name: draft.name,
          image: draft.image || '',
          source: draft.source || '',
          sets: draft.sets,
          reps: draft.reps,
          weight: String(draft.weight || '').trim(),
          note: String(draft.note || '').trim()
        };
        saved = true;
        U.closeSheet(layer, { force: true });
        onSave(result);
        U.toast(isNew ? 'Упражнение добавлено' : 'Упражнение обновлено', 'success', 'check-circle');
        return;
      }
    });

    layer.addEventListener('change', function (ev) {
      if (ev.target.id !== 'ex-file') return;
      var file = ev.target.files && ev.target.files[0];
      if (!file) return;
      U.compressImage(file, 560, 0.82).then(function (dataUrl) {
        draft.image = dataUrl;
        draft.source = 'custom';
        renderPhoto();
        updateHint();
        U.toast('Фото загружено', 'success', 'image');
      }).catch(function (err) {
        U.toast(err.message || 'Не удалось загрузить фото', 'error');
      });
      ev.target.value = '';
    });

    function openCatalog() {
      App.openCatalogPicker({
        onPick: function (cat) {
          draft.name = cat.name;
          draft.image = cat.image;
          draft.source = 'site';
          var input = layer.querySelector('#ex-name');
          if (input) input.value = cat.name;
          renderPhoto();
          updateHint();
          renderSuggestions();
          renderVariations();
        }
      });
    }
  };

  /* ------------------------------------------------------------------ */
  /* База упражнений                                                     */
  /* ------------------------------------------------------------------ */

  App.openCatalogPicker = function (opts) {
    opts = opts || {};
    var state = { q: '', group: '', results: [] };
    var schemaCount = S.CATALOG.filter(function (e) { return !e.page; }).length;

    var layer = U.openSheet({
      full: true,
      className: 'sheet--catalog',
      kicker: 'База упражнений',
      title: 'Выберите упражнение',
      subtitle: S.CATALOG.length + ' упражнений с иллюстрациями',
      content: '<div class="catalog-tools">' +
        '<div class="search-box">' + U.icon('search', 18) + '<input id="cat-search" placeholder="Поиск по названию" autocomplete="off"></div>' +
        '<div class="chip-row" id="cat-groups">' +
        '<button type="button" class="chip is-active" data-cat-group="">Все</button>' +
        S.GROUPS.map(function (g) {
          return '<button type="button" class="chip" data-cat-group="' + g + '">' + g + '</button>';
        }).join('') +
        '</div>' +
        '</div>' +
        '<div class="catalog-count" id="cat-count"></div>' +
        '<div class="catalog-list" id="cat-list"></div>' +
        '<div class="source-note source-note--quiet">' + U.icon('link', 14) +
        '<span>Exercise data by <a href="https://repdb.co/exercises/" target="_blank" rel="noopener noreferrer">RepDB (repdb.co)</a>' +
        (schemaCount ? ' · ' + schemaCount + ' ' + S.plural(schemaCount, 'авторская схема', 'авторские схемы', 'авторских схем') + ' — FitApp' : '') + '</span></div>'
    });

    var listEl = layer.querySelector('#cat-list');
    var countEl = layer.querySelector('#cat-count');
    var searchEl = layer.querySelector('#cat-search');

    function renderList() {
      state.results = S.searchCatalog(state.q, state.group).slice(0, 100);
      countEl.textContent = state.results.length ? 'Найдено: ' + state.results.length : 'Ничего не найдено';
      if (!state.results.length) {
        listEl.innerHTML = '<div class="empty-state empty-state--small"><div class="empty-state__art">' + U.icon('search', 24) + '</div><h3>Не нашли</h3><p>Попробуйте изменить запрос или выбрать другую группу.</p></div>';
        return;
      }
      listEl.innerHTML = state.results.map(function (cat, i) {
        var vars = S.variationsOf(cat.name);
        var sub = cat.group + (vars.length > 1 ? ' · ' + vars.length + ' ' + S.plural(vars.length, 'вариант', 'варианта', 'вариантов') : '');
        return '<button type="button" class="catalog-row" data-cat-i="' + i + '">' +
          App.thumb(cat.image, cat.name, 'thumb--sm') +
          '<span class="catalog-row__text"><strong>' + esc(cat.name) + '</strong><small>' + esc(sub) + '</small></span>' +
          U.icon('plus', 18) +
          '</button>';
      }).join('');
    }

    renderList();

    searchEl.addEventListener('input', function () {
      state.q = searchEl.value;
      renderList();
    });

    layer.addEventListener('click', function (ev) {
      var chip = ev.target.closest('[data-cat-group]');
      if (chip) {
        state.group = chip.getAttribute('data-cat-group');
        layer.querySelectorAll('[data-cat-group]').forEach(function (b) {
          b.classList.toggle('is-active', b.getAttribute('data-cat-group') === state.group);
        });
        renderList();
        return;
      }
      var row = ev.target.closest('[data-cat-i]');
      if (row) {
        var cat = state.results[Number(row.getAttribute('data-cat-i'))];
        if (!cat) return;
        U.closeSheet(layer, { force: true });
        setTimeout(function () {
          if (opts.onPick) opts.onPick(cat);
        }, 80);
      }
    });
  };
})();
