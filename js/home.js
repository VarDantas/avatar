import { loadData } from './data.js';
import { renderAvatar, randomConfig, DEFAULT_CONFIG } from './avatar.js';
import { initNav } from './nav.js';
import { initTheme } from './theme.js';
import { getAvatars } from './storage.js';

initNav();
initTheme();

const heroHost = document.getElementById('hero-avatar');
const randomButton = document.getElementById('hero-random');
const recentHost = document.getElementById('recent');

loadData()
  .then(function (data) {
    renderAvatar(heroHost, DEFAULT_CONFIG, data);

    randomButton.addEventListener('click', function () {
      renderAvatar(heroHost, randomConfig(data), data);
    });

    renderRecent(data);
  })
  .catch(function (error) {
    console.error(error);
    randomButton.hidden = true;
    recentHost.textContent = '';
    const note = document.createElement('p');
    note.className = 'empty';
    note.textContent =
      'Не удалось загрузить данные. Запустите проект через локальный сервер, например «python -m http.server».';
    recentHost.appendChild(note);
  });

function renderRecent(data) {
  const list = getAvatars()
    .slice()
    .sort(function (a, b) {
      return (b.updated || 0) - (a.updated || 0);
    })
    .slice(0, 3);

  recentHost.textContent = '';

  if (!list.length) {
    const note = document.createElement('p');
    note.className = 'empty';
    note.innerHTML =
      'Сохранённых аватаров пока нет. <a href="editor.html">Соберите первого</a>.';
    recentHost.appendChild(note);
    return;
  }

  list.forEach(function (item) {
    const link = document.createElement('a');
    link.className = 'card card--item';
    link.href = 'editor.html?id=' + encodeURIComponent(item.id);

    const preview = document.createElement('div');
    preview.className = 'card__preview';
    renderAvatar(preview, item.config, data);
    link.appendChild(preview);

    const name = document.createElement('span');
    name.className = 'card__title';
    name.textContent = item.name || 'Без имени';
    link.appendChild(name);

    recentHost.appendChild(link);
  });
}