const AVATARS_KEY = 'avatar.avatars';
const THEME_KEY = 'avatar.theme';
const DRAFT_KEY = 'avatar.draft';

function readJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (error) {
    console.warn('Не удалось прочитать ключ ' + key, error);
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.warn('Не удалось записать ключ ' + key, error);
    return false;
  }
}

export function getAvatars() {
  const list = readJSON(AVATARS_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function saveAvatars(list) {
  return writeJSON(AVATARS_KEY, list);
}

export function getAvatar(id) {
  return getAvatars().find(function (item) {
    return item.id === id;
  }) || null;
}

export function upsertAvatar(record) {
  const list = getAvatars();
  const index = list.findIndex(function (item) {
    return item.id === record.id;
  });

  if (index === -1) {
    list.push(record);
  } else {
    list[index] = record;
  }

  saveAvatars(list);
  return record;
}

export function removeAvatar(id) {
  const list = getAvatars().filter(function (item) {
    return item.id !== id;
  });
  saveAvatars(list);
  return list;
}

export function getTheme() {
  try {
    const value = window.localStorage.getItem(THEME_KEY);
    return value === 'dark' ? 'dark' : 'light';
  } catch (error) {
    return 'light';
  }
}

export function setTheme(theme) {
  try {
    window.localStorage.setItem(THEME_KEY, theme === 'dark' ? 'dark' : 'light');
  } catch (error) {
    console.warn('Не удалось сохранить тему', error);
  }
}

export function getDraft() {
  return readJSON(DRAFT_KEY, null);
}

export function setDraft(config) {
  writeJSON(DRAFT_KEY, config);
}

export function clearDraft() {
  try {
    window.localStorage.removeItem(DRAFT_KEY);
  } catch (error) {
    console.warn(error);
  }
}

export function clearAvatars() {
  try {
    window.localStorage.removeItem(AVATARS_KEY);
  } catch (error) {
    console.warn(error);
  }
}