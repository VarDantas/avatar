import { initNav } from './nav.js';
import { initTheme, applyTheme } from './theme.js';
import {
  getTheme,
  setTheme,
  getAvatars,
  clearAvatars,
  clearDraft
} from './storage.js';

initNav();
initTheme();

const themeButtons = document.querySelectorAll('[data-theme-value]');
const countEl = document.getElementById('avatar-count');
const messageEl = document.getElementById('settings-message');
const clearDraftButton = document.getElementById('clear-draft');
const clearAvatarsButton = document.getElementById('clear-avatars');

let messageTimer = null;

function showMessage(text) {
  messageEl.textContent = text;
  window.clearTimeout(messageTimer);
  messageTimer = window.setTimeout(function () {
    messageEl.textContent = '';
  }, 4000);
}

function updateCount() {
  countEl.textContent = String(getAvatars().length);
}

function syncThemeButtons() {
  const current = document.documentElement.getAttribute('data-theme');
  themeButtons.forEach(function (button) {
    const active = button.dataset.themeValue === current;
    button.classList.toggle('chip--active', active);
    button.setAttribute('aria-pressed', String(active));
  });
}

themeButtons.forEach(function (button) {
  button.addEventListener('click', function () {
    const value = button.dataset.themeValue;
    setTheme(value);
    applyTheme(value);
    syncThemeButtons();
    showMessage(
      'Тема переключена на ' + (value === 'dark' ? 'тёмную' : 'светлую') + '.'
    );
  });
});

document.addEventListener('themechange', syncThemeButtons);

clearDraftButton.addEventListener('click', function () {
  clearDraft();
  showMessage('Черновик редактора сброшен.');
});

clearAvatarsButton.addEventListener('click', function () {
  const ok = window.confirm('Удалить все сохранённые аватары? Действие необратимо.');
  if (!ok) return;
  clearAvatars();
  updateCount();
  showMessage('Все сохранённые аватары удалены.');
});

applyTheme(getTheme());
syncThemeButtons();
updateCount();