// Definizione dei nove vagoni: dimensioni, finestre, temi e arredi iniziali.

export const THEME_DEFAULTS = {
  wall: '#c9a98a', pattern: 'stripes', wood: '#8a5a3a', fabric: '#b5523b', accent: '#e9c46a',
  knit: '#c8504a', rug: '#8a3a3a', shade: '#f2d8a0', warmth: 0.6, level: 1, fairy: 'warm', fairyOn: true,
};

export const PALETTES = {
  wall: ['#c9a98a', '#a8c0b0', '#d8c8a8', '#9aaec8', '#c8a0a0', '#e0d6c4', '#7a8a6a', '#5a6a7a', '#b89ab8', '#8a6a5a', '#e8d0b8', '#6a5a7a'],
  fabric: ['#b5523b', '#3d6b8a', '#6a8a4a', '#c89a3a', '#8a4a6a', '#4a5a7a', '#d8c8b0', '#a0603a', '#5a8a8a', '#7a3a3a', '#e8b8a8', '#3a4a3a'],
  wood: ['#8a5a3a', '#a8784e', '#6b4a32', '#c8a07a', '#5a3a2a', '#9a7a5a'],
  rug: ['#8a3a3a', '#3a5a7a', '#6a7a4a', '#8a6a3a', '#5a3a5a', '#c8a888'],
  patterns: [
    { id: 'stripes', label: 'Righe' }, { id: 'damask', label: 'Damasco' }, { id: 'plain', label: 'Tinta unita' },
    { id: 'check', label: 'Quadretti' }, { id: 'planks', label: 'Perline' }, { id: 'flowers', label: 'Fiorellini' }, { id: 'diamond', label: 'Rombi' },
  ],
  fairy: [
    { id: 'warm', label: 'Calde', colors: ['#ffd27a', '#ffc060', '#ffe0a0'] },
    { id: 'multi', label: 'Colorate', colors: ['#ff8a7a', '#ffd27a', '#8ad0ff', '#a8f0a0', '#e0a0ff'] },
    { id: 'ice', label: 'Ghiaccio', colors: ['#bfe6ff', '#e6f6ff', '#9ad0ff'] },
    { id: 'rose', label: 'Rosa', colors: ['#ffb0c8', '#ffd0dc', '#ff9ab8'] },
  ],
};

const W = (x, w, y = 18, h = 40) => ({ x, w, y, h });

export const CARS = [
  {
    id: 'ospiti', name: 'Carrozza degli ospiti', w: 404,
    windows: [W(22, 58), W(128, 58), W(282, 46)],
    theme: { wall: '#b89ab8', pattern: 'damask', wood: '#8a5a3a', fabric: '#a8604a', accent: '#e8c86a', knit: '#e8c86a', rug: '#5a3a5a' },
    props: [
      { type: 'rug', x: 110, w: 150 },
      { type: 'bench', x: 51 },
      { type: 'sideTable', x: 104 },
      { type: 'bench', x: 157 },
      { type: 'keepsakes', x: 228, y: 14 },
      { type: 'lantern', x: 104, y: 4 },
      { type: 'bed', x: 318 },
      { type: 'frame', x: 318, y: 16, w: 26, h: 18, v: 1, seed: 3 },
      { type: 'nightstand', x: 372 },
      { type: 'candle', x: 376, y: 78 },
      { type: 'lampWall', x: 270, y: 36 },
      { type: 'fairy', x0: 10, x1: 394 },
    ],
  },
  {
    id: 'salotto', name: 'Salotto', w: 462,
    windows: [W(24, 52), W(178, 56), W(250, 40), W(386, 52)],
    theme: { wall: '#c9a0a0', pattern: 'stripes', fabric: '#8a4a6a', accent: '#e9c46a', rug: '#5a3a5a', knit: '#c8504a' },
    props: [
      { type: 'rug', x: 205, w: 130 },
      { type: 'plant', x: 15, seed: 2 },
      { type: 'stove', x: 100 },
      { type: 'armchair', x: 141, alt: true },
      { type: 'clock', x: 141, y: 18 },
      { type: 'sofa', x: 206 },
      { type: 'tableLow', x: 252 },
      { type: 'lampFloor', x: 272 },
      { type: 'radio', x: 297 },
      { type: 'knitChair', x: 336 },
      { type: 'shelfWall', x: 338, y: 28, w: 36, kind: 'yarn' },
      { type: 'easel', x: 418 },
      { type: 'pendant', x: 206, len: 10 },
      { type: 'fairy', x0: 10, x1: 452 },
    ],
  },
  {
    id: 'cucina', name: 'Cucina', w: 334,
    windows: [W(156, 44, 16, 30)],
    theme: { wall: '#e8d0c0', pattern: 'check', wood: '#a8784e', fabric: '#c8504a', accent: '#c8504a', rug: '#8a6a3a' },
    props: [
      { type: 'counter', x: 58 },
      { type: 'shelfWall', x: 58, y: 20, w: 56, kind: 'jars' },
      { type: 'range', x: 114 },
      { type: 'sink', x: 178 },
      { type: 'hangingHerbs', x: 178, y: 4 },
      { type: 'shelfWall', x: 244, y: 26, w: 42, kind: 'cups' },
      { type: 'diningTable', x: 252 },
      { type: 'pendant', x: 252, len: 16 },
      { type: 'catBowl', x: 306 },
      { type: 'lampWall', x: 312, y: 30 },
    ],
  },
  {
    id: 'serra', name: 'Serra', w: 344, skylight: true,
    windows: [W(14, 316, 14, 46)],
    theme: { wall: '#7a8a6a', pattern: 'planks', wood: '#9a7a5a', fabric: '#5a8a8a', accent: '#e8c86a' },
    props: [
      { type: 'growLight', x: 96, y: 10 },
      { type: 'growLight', x: 236, y: 10 },
      { type: 'hangingPlant', x: 30, y: 22 },
      { type: 'hangingPlant', x: 316, y: 26 },
      { type: 'planter', x: 42, slot: 0 },
      { type: 'planter', x: 84, slot: 1 },
      { type: 'planter', x: 126, slot: 2 },
      { type: 'planter', x: 168, slot: 3 },
      { type: 'planter', x: 210, slot: 4 },
      { type: 'planter', x: 252, slot: 5 },
      { type: 'planter', x: 294, slot: 6 },
      { type: 'wateringCan', x: 322 },
    ],
  },
  {
    id: 'biblioteca', name: 'Biblioteca del mondo', w: 364,
    windows: [W(142, 58)],
    theme: { wall: '#4a3a6a', pattern: 'damask', wood: '#6b4a32', fabric: '#7a3a4a', accent: '#c89a3a', rug: '#5a3a5a' },
    props: [
      { type: 'rug', x: 190, w: 110 },
      { type: 'bookcaseTall', x: 30, seed: 1 },
      { type: 'bookcaseTall', x: 76, seed: 2 },
      { type: 'ladder', x: 100 },
      { type: 'globe', x: 124 },
      { type: 'armchair', x: 172, read: true },
      { type: 'lampFloor', x: 196 },
      { type: 'desk', x: 248 },
      { type: 'candle', x: 232, y: 76 },
      { type: 'bookcaseTall', x: 314, seed: 3 },
      { type: 'frame', x: 248, y: 14, w: 26, h: 18, gold: true, v: 1, seed: 6 },
      { type: 'pendant', x: 172, len: 10 },
    ],
  },
  {
    id: 'locomotiva', name: 'Locomotiva', w: 236, loco: true, skylight: true,
    windows: [W(50, 36, 16, 34), W(152, 74, 12, 48)],
    theme: { wall: '#5a4a3a', pattern: 'planks', wood: '#6b4a32', fabric: '#3d4a6a' },
    props: [
      { type: 'firebox', x: 28 },
      { type: 'seat', x: 74 },
      { type: 'controls', x: 112 },
      { type: 'bellRope', x: 140, y: 40 },
      { type: 'armchair', x: 172 },
      { type: 'telescope', x: 210 },
      { type: 'lampWall', x: 74, y: 10 },
    ],
  },
];

export const GAP = 12; // soffietto tra i vagoni
