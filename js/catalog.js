import { loadData } from './data.js';
import { renderAvatar, DEFAULT_CONFIG } from './avatar.js';
import { initNav } from './nav.js';
import { initTheme } from './theme.js';

initNav();
initTheme();

const host = document.getElementById('catalog');

loadData()
  .then(function (data) {
    build(data);
  })
  .catch(function (error) {
    console.error(error);
    host.textContent = '';
    const note = document.createElement('p');
    note.className = 'empty';
    note.textContent =
      'Не удалось загрузить данные. Проверьте, что проект запущен через локальный сервер.';
    host.appendChild(note);
  });

function build(data) {
  host.textContent = '';

  host.appendChild(buildAvatarSection('Причёски', data.hairstyles, 'hair', 'hair', data));
  host.appendChild(buildAvatarSection('Одежда', data.clothes, 'clothes', 'clothes', data));
  host.appendChild(buildAvatarSection('Аксессуары', data.accessories, 'accessory', 'accessory', data));

  host.appendChild(buildColorSection('Цвет кожи', data.skins, 'skin'));
  host.appendChild(buildColorSection('Цвет волос', data.hairColors, 'hairColor'));
  host.appendChild(buildColorSection('Цвет глаз', data.eyeColors, 'eyes'));
  host.appendChild(buildColorSection('Цвет одежды', data.clothesColors, 'clothesColor'));
}

function buildAvatarSection(title, items, param, key, data) {
  const section = document.createElement('section');
  section.className = 'catalog-section';

  const heading = document.createElement('h2');
  heading.textContent = title;
  section.appendChild(heading);

  const grid = document.createElement('div');
  grid.className = 'cards cards--small';

  (items || []).forEach(function (item) {
    const link = document.createElement('a');
    link.className = 'card card--item';
    link.href = 'editor.html?' + param + '=' + encodeURIComponent(item.id);

    const preview = document.createElement('div');
    preview.className = 'card__preview';

    const config = Object.assign({}, DEFAULT_CONFIG);
    config[key] = item.id;
    renderAvatar(preview, config, data);

    link.appendChild(preview);

    const name = document.createElement('span');
    name.className = 'card__title';
    name.textContent = item.name;
    link.appendChild(name);

    grid.appendChild(link);
  });

  section.appendChild(grid);
  return section;
}

function buildColorSection(title, items, param) {
  const section = document.createElement('section');
  section.className = 'catalog-section';

  const heading = document.createElement('h2');
  heading.textContent = title;
  section.appendChild(heading);

  const grid = document.createElement('div');
  grid.className = 'cards cards--small';

  (items || []).forEach(function (item) {
    const link = document.createElement('a');
    link.className = 'card card--color';
    link.href = 'editor.html?' + param + '=' + encodeURIComponent(item.id);

    const chip = document.createElement('span');
    chip.className = 'color-chip';
    chip.style.background = item.main;
    link.appendChild(chip);

    const name = document.createElement('span');
    name.className = 'card__title';
    name.textContent = item.name;
    link.appendChild(name);

    grid.appendChild(link);
  });

  section.appendChild(grid);
  return section;
}