import { loadData } from './data.js';
import { renderAvatar, normalizeConfig } from './avatar.js';
import { initNav } from './nav.js';
import { initTheme } from './theme.js';
import { getAvatars, removeAvatar } from './storage.js';

initNav();
initTheme();

const host = document.getElementById('gallery');
const emptyEl = document.getElementById('gallery-empty');

loadData()
  .then(function (data) {
    render(data);
  })
  .catch(function (error) {
    console.error(error);
    emptyEl.hidden = false;
    emptyEl.textContent =
      'Не удалось загрузить данные. Проверьте, что проект запущен через локальный сервер.';
  });

function formatDate(value) {
  if (!value) return 'неизвестно когда';
  return new Date(value).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

function render(data) {
  const list = getAvatars()
    .slice()
    .sort(function (a, b) {
      return (b.updated || 0) - (a.updated || 0);
    });

  host.textContent = '';
  emptyEl.hidden = list.length > 0;

  list.forEach(function (item) {
    const card = document.createElement('article');
    card.className = 'card';

    const preview = document.createElement('div');
    preview.className = 'card__preview';
    renderAvatar(preview, normalizeConfig(item.config, data), data);
    card.appendChild(preview);

    const title = document.createElement('h3');
    title.className = 'card__title';
    title.textContent = item.name || 'Без имени';
    card.appendChild(title);

    const meta = document.createElement('p');
    meta.className = 'card__meta';
    meta.textContent = 'Изменён ' + formatDate(item.updated || item.created);
    card.appendChild(meta);

    const actions = document.createElement('div');
    actions.className = 'card__actions';

    const openLink = document.createElement('a');
    openLink.className = 'btn btn--small';
    openLink.href = 'editor.html?id=' + encodeURIComponent(item.id);
    openLink.textContent = 'Открыть';
    actions.appendChild(openLink);

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'btn btn--small btn--danger';
    deleteButton.textContent = 'Удалить';
    deleteButton.addEventListener('click', function () {
      const ok = window.confirm(
        'Удалить аватар «' + (item.name || 'Без имени') + '»?'
      );
      if (!ok) return;
      removeAvatar(item.id);
      render(data);
    });
    actions.appendChild(deleteButton);

    card.appendChild(actions);
    host.appendChild(card);
  });
}