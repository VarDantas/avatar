const CANVAS_W = 200;
const CANVAS_H = 280;

export const DEFAULT_CONFIG = {
  gender: 'girl',
  hair: 'short',
  hairColor: 'brown',
  skin: 'light',
  eyes: 'green',
  clothes: 'tshirt',
  clothesColor: 'teal',
  accessory: 'none'
};

const BASE = {
  head:  [50, 30, 100, 98, 'skin'],
  earL:  [41, 64, 10, 24, 'skinDark'],
  earR:  [149, 64, 10, 24, 'skinDark'],
  neck:  [86, 122, 28, 18, 'skinDark'],
  torso: [56, 136, 88, 92, 'skin'],
  armL:  [36, 142, 20, 66, 'skin'],
  armR:  [144, 142, 20, 66, 'skin'],
  handL: [36, 208, 20, 18, 'skin'],
  handR: [144, 208, 20, 18, 'skin'],
  legL:  [68, 226, 26, 30, 'skin'],
  legR:  [106, 226, 26, 30, 'skin'],
  shoeL: [62, 254, 36, 18, 'shoe'],
  shoeR: [102, 254, 36, 18, 'shoe']
};

const FACE = [
  [70, 74, 22, 22, 'white'],
  [108, 74, 22, 22, 'white'],
  [74, 78, 14, 14, 'eye'],
  [112, 78, 14, 14, 'eye'],
  [78, 82, 6, 6, 'pupil'],
  [116, 82, 6, 6, 'pupil'],
  [96, 100, 8, 6, 'skinDark'],
  [92, 110, 16, 6, 'mouth']
];

const GENDER_PARTS = {
  girl: [
    [66, 68, 8, 8, 'dark'],
    [72, 68, 22, 4, 'dark'],
    [108, 68, 22, 4, 'dark'],
    [128, 68, 8, 8, 'dark'],
    [58, 98, 14, 8, 'blush'],
    [128, 98, 14, 8, 'blush']
  ],
  boy: [
    [72, 66, 20, 6, 'hairDark'],
    [110, 66, 20, 6, 'hairDark']
  ],
  neutral: [
    [74, 68, 16, 4, 'hairDark'],
    [112, 68, 16, 4, 'hairDark']
  ]
};

function findItem(list, id) {
  const items = list || [];
  return items.find(function (item) {
    return item.id === id;
  }) || items[0] || {};
}

export function normalizeConfig(config, data) {
  const result = Object.assign({}, DEFAULT_CONFIG, config || {});

  const pairs = [
    ['gender', data.genders],
    ['hair', data.hairstyles],
    ['hairColor', data.hairColors],
    ['skin', data.skins],
    ['eyes', data.eyeColors],
    ['clothes', data.clothes],
    ['clothesColor', data.clothesColors],
    ['accessory', data.accessories]
  ];

  pairs.forEach(function (pair) {
    const key = pair[0];
    const list = pair[1] || [];
    const exists = list.some(function (item) {
      return item.id === result[key];
    });
    if (!exists && list.length) {
      result[key] = list[0].id;
    }
  });

  return result;
}

export function randomConfig(data) {
  const pick = function (list) {
    return list[Math.floor(Math.random() * list.length)].id;
  };

  return {
    gender: pick(data.genders),
    hair: pick(data.hairstyles),
    hairColor: pick(data.hairColors),
    skin: pick(data.skins),
    eyes: pick(data.eyeColors),
    clothes: pick(data.clothes),
    clothesColor: pick(data.clothesColors),
    accessory: pick(data.accessories)
  };
}

function makePart(part, colors) {
  const element = document.createElement('div');
  element.className = 'avatar__part';
  element.style.left = (part[0] / CANVAS_W * 100).toFixed(3) + '%';
  element.style.top = (part[1] / CANVAS_H * 100).toFixed(3) + '%';
  element.style.width = (part[2] / CANVAS_W * 100).toFixed(3) + '%';
  element.style.height = (part[3] / CANVAS_H * 100).toFixed(3) + '%';
  element.style.background = colors[part[4]] || colors.dark;
  return element;
}

function addParts(fragment, parts, colors) {
  if (!parts || !parts.length) return;
  parts.forEach(function (part) {
    fragment.appendChild(makePart(part, colors));
  });
}

export function renderAvatar(host, config, data) {
  if (!host || !data) return;

  const cfg = normalizeConfig(config, data);

  const skin = findItem(data.skins, cfg.skin);
  const hairColor = findItem(data.hairColors, cfg.hairColor);
  const eyeColor = findItem(data.eyeColors, cfg.eyes);
  const clothesColor = findItem(data.clothesColors, cfg.clothesColor);
  const hairstyle = findItem(data.hairstyles, cfg.hair);
  const clothes = findItem(data.clothes, cfg.clothes);
  const accessory = findItem(data.accessories, cfg.accessory);

  const colors = {
    skin: skin.main,
    skinDark: skin.dark,
    hair: hairColor.main,
    hairDark: hairColor.dark,
    eye: eyeColor.main,
    pupil: '#241f1c',
    white: '#fffdf7',
    clothes: clothesColor.main,
    clothesDark: clothesColor.dark,
    dark: '#2e2a26',
    mouth: '#a2534c',
    blush: '#f2a4a0',
    shoe: '#4a423c',
    accent: accessory.main || '#ef6f4a',
    accentDark: accessory.dark || '#c9532f'
  };

  host.classList.add('avatar');
  host.textContent = '';

  const fragment = document.createDocumentFragment();

  addParts(fragment, hairstyle.back, colors);
  addParts(fragment, [BASE.legL, BASE.legR], colors);
  addParts(fragment, [BASE.shoeL, BASE.shoeR], colors);
  addParts(fragment, [BASE.armL, BASE.armR], colors);
  addParts(fragment, [BASE.neck], colors);
  addParts(fragment, [BASE.torso], colors);
  addParts(fragment, clothes.parts, colors);
  addParts(fragment, [BASE.handL, BASE.handR], colors);
  addParts(fragment, [BASE.earL, BASE.earR], colors);
  addParts(fragment, [BASE.head], colors);
  addParts(fragment, GENDER_PARTS[cfg.gender] || GENDER_PARTS.neutral, colors);
  addParts(fragment, FACE, colors);
  addParts(fragment, hairstyle.front, colors);
  addParts(fragment, accessory.parts, colors);

  host.appendChild(fragment);
}