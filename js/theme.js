import { getTheme, setTheme } from './storage.js';

export function applyTheme(theme) {
  const next = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', next);

  document.querySelectorAll('[data-theme-toggle]').forEach(function (button) {
    button.setAttribute('aria-pressed', String(next === 'dark'));
    button.setAttribute(
      'title',
      next === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'
    );
  });

  document.dispatchEvent(new CustomEvent('themechange', { detail: next }));
  return next;
}

export function initTheme() {
  const current = applyTheme(getTheme());

  document.querySelectorAll('[data-theme-toggle]').forEach(function (button) {
    button.addEventListener('click', function () {
      const now = document.documentElement.getAttribute('data-theme');
      const next = now === 'dark' ? 'light' : 'dark';
      setTheme(next);
      applyTheme(next);
    });
  });

  return current;
}