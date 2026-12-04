import { loadData } from './data.js';
import { renderAvatar, randomConfig, normalizeConfig, DEFAULT_CONFIG } from './avatar.js';
import { initNav } from './nav.js';
import { initTheme } from './theme.js';
import { getAvatar, upsertAvatar, getDraft, setDraft } from './storage.js';

initNav();
initTheme();

const GROUPS = [
  { key: 'gender', title: 'Пол', list: 'genders', kind: 'chip' },
  { key: 'hair', title: 'Причёска', list: 'hairstyles', kind: 'chip' },
  { key: 'hairColor', title: 'Цвет волос', list: 'hairColors', kind: 'color' },
  { key: 'skin', title: 'Цвет кожи', list: 'skins', kind: 'color' },
  { key: 'eyes', title: 'Цвет глаз', list: 'eyeColors', kind: 'color' },
  { key: 'clothes', title: 'Одежда', list: 'clothes', kind: 'chip' },
  { key: 'clothesColor', title: 'Цвет одежды', list: 'clothesColors', kind: 'color' },
  { key: 'accessory', title: 'Аксессуар', list: 'accessories', kind: 'chip' }
];

const avatarHost = document.getElementById('editor-avatar');
const controlsHost = document.getElementById('controls');
const nameInput = document.getElementById('avatar-name');
const messageEl = document.getElementById('editor-message');
const saveButton = document.getElementById('save-btn');
const randomButton = document.getElementById('random-btn');
const resetButton = document.getElementById('reset-btn');

let data = null;
let config = Object.assign({}, DEFAULT_CONFIG);
let editingId = null;
let messageTimer = null;

loadData()
  .then(function (loaded) {
    data = loaded;
    startEditor();
  })
  .catch(function (error) {
    console.error(error);
    controlsHost.textContent = '';
    const note = document.createElement('p');
    note.className = 'empty';
    note.textContent =
      'Не удалось загрузить справочные данные. Запустите проект через локальный сервер, например «python -m http.server», и обновите страницу.';
    controlsHost.appendChild(note);
  });

function startEditor() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  let base = null;
  let name = '';

  if (id) {
    const saved = getAvatar(id);
    if (saved) {
      base = saved.config;
      name = saved.name || '';
      editingId = saved.id;
    }
  }

  if (!base) {
    base = getDraft() || DEFAULT_CONFIG;
  }

  config = normalizeConfig(base, data);

  GROUPS.forEach(function (group) {
    const value = params.get(group.key);
    if (!value) return;
    const list = data[group.list] || [];
    const exists = list.some(function (item) {
      return item.id === value;
    });
    if (exists) config[group.key] = value;
  });

  nameInput.value = name;
  buildControls();
  updatePreview();

  saveButton.addEventListener('click', saveCurrent);
  randomButton.addEventListener('click', function () {
    config = randomConfig(data);
    setDraft(config);
    refreshActive();
    updatePreview();
    showMessage('Подобран случайный образ.');
  });
  resetButton.addEventListener('click', function () {
    config = normalizeConfig(DEFAULT_CONFIG, data);
    setDraft(config);
    refreshActive();
    updatePreview();
    showMessage('Параметры сброшены.');
  });
}

function buildControls() {
  controlsHost.textContent = '';

  GROUPS.forEach(function (group) {
    const section = document.createElement('section');
    section.className = 'panel';

    const title = document.createElement('h2');
    title.className = 'panel__title';
    title.textContent = group.title;
    section.appendChild(title);

    const wrap = document.createElement('div');
    wrap.className = group.kind === 'color' ? 'swatches' : 'chips';
    wrap.dataset.group = group.key;

    (data[group.list] || []).forEach(function (item) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.value = item.id;

      if (group.kind === 'color') {
        button.className = 'swatch';
        button.style.setProperty('--c', item.main);
        button.title = item.name;
        button.setAttribute('aria-label', item.name);
      } else {
        button.className = 'chip';
        button.textContent = item.name;
      }

      button.addEventListener('click', function () {
        config[group.key] = item.id;
        setDraft(config);
        refreshActive();
        updatePreview();
        clearMessage();
      });

      wrap.appendChild(button);
    });

    section.appendChild(wrap);
    controlsHost.appendChild(section);
  });

  refreshActive();
}

function refreshActive() {
  GROUPS.forEach(function (group) {
    const wrap = controlsHost.querySelector('[data-group="' + group.key + '"]');
    if (!wrap) return;

    Array.prototype.forEach.call(wrap.children, function (button) {
      const active = button.dataset.value === config[group.key];
      button.classList.toggle('swatch--active', active);
      button.classList.toggle('chip--active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  });
}

function updatePreview() {
  renderAvatar(avatarHost, config, data);
}

function saveCurrent() {
  const name = nameInput.value.trim();

  const record = {
    id: editingId || 'av-' + Date.now(),
    name: name || 'Аватар без имени',
    config: Object.assign({}, config),
    updated: Date.now()
  };

  const existing = getAvatar(record.id);
  record.created = existing && existing.created ? existing.created : record.updated;

  upsertAvatar(record);
  editingId = record.id;
  setDraft(config);

  const url = new URL(window.location.href);
  url.searchParams.set('id', record.id);
  window.history.replaceState(null, '', url);

  showMessage('Готово! Аватар сохранён в галерее.');
}

function showMessage(text) {
  messageEl.textContent = text;
  window.clearTimeout(messageTimer);
  messageTimer = window.setTimeout(function () {
    messageEl.textContent = '';
  }, 4000);
}

function clearMessage() {
  window.clearTimeout(messageTimer);
  messageEl.textContent = '';
}