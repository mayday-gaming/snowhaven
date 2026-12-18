// Arredi nuovi e composizione degli interni per ogni tipo di stanza.
// Le stanze usano lo stesso sistema di arredi del treno (props.js):
// coordinate locali con la linea del pavimento a FLOOR = 96.

import { PROPS, fire, flame, steam } from '../train/props.js';
import { R, box, circle, line, ramp, books, jar, FLOOR } from '../train/draw.js';
import { hash } from '../core/util.js';

const T = PROPS;

T.bunk = {
  label: 'Letto a castello', w: 34, h: 60,
  draw(ctx, p, th) {
    const x = p.x - 17, y = FLOOR, w = th.wood, f = th.fabric;
    R(ctx, x, y - 62, 3, 62, w.d); R(ctx, x + 31, y - 62, 3, 62, w.d);
    for (const by of [y - 10, y - 40]) {
      box(ctx, x + 2, by - 4, 30, 5, w);
      R(ctx, x + 3, by - 8, 28, 4, '#efe6d6');
      box(ctx, x + 3, by - 9, 8, 5, ramp('#f4ede0'));
      box(ctx, x + 11, by - 9, 20, 5, f); R(ctx, x + 11, by - 9, 20, 1, f.ll);
    }
    for (let j = y - 60; j < y - 12; j += 6) R(ctx, x + 31, j, 3, 1, w.l);
  },
};
T.woodpile = {
  label: 'Catasta', w: 40, h: 26,
  draw(ctx, p) {
    const x = p.x - 20, y = FLOOR;
    for (let row = 0; row < 4; row++) for (let i = 0; i < 6 - (row > 2 ? 2 : 0); i++) {
      const cx = x + 4 + i * 6 + (row % 2) * 3, cy = y - 4 - row * 6;
      circle(ctx, cx, cy, 3, row % 2 ? '#8a5a3a' : '#7a4c32');
      circle(ctx, cx, cy, 2, '#d8b088'); R(ctx, cx, cy, 1, 1, '#a8784e');
    }
    R(ctx, x, y - 2, 40, 2, '#5a3a2a');
  },
};
T.chopBlock = {
  label: 'Ceppo', w: 14, h: 16,
  draw(ctx, p) {
    const x = p.x - 7, y = FLOOR;
    box(ctx, x, y - 10, 14, 10, ramp('#8a5a3a')); R(ctx, x + 1, y - 10, 12, 2, '#d8b088');
    line(ctx, x + 6, y - 11, x + 10, y - 22, '#6a4a32'); R(ctx, x + 8, y - 24, 6, 3, '#a0a0aa');
  },
};
T.hutch = {
  label: 'Conigliera', w: 36, h: 30,
  draw(ctx, p, th) {
    const x = p.x - 18, y = FLOOR, w = th.wood;
    box(ctx, x, y - 30, 36, 30, w);
    R(ctx, x + 2, y - 27, 32, 12, '#3a2a22'); R(ctx, x + 2, y - 13, 32, 10, '#3a2a22');
    for (let i = x + 3; i < x + 34; i += 3) { R(ctx, i, y - 27, 1, 12, '#9a9aa4'); R(ctx, i, y - 13, 1, 10, '#9a9aa4'); }
    R(ctx, x + 2, y - 15, 32, 2, w.b);
    R(ctx, x + 3, y - 7, 30, 4, '#d8c070');
  },
  dyn(ctx, p, th, g) {
    // coniglietti d'angora, batuffoli bianchi che si muovono
    const x = p.x - 18, y = FLOOR;
    for (let k = 0; k < 3; k++) {
      const bx = x + 6 + ((k * 11 + Math.floor(g.t * 0.6 + k) * 3) % 24);
      const by = k === 1 ? y - 19 : y - 6;
      const hop = Math.sin(g.t * 3 + k * 2) > 0.92 ? 1 : 0;
      R(ctx, bx, by - 4 - hop, 6, 4, '#f6f2ea'); R(ctx, bx + 4, by - 6 - hop, 3, 3, '#f6f2ea');
      R(ctx, bx + 5, by - 8 - hop, 1, 2, '#efe0e0'); R(ctx, bx + 6, by - 5 - hop, 1, 1, '#3a2020');
    }
  },
};
T.beehive = {
  label: 'Arnia', w: 16, h: 26,
  draw(ctx, p) {
    const x = p.x - 8, y = FLOOR;
    R(ctx, x + 2, y - 4, 2, 4, '#5a3a2a'); R(ctx, x + 12, y - 4, 2, 4, '#5a3a2a');
    for (let k = 0; k < 3; k++) box(ctx, x, y - 10 - k * 7, 16, 7, ramp(k % 2 ? '#e8c86a' : '#f2d27a'));
    R(ctx, x - 1, y - 27, 18, 3, '#c8a050');
    R(ctx, x + 6, y - 6, 4, 1, '#3a2a22');
  },
  dyn(ctx, p, th, g) {
    for (let k = 0; k < 3; k++) {
      const a = g.t * 1.6 + k * 2.1 + p.x;
      R(ctx, Math.round(p.x + Math.cos(a) * 10), Math.round(FLOOR - 20 + Math.sin(a * 1.7) * 6), 1, 1, '#3a2a10');
    }
  },
};
T.dipVat = {
  label: 'Vasca della cera', w: 30, h: 34, light: true,
  draw(ctx, p) {
    const x = p.x - 15, y = FLOOR;
    box(ctx, x + 2, y - 14, 26, 14, ramp('#6a6a72'));
    R(ctx, x + 4, y - 14, 22, 2, '#e8c86a');
    R(ctx, x, y - 34, 30, 2, '#6b4a32'); R(ctx, x + 2, y - 32, 1, 18, '#6b4a32'); R(ctx, x + 27, y - 32, 1, 18, '#6b4a32');
    for (let k = 0; k < 6; k++) { R(ctx, x + 5 + k * 4, y - 32, 1, 4, '#c8b898'); R(ctx, x + 4 + k * 4, y - 28, 3, 9 - (k % 3), '#f6e6c0'); }
  },
  dyn(ctx, p, th, g) { steam(ctx, p.x, FLOOR - 15, g.t * 0.5, 2, 3, 10, 0.35); },
  lights: (p) => [{ x: p.x, y: FLOOR - 16, r: 22, col: 'candle', a: 0.5 }],
};
T.press = {
  label: 'Torchio', w: 30, h: 40,
  draw(ctx, p, th) {
    const x = p.x - 15, y = FLOOR, w = th.wood;
    R(ctx, x + 2, y - 40, 4, 40, w.d); R(ctx, x + 24, y - 40, 4, 40, w.d);
    box(ctx, x, y - 42, 30, 5, w);
    box(ctx, x + 4, y - 16, 22, 5, w);
    R(ctx, x + 6, y - 19, 18, 3, '#f2ead6');
    R(ctx, x + 14, y - 37, 2, 14, '#8a8a92');
  },
  dyn(ctx, p, th, g) {
    const x = p.x - 15, y = FLOOR;
    const k = (Math.sin(g.t * 1.4) + 1) / 2;
    R(ctx, x + 7, y - 24 + Math.round(k * 3), 16, 3, '#5a5a62');
    line(ctx, x + 15, y - 30, x + 15 + Math.cos(g.t * 1.4) * 9, y - 30 + Math.sin(g.t * 1.4) * 2, '#3a3a42');
  },
};
T.paperStack = {
  label: 'Carta', w: 18, h: 14,
  draw(ctx, p) {
    const x = p.x - 9, y = FLOOR;
    for (let k = 0; k < 5; k++) R(ctx, x + (k % 2), y - 3 - k * 2, 16, 2, k % 2 ? '#f2ead6' : '#e6dcc4');
    R(ctx, x + 3, y - 13, 10, 2, '#7a3b32');
  },
};
T.piano = {
  label: 'Pianoforte', w: 40, h: 34,
  draw(ctx, p) {
    const x = p.x - 20, y = FLOOR;
    const c = ramp('#3a2226');
    box(ctx, x, y - 34, 40, 30, c);
    R(ctx, x + 2, y - 32, 36, 2, c.l);
    R(ctx, x + 3, y - 18, 34, 4, '#f6f2ea');
    for (let i = x + 4; i < x + 37; i += 3) R(ctx, i, y - 18, 1, 2, '#2a1a1e');
    R(ctx, x + 3, y - 4, 3, 4, c.d); R(ctx, x + 34, y - 4, 3, 4, c.d);
    R(ctx, x + 14, y - 30, 12, 8, '#f2ead6'); R(ctx, x + 15, y - 28, 10, 1, '#8a7a6a'); R(ctx, x + 15, y - 26, 8, 1, '#8a7a6a');
    // sgabello
    box(ctx, x + 12, y - 9, 16, 3, ramp('#6b3f2a')); R(ctx, x + 14, y - 6, 2, 6, '#5a3a2a'); R(ctx, x + 24, y - 6, 2, 6, '#5a3a2a');
  },
};
T.cello = {
  label: 'Violoncello', w: 14, h: 40,
  draw(ctx, p) {
    const x = p.x, y = FLOOR;
    const c = ramp('#a0582a');
    for (let j = 0; j < 24; j++) { const w = Math.round(5 + Math.sin((j / 24) * Math.PI) * 2 - (j > 9 && j < 13 ? 2 : 0)); R(ctx, x - w, y - 4 - j, w * 2, 1, j < 3 ? c.d : c.b); }
    R(ctx, x - 1, y - 40, 2, 14, '#2a1a10'); R(ctx, x - 2, y - 42, 4, 3, '#2a1a10');
    R(ctx, x, y - 4, 1, 4, '#6a6a6a');
    R(ctx, x - 3, y - 16, 1, 2, '#2a1a10'); R(ctx, x + 2, y - 16, 1, 2, '#2a1a10');
  },
};
T.crates = {
  label: 'Casse', w: 44, h: 34,
  draw(ctx, p, th) {
    const x = p.x - 22, y = FLOOR;
    const cw = ramp('#a8784e');
    const stack = [[0, 0, 16, 14], [16, 0, 14, 12], [30, 0, 14, 16], [4, 14, 14, 12], [20, 12, 16, 14], [8, 26, 12, 9]];
    for (const [dx, dy, w, h] of stack) {
      box(ctx, x + dx, y - dy - h, w, h, cw);
      line(ctx, x + dx + 1, y - dy - 2, x + dx + w - 2, y - dy - h + 1, cw.d);
    }
    R(ctx, x + 32, y - 22, 10, 4, '#efe2c4'); R(ctx, x + 32, y - 22, 10, 1, '#d8c8a8');
  },
};
T.shopCounter = {
  label: 'Bancone', w: 56, h: 36,
  draw(ctx, p, th) {
    const x = p.x - 28, y = FLOOR, w = th.wood;
    box(ctx, x, y - 22, 56, 22, w);
    for (let i = 0; i < 3; i++) box(ctx, x + 2 + i * 18, y - 18, 16, 14, w);
    R(ctx, x - 1, y - 24, 58, 3, w.l);
    // bilancia d'ottone
    R(ctx, x + 8, y - 34, 1, 10, '#c8a050'); R(ctx, x + 2, y - 34, 13, 1, '#c8a050');
    R(ctx, x + 1, y - 30, 5, 2, '#c8a050'); R(ctx, x + 11, y - 29, 5, 2, '#c8a050');
    jar(ctx, x + 36, y - 24, 6, 9, '#e8904a'); jar(ctx, x + 44, y - 24, 6, 7, '#8ac07a');
    R(ctx, x + 22, y - 28, 10, 4, '#c8904a');
  },
};
T.fountain = {
  label: 'Fontanella', w: 30, h: 26,
  draw(ctx, p) {
    const x = p.x - 15, y = FLOOR;
    box(ctx, x, y - 10, 30, 10, ramp('#9aa0a8'));
    R(ctx, x + 2, y - 10, 26, 2, '#7ab0d0');
    R(ctx, x + 13, y - 24, 4, 14, '#9aa0a8'); R(ctx, x + 10, y - 26, 10, 3, '#b0b8c0');
  },
  dyn(ctx, p, th, g) {
    for (let k = 0; k < 6; k++) {
      const ph = (g.t * 1.2 + k / 6) % 1;
      const side = k % 2 ? 1 : -1;
      R(ctx, Math.round(p.x + side * ph * 8), Math.round(FLOOR - 26 + ph * ph * 16), 1, 1, 'rgba(180,220,240,0.9)');
    }
  },
};
T.wheat = {
  label: 'Aiuola di grano', w: 60, h: 22,
  draw(ctx, p) {
    const w = p.w || 60, x = p.x - w / 2, y = FLOOR;
    box(ctx, x, y - 8, w, 8, ramp('#8a5a3a'));
    R(ctx, x + 1, y - 8, w - 2, 2, '#4a3226');
  },
  dyn(ctx, p, th, g) {
    const w = p.w || 60, x = p.x - w / 2, y = FLOOR - 8;
    for (let i = 2; i < w - 2; i += 3) {
      const h = 10 + (hash(i, p.x) * 6) | 0;
      const sw = Math.round(Math.sin(g.t * 1.3 + i * 0.3) * 1.2);
      R(ctx, x + i, y - h, 1, h, '#7a9a4a');
      R(ctx, x + i + sw, y - h - 3, 2, 4, '#e8c86a');
    }
  },
};
T.pool = {
  label: 'Vasca termale', w: 70, h: 18,
  draw(ctx, p) {
    const w = p.w || 70, x = p.x - w / 2, y = FLOOR;
    box(ctx, x, y - 14, w, 14, ramp('#b0a898'));
    R(ctx, x + 3, y - 12, w - 6, 9, '#5aa8c8');
    R(ctx, x + 3, y - 12, w - 6, 1, '#a8e0f0');
  },
  dyn(ctx, p, th, g) {
    const w = p.w || 70, x = p.x - w / 2;
    for (let k = 0; k < Math.floor(w / 14); k++) steam(ctx, x + 8 + k * 14, FLOOR - 14, g.t * 0.5, k + p.x, 3, 22, 0.4);
    for (let i = 0; i < w - 8; i += 4) R(ctx, x + 4 + i, FLOOR - 12 + (Math.sin(g.t * 2 + i) > 0.6 ? 1 : 0), 2, 1, '#c8f0ff');
  },
};
T.starChart = {
  label: 'Carta celeste', w: 30, h: 24, wall: true,
  draw(ctx, p) {
    const x = p.x - 15, y = p.y;
    box(ctx, x, y, 30, 22, ramp('#c8a050'));
    R(ctx, x + 2, y + 2, 26, 18, '#1a2a5a');
    for (let k = 0; k < 14; k++) R(ctx, x + 3 + ((hash(k, p.x) * 24) | 0), y + 3 + ((hash(k + 9, p.x) * 16) | 0), 1, 1, '#f2ead6');
    line(ctx, x + 6, y + 6, x + 12, y + 10, 'rgba(240,230,200,0.5)'); line(ctx, x + 12, y + 10, x + 20, y + 8, 'rgba(240,230,200,0.5)');
  },
};
T.bigScope = {
  label: 'Grande cannocchiale', w: 30, h: 56,
  draw(ctx, p) {
    const x = p.x, y = FLOOR, br = ramp('#b48a4a');
    line(ctx, x, y - 30, x - 10, y, br.d); line(ctx, x, y - 30, x + 10, y, br.d); line(ctx, x, y - 30, x, y, br.d);
    for (let k = 0; k < 30; k++) { const xx = x - 10 + k, yy = y - 30 - k * 0.9; R(ctx, Math.round(xx), Math.round(yy) - 3, 1, k < 8 ? 4 : 5, k > 25 ? br.ll : br.b); }
  },
};
T.loom = {
  label: 'Telaio', w: 34, h: 40,
  draw(ctx, p, th) {
    const x = p.x - 17, y = FLOOR, w = th.wood;
    R(ctx, x + 2, y - 40, 3, 40, w.d); R(ctx, x + 29, y - 40, 3, 40, w.d);
    R(ctx, x, y - 40, 34, 3, w.b); R(ctx, x, y - 14, 34, 3, w.b);
    for (let i = x + 6; i < x + 29; i += 2) R(ctx, i, y - 37, 1, 23, '#e8e0d0');
    for (let j = y - 30; j < y - 15; j += 2) R(ctx, x + 6, j, 23, 1, j % 4 ? '#c8504a' : '#e8c86a');
  },
};
T.mannequin = {
  label: 'Manichino', w: 14, h: 40,
  draw(ctx, p) {
    const x = p.x, y = FLOOR;
    R(ctx, x - 4, y - 2, 9, 2, '#5a3a2a'); R(ctx, x, y - 14, 1, 12, '#5a3a2a');
    box(ctx, x - 6, y - 34, 13, 20, ramp('#6a8a9a'));
    for (let j = y - 32; j < y - 16; j += 3) R(ctx, x - 5, j, 11, 1, '#8aaaba');
    R(ctx, x - 2, y - 38, 5, 4, '#d8c8b0');
  },
};

// ---------------- composizione degli interni ----------------
// Ogni stanza è larga 80 px per slot e alta 72 (FLOOR → 68).
// Restituisce { props, spots } con spot: { x, pose, dy, face } (dy relativo al pavimento).
export function roomLayout(type, size, level) {
  const W = size * 80;
  const props = [];
  const spots = [];
  const add = (p) => { props.push(p); return p; };
  const per = (fn) => { for (let s = 0; s < size; s++) fn(s * 80, s); };
  const deco = () => {
    if (level >= 2) add({ type: 'lampWall', x: W - 12, y: 20 });
    if (level >= 3) add({ type: 'fairy', x0: 4, x1: W - 4, y: 4 });
  };
  switch (type) {
    case 'cuccette':
      per((o, s) => {
        add({ type: 'bunk', x: o + 22 });
        if (level >= 2 || size === 1) add({ type: 'nightstand', x: o + 50 });
        add({ type: 'bunk', x: o + 62 + (level >= 2 ? 6 : 0) });
        spots.push({ x: o + 20, pose: 'sleep', dy: -14, bunk: true }, { x: o + 20, pose: 'sleep', dy: -44, bunk: true }, { x: o + 60, pose: 'sleep', dy: -14, bunk: true }, { x: o + 60, pose: 'sleep', dy: -44, bunk: true });
        if (s === 0) add({ type: 'rug', x: o + 40, w: 40 });
      });
      add({ type: 'pendant', x: W / 2, len: 6 });
      break;
    case 'mensa':
      per((o) => {
        add({ type: 'diningTable', x: o + 40 });
        spots.push({ x: o + 18, pose: 'drink', dy: -11, face: 1 }, { x: o + 62, pose: 'drink', dy: -11, face: -1 });
        add({ type: 'pendant', x: o + 40, len: 8 });
      });
      add({ type: 'shelfWall', x: 20, y: 14, w: 28, kind: 'cups' });
      if (size >= 2) add({ type: 'stove', x: W - 24 });
      deco();
      break;
    case 'serra':
      add({ type: 'growLight', x: W / 2, y: 4 });
      per((o) => { add({ type: 'wheat', x: o + 40, w: 62 }); spots.push({ x: o + 20, pose: 'water' }, { x: o + 60, pose: 'crouch' }); });
      add({ type: 'hangingPlant', x: 10, y: 10 });
      if (level >= 2) add({ type: 'hangingPlant', x: W - 10, y: 14 });
      add({ type: 'wateringCan', x: W - 8 });
      break;
    case 'legnaia':
      per((o) => { add({ type: 'woodpile', x: o + 26 }); add({ type: 'chopBlock', x: o + 60 }); spots.push({ x: o + 52, pose: 'cook' }, { x: o + 12, pose: 'reach' }); });
      add({ type: 'lantern', x: W / 2, y: 6 });
      break;
    case 'forno':
      per((o, s) => {
        if (s === 0) { add({ type: 'range', x: o + 22 }); spots.push({ x: o + 46, pose: 'cook', face: -1 }); }
        else { add({ type: 'counter', x: o + 40 }); spots.push({ x: o + 40, pose: 'cook' }); }
      });
      if (size === 1) { add({ type: 'shelfWall', x: 60, y: 22, w: 22, kind: 'jars' }); spots.push({ x: 66, pose: 'cook' }); }
      add({ type: 'hangingHerbs', x: W - 24, y: 2 });
      deco();
      break;
    case 'magazzino':
      per((o) => { add({ type: 'crates', x: o + 28 }); add({ type: 'shelfWall', x: o + 62, y: 18, w: 26, kind: 'jars', seed: o }); });
      add({ type: 'lantern', x: W - 14, y: 6 });
      break;
    case 'conigliera':
      per((o) => { add({ type: 'hutch', x: o + 24 }); spots.push({ x: o + 52, pose: 'pet' }, { x: o + 66, pose: 'crouch' }); });
      add({ type: 'plant', x: W - 8, seed: 4 });
      deco();
      break;
    case 'sartoria':
      per((o, s) => {
        if (s % 2 === 0) { add({ type: 'loom', x: o + 24 }); spots.push({ x: o + 46, pose: 'cook', face: -1 }); }
        else { add({ type: 'mannequin', x: o + 18 }); add({ type: 'knitChair', x: o + 52 }); spots.push({ x: o + 52, pose: 'knit', dy: -11 }); }
      });
      if (size === 1) spots.push({ x: 62, pose: 'knit', dy: 0 });
      add({ type: 'shelfWall', x: W - 20, y: 14, w: 26, kind: 'yarn' });
      deco();
      break;
    case 'apiario':
      per((o) => { add({ type: 'beehive', x: o + 16 }); add({ type: 'beehive', x: o + 36 }); add({ type: 'plant', x: o + 62, seed: o + 3 }); spots.push({ x: o + 50, pose: 'crouch' }); });
      add({ type: 'growLight', x: W / 2, y: 4 });
      break;
    case 'candele':
      per((o) => { add({ type: 'dipVat', x: o + 26 }); spots.push({ x: o + 50, pose: 'cook', face: -1 }); add({ type: 'candle', x: o + 66, y: 96, tall: true }); });
      add({ type: 'shelfWall', x: W - 22, y: 16, w: 30, kind: 'bottles' });
      deco();
      break;
    case 'biblioteca':
      per((o, s) => {
        add({ type: 'bookshelf', x: o + 18, seed: s + 3 });
        add({ type: 'armchair', x: o + 52, read: true });
        spots.push({ x: o + 52, pose: 'read', dy: -11 });
      });
      add({ type: 'lampFloor', x: W - 10 });
      add({ type: 'rug', x: W / 2, w: W - 20 });
      deco();
      break;
    case 'musica':
      per((o, s) => {
        if (s === 0) { add({ type: 'piano', x: o + 26 }); spots.push({ x: o + 26, pose: 'sit', dy: -9, face: -1 }); add({ type: 'cello', x: o + 62 }); spots.push({ x: o + 70, pose: 'sit', dy: -11 }); }
        else { add({ type: 'armchair', x: o + 24 }); add({ type: 'armchair', x: o + 56, alt: true }); spots.push({ x: o + 24, pose: 'sit', dy: -11 }, { x: o + 56, pose: 'sit', dy: -11 }); }
      });
      add({ type: 'rug', x: W / 2, w: W - 16 });
      add({ type: 'pendant', x: W / 2, len: 6 });
      deco();
      break;
    case 'tipografia':
      per((o) => { add({ type: 'press', x: o + 24 }); add({ type: 'paperStack', x: o + 60 }); spots.push({ x: o + 46, pose: 'cook', face: -1 }); });
      add({ type: 'shelfWall', x: W - 22, y: 16, w: 30, kind: 'books', seed: 9 });
      deco();
      break;
    case 'terme':
      add({ type: 'pool', x: W / 2, w: W - 24 });
      per((o) => { spots.push({ x: o + 26, pose: 'bathe', dy: -6 }, { x: o + 54, pose: 'bathe', dy: -6 }); });
      add({ type: 'candle', x: 6, y: 96 }); add({ type: 'candle', x: W - 6, y: 96, tall: true });
      add({ type: 'towelRack', x: W / 2, y: 18 });
      break;
    case 'osservatorio':
      add({ type: 'bigScope', x: 30 });
      spots.push({ x: 46, pose: 'reach', face: -1 });
      if (size >= 2) { add({ type: 'desk', x: 120 }); spots.push({ x: 100, pose: 'cook' }); }
      add({ type: 'starChart', x: W - 24, y: 16 });
      add({ type: 'globe', x: W - 16 });
      break;
    case 'giardino':
      add({ type: 'fountain', x: W / 2 });
      per((o) => { add({ type: 'plant', x: o + 10, seed: o + 1 }); add({ type: 'bench', x: o + 44 }); spots.push({ x: o + 36, pose: 'sit', dy: -12 }); add({ type: 'plant', x: o + 72, seed: o + 7 }); });
      add({ type: 'hangingPlant', x: 20, y: 8 }); add({ type: 'hangingPlant', x: W - 20, y: 12 });
      break;
    case 'emporio':
      add({ type: 'shopCounter', x: 36 });
      spots.push({ x: 36, pose: 'cook', face: 1, behind: true });
      per((o, s) => { if (s > 0) add({ type: 'crates', x: o + 40 }); });
      add({ type: 'shelfWall', x: W - 20, y: 14, w: 28, kind: 'jars', seed: 3 });
      add({ type: 'lampWall', x: 70, y: 18 });
      break;
    default:
      break;
  }
  // posti per chi passa a riposare (stanze di benessere)
  return { props, spots };
}
