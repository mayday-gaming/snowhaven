// Catalogo degli arredi: disegno statico, animazioni, luci e azioni.
// Coordinate locali del vagone: x orizzontale, FLOOR = linea del pavimento.

import { R, box, planks, circle, line, books, jar, ramp, FLOOR } from './draw.js';
import { hash, clamp } from '../core/util.js';

const T = {};
export const PROPS = T;

const flick = (t, seed, k = 1) => 0.85 + 0.15 * k * (Math.sin(t * 9 + seed) * 0.5 + Math.sin(t * 23 + seed * 3) * 0.3 + Math.sin(t * 3.1 + seed) * 0.2);

// fiamma animata (candela, lampade a olio)
export function flame(ctx, x, y, t, seed, s = 1) {
  const f = Math.sin(t * 12 + seed) > 0.2 ? 1 : 0;
  const h = Math.round(3 * s + f);
  R(ctx, x - 1, y - h + 1, 2, h, '#ff9a3c');
  R(ctx, x - 1 + (Math.sin(t * 7 + seed) > 0 ? 1 : 0), y - h, 1, 1, '#ffd27a');
  R(ctx, x, y - h + 2, 1, Math.max(1, h - 2), '#fff3c4');
}

// vapore che sale (bevande, pentole, vasca)
export function steam(ctx, x, y, t, seed, n = 3, hgt = 14, a = 0.5) {
  for (let i = 0; i < n; i++) {
    const ph = ((t * 0.5 + i / n + seed * 0.13) % 1);
    const yy = y - ph * hgt;
    const xx = x + Math.sin(ph * 6 + seed + i) * 2.2 + (i - (n - 1) / 2) * 1.5;
    ctx.fillStyle = `rgba(255,255,255,${a * Math.sin(Math.PI * ph)})`;
    ctx.fillRect(Math.round(xx), Math.round(yy), ph > 0.5 ? 2 : 1, ph > 0.5 ? 2 : 1);
  }
}

// fuoco pixel art (stufa, focolare della locomotiva)
export function fire(ctx, x, y, w, h, t, seed, intensity = 1) {
  const cols = ['#7a1f12', '#c2401c', '#f07a22', '#ffb43c', '#ffe38a'];
  for (let i = 0; i < w; i++) {
    const n = Math.sin(t * 8 + i * 1.7 + seed) * 0.5 + Math.sin(t * 13.3 + i * 0.9) * 0.3 + Math.sin(t * 4.1 + i * 2.3 + seed) * 0.2;
    const center = 1 - Math.abs(i - (w - 1) / 2) / (w / 2);
    const hh = Math.max(1, Math.round((h * (0.35 + 0.65 * center) + n * 2.5) * intensity));
    for (let j = 0; j < hh; j++) {
      const k = j / hh;
      const ci = clamp(Math.floor((1 - k) * 4.2 + center * 0.6), 0, 4);
      ctx.fillStyle = cols[ci];
      ctx.fillRect(x + i, y - j - 1, 1, 1);
    }
  }
  // braci
  for (let i = 0; i < w; i += 2) {
    ctx.fillStyle = Math.sin(t * 5 + i * 3 + seed) > 0 ? '#ff6a2a' : '#a02a14';
    ctx.fillRect(x + i, y, 2, 1);
  }
  // scintille
  for (let s = 0; s < 3; s++) {
    const ph = (t * 0.7 + s * 0.37 + seed) % 1;
    ctx.fillStyle = `rgba(255,200,120,${1 - ph})`;
    ctx.fillRect(Math.round(x + w / 2 + Math.sin(ph * 9 + s) * w * 0.4), Math.round(y - h * intensity - ph * 8), 1, 1);
  }
}

function legs(ctx, x0, x1, y, h, rp) {
  R(ctx, x0, y - h, 2, h, rp.d);
  R(ctx, x1 - 2, y - h, 2, h, rp.d);
}

// ---------------- Salotto ----------------
T.sofa = {
  label: 'Divano', w: 58, h: 26, movable: true,
  draw(ctx, p, th) {
    const x = p.x - 29, y = FLOOR;
    const f = th.fabric, w = th.wood;
    R(ctx, x + 3, y - 2, 3, 3, w.dd); R(ctx, x + 52, y - 2, 3, 3, w.dd);
    box(ctx, x + 2, y - 27, 54, 16, f); // schienale
    for (let i = 0; i < 3; i++) { box(ctx, x + 5 + i * 16, y - 25, 16, 12, f); R(ctx, x + 6 + i * 16, y - 23, 14, 1, f.ll); }
    box(ctx, x + 4, y - 13, 50, 10, f); // seduta
    R(ctx, x + 5, y - 12, 48, 1, f.ll);
    box(ctx, x, y - 19, 8, 17, f); box(ctx, x + 50, y - 19, 8, 17, f); // braccioli
    R(ctx, x + 1, y - 18, 6, 2, f.ll); R(ctx, x + 51, y - 18, 6, 2, f.ll);
    // cuscino decorativo e coperta piegata
    const a = th.accent;
    box(ctx, x + 9, y - 21, 9, 8, a); R(ctx, x + 11, y - 18, 5, 1, a.ll);
    const k = th.knit;
    box(ctx, x + 38, y - 16, 12, 5, k); R(ctx, x + 39, y - 15, 10, 1, k.ll); R(ctx, x + 39, y - 13, 10, 1, k.d);
  },
  actions: () => [{ id: 'sit', label: 'Siediti' }, { id: 'blanket', label: 'Coperta e relax' }],
  seat: { dx: 4, dy: -12 },
};

T.armchair = {
  label: 'Poltrona', w: 26, h: 30, movable: true,
  draw(ctx, p, th) {
    const x = p.x - 13, y = FLOOR;
    const f = p.alt ? th.accent : th.fabric, w = th.wood;
    R(ctx, x + 3, y - 2, 2, 3, w.dd); R(ctx, x + 21, y - 2, 2, 3, w.dd);
    box(ctx, x + 3, y - 31, 20, 22, f);
    R(ctx, x + 5, y - 29, 16, 1, f.ll);
    R(ctx, x + 12, y - 28, 1, 16, f.d);
    box(ctx, x + 4, y - 12, 18, 9, f);
    box(ctx, x, y - 19, 6, 16, f); box(ctx, x + 20, y - 19, 6, 16, f);
    R(ctx, x + 1, y - 18, 4, 1, f.ll); R(ctx, x + 21, y - 18, 4, 1, f.ll);
  },
  actions: (p) => [{ id: 'sit', label: 'Siediti' }, ...(p.read ? [{ id: 'read', label: 'Leggi un libro' }] : []), { id: 'blanket', label: 'Coperta e relax' }],
  seat: { dx: 0, dy: -11 },
};

T.stove = {
  label: 'Stufa', w: 28, h: 40, light: true,
  draw(ctx, p, th) {
    const x = p.x - 14, y = FLOOR;
    // piastrelle dietro la stufa
    for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) box(ctx, x - 2 + i * 8, y - 52 + j * 8, 8, 8, ramp(((i + j) & 1) ? '#c9b8a2' : '#b8a48c'), { noSh: true });
    // canna fumaria
    box(ctx, x + 10, -6, 7, y - 42 + 6, ramp('#3a3536'));
    R(ctx, x + 9, y - 60, 9, 2, '#2a2627');
    // corpo
    box(ctx, x + 1, y - 36, 26, 33, ramp('#33302f'));
    R(ctx, x, y - 38, 28, 3, '#4a4544'); R(ctx, x, y - 38, 28, 1, '#6a6463');
    R(ctx, x + 2, y - 4, 4, 4, '#2a2627'); R(ctx, x + 22, y - 4, 4, 4, '#2a2627');
    // sportello in vetro
    R(ctx, x + 5, y - 30, 18, 19, '#1a1716');
    R(ctx, x + 6, y - 29, 16, 17, '#120c0a');
    R(ctx, x + 4, y - 31, 20, 1, '#5a5453');
    R(ctx, x + 24, y - 24, 2, 5, '#b08a4a');
    // legna accanto
    for (let i = 0; i < 4; i++) { R(ctx, x + 30, y - 4 - i * 3, 10, 3, i & 1 ? '#7a4c32' : '#8f5a3a'); R(ctx, x + 39, y - 4 - i * 3, 1, 3, '#d2b48c'); }
  },
  dyn(ctx, p, th, g) {
    const x = p.x - 14, y = FLOOR;
    const k = (p.s && p.s.stoke > 0) ? 1.25 : 1;
    fire(ctx, x + 7, y - 13, 14, 12, g.t, 1, k);
    // riflesso sul vetro
    R(ctx, x + 7, y - 28, 1, 5, 'rgba(255,255,255,0.15)');
    // bagliore sul pavimento
    ctx.fillStyle = `rgba(255,150,60,${0.18 * flick(g.t, 2)})`;
    ctx.fillRect(x - 8, y + 1, 44, 3);
  },
  lights: (p, g) => [{ x: p.x, y: FLOOR - 20, r: 70, col: 'fire', a: 0.95 * flick(g.t, 4) * ((p.s && p.s.stoke > 0) ? 1.2 : 1) }],
  actions: () => [{ id: 'stoke', label: 'Attizza il fuoco' }, { id: 'warm', label: 'Scaldati le mani' }],
  fire: true,
};

T.tableLow = {
  label: 'Tavolino', w: 26, h: 12, movable: true,
  draw(ctx, p, th) {
    const x = p.x - 13, y = FLOOR, w = th.wood;
    R(ctx, x + 2, y - 9, 2, 9, w.d); R(ctx, x + 22, y - 9, 2, 9, w.d);
    box(ctx, x, y - 12, 26, 4, w);
    R(ctx, x + 4, y - 4, 18, 1, w.d);
  },
  dyn: (ctx, p, th, g) => servedItem(ctx, p, g, FLOOR - 12, p.x + 6),
  actions: (p, game) => serveActions(p, game),
  surface: FLOOR - 12,
};

T.sideTable = {
  label: 'Tavolino', w: 14, h: 20, movable: true,
  draw(ctx, p, th) {
    const x = p.x - 7, y = FLOOR, w = th.wood;
    R(ctx, x + 6, y - 18, 2, 18, w.d);
    R(ctx, x + 2, y - 2, 10, 2, w.d);
    box(ctx, x, y - 21, 14, 4, w);
  },
  dyn: (ctx, p, th, g) => servedItem(ctx, p, g, FLOOR - 21, p.x + 2),
  actions: (p, game) => serveActions(p, game),
};

T.radio = {
  label: 'Radio', w: 22, h: 34, movable: true,
  draw(ctx, p, th) {
    const x = p.x - 11, y = FLOOR, w = th.wood;
    // mobiletto
    box(ctx, x, y - 18, 22, 18, w); R(ctx, x + 2, y - 15, 18, 1, w.d); R(ctx, x + 10, y - 13, 2, 2, ramp('#c8a050').b);
    // radio d'epoca
    box(ctx, x + 1, y - 34, 20, 16, ramp('#6b3f2a'));
    R(ctx, x + 3, y - 32, 16, 1, '#8f5a3a');
    R(ctx, x + 3, y - 31, 9, 10, '#3a2a22');
    for (let j = 0; j < 9; j += 2) R(ctx, x + 3, y - 31 + j, 9, 1, '#5a4030');
    R(ctx, x + 13, y - 31, 6, 4, '#2a2018');
    circle(ctx, x + 14, y - 23, 1, '#c8a050'); circle(ctx, x + 18, y - 23, 1, '#c8a050');
  },
  dyn(ctx, p, th, g) {
    const x = p.x - 11, y = FLOOR;
    const on = g.musicOn;
    R(ctx, x + 13, y - 31, 6, 4, on ? '#e8b060' : '#2a2018');
    if (on) R(ctx, x + 14 + Math.floor((g.track % 4)), y - 31, 1, 4, '#7a2010');
    if (on) {
      // note musicali che fluttuano
      for (let i = 0; i < 2; i++) {
        const ph = (g.t * 0.35 + i * 0.5) % 1;
        const nx = x + 16 + Math.sin(ph * 6 + i) * 4, ny = y - 36 - ph * 18;
        ctx.fillStyle = `rgba(255,230,180,${0.7 * Math.sin(Math.PI * ph)})`;
        ctx.fillRect(Math.round(nx), Math.round(ny), 1, 3);
        ctx.fillRect(Math.round(nx) - 1, Math.round(ny) + 2, 2, 1);
        ctx.fillRect(Math.round(nx), Math.round(ny), 2, 1);
      }
    }
  },
  lights: (p, g) => (g.musicOn ? [{ x: p.x + 5, y: FLOOR - 29, r: 14, col: 'warm', a: 0.5 }] : []),
  actions: (p, game) => [
    { id: 'radioNext', label: 'Cambia brano' },
    { id: 'radioToggle', label: game.save.settings.musicOn ? 'Spegni la radio' : 'Accendi la radio' },
    { id: 'radioTimer', label: 'Timer di studio o buonanotte' },
    { id: 'mixer', label: 'Mixer audio' },
  ],
};

T.bookshelf = {
  label: 'Libreria', w: 34, h: 62, movable: true,
  draw(ctx, p, th) {
    const x = p.x - 17, y = FLOOR, w = th.wood;
    box(ctx, x, y - 64, 34, 64, w);
    R(ctx, x + 2, y - 62, 30, 60, w.dd);
    for (let s = 0; s < 4; s++) {
      const sy = y - 50 + s * 15;
      books(ctx, x + 3, sy, 28, (p.seed || 3) + s * 11, 12);
      R(ctx, x + 2, sy, 30, 2, w.b); R(ctx, x + 2, sy, 30, 1, w.l);
    }
    R(ctx, x - 1, y - 66, 36, 3, w.d); R(ctx, x - 1, y - 66, 36, 1, w.l);
  },
  actions: () => [{ id: 'library', label: 'Sfoglia i libri' }],
};

T.rug = {
  label: 'Tappeto', w: 70, h: 4, movable: true, floor: true,
  draw(ctx, p, th) {
    const w = p.w || 70, x = p.x - w / 2, y = FLOOR;
    const a = th.rug;
    R(ctx, x, y - 1, w, 4, a.d);
    R(ctx, x + 1, y - 1, w - 2, 3, a.b);
    for (let i = 3; i < w - 3; i += 6) { R(ctx, x + i, y, 3, 1, a.ll); R(ctx, x + i + 3, y, 3, 1, a.dd); }
    for (let i = 0; i < w; i += 2) { R(ctx, x + i, y + 3, 1, 1, a.l); }
  },
};

T.lampFloor = {
  label: 'Lampada', w: 14, h: 52, movable: true, light: true,
  draw(ctx, p, th) {
    const x = p.x, y = FLOOR, br = ramp('#b48a4a');
    R(ctx, x - 4, y - 2, 9, 2, br.d);
    R(ctx, x, y - 46, 1, 44, br.b);
    R(ctx, x + 1, y - 46, 1, 44, br.d);
  },
  dyn(ctx, p, th, g) {
    const x = p.x, y = FLOOR, s = th.shade;
    const on = p.on !== false;
    for (let j = 0; j < 10; j++) {
      const w = 6 + Math.floor(j / 2);
      R(ctx, x - w + 1, y - 56 + j, w * 2, 1, on ? (j < 2 ? s.ll : s.l) : s.d);
    }
    if (on) R(ctx, x - 5, y - 46, 12, 1, '#fff0c8');
  },
  lights: (p) => (p.on !== false ? [{ x: p.x, y: FLOOR - 50, r: 64, col: 'warm', a: 0.95 }] : []),
  actions: (p) => [{ id: 'toggle', label: p.on !== false ? 'Spegni' : 'Accendi' }],
};

T.lampWall = {
  label: 'Applique', w: 8, h: 10, wall: true, light: true,
  draw(ctx, p, th) {
    const br = ramp('#b48a4a');
    R(ctx, p.x - 1, p.y + 4, 3, 5, br.d);
  },
  dyn(ctx, p, th) {
    const s = th.shade, on = p.on !== false;
    for (let j = 0; j < 6; j++) R(ctx, p.x - 2 - Math.floor(j / 2), p.y - 2 + j, 5 + Math.floor(j / 2) * 2, 1, on ? s.l : s.d);
    if (on) R(ctx, p.x - 4, p.y + 4, 9, 1, '#fff0c8');
  },
  lights: (p) => (p.on !== false ? [{ x: p.x, y: p.y + 3, r: 46, col: 'warm', a: 0.85 }] : []),
  actions: (p) => [{ id: 'toggle', label: p.on !== false ? 'Spegni' : 'Accendi' }],
};

T.pendant = {
  label: 'Lampadario', w: 14, h: 22, wall: true, light: true,
  draw() {},
  dyn(ctx, p, th, g) {
    const sw = Math.sin(g.t * 1.3 + p.x) * g.sway * 1.6;
    const len = p.len || 14;
    line(ctx, p.x, 0, p.x + sw, len, '#2a2420');
    const x = Math.round(p.x + sw), y = len;
    const s = th.shade, on = p.on !== false;
    for (let j = 0; j < 6; j++) R(ctx, x - 2 - j, y + j, 5 + j * 2, 1, on ? (j < 3 ? s.l : s.b) : s.d);
    if (on) { R(ctx, x - 2, y + 6, 5, 2, '#fff3d0'); }
  },
  lights: (p, g) => (p.on !== false ? [{ x: p.x + Math.sin(g.t * 1.3 + p.x) * g.sway * 1.6, y: (p.len || 14) + 8, r: 70, col: 'warm', a: 0.9 }] : []),
  actions: (p) => [{ id: 'toggle', label: p.on !== false ? 'Spegni' : 'Accendi' }],
};

T.candle = {
  label: 'Candela', w: 6, h: 12, wall: true, light: true,
  draw(ctx, p) {
    const y = p.y, x = p.x;
    R(ctx, x - 3, y - 1, 7, 2, '#b48a4a');
    R(ctx, x - 1, y - (p.tall ? 9 : 6), 3, p.tall ? 8 : 5, '#efe4cc');
    R(ctx, x + 1, y - (p.tall ? 9 : 6), 1, p.tall ? 8 : 5, '#cfc0a2');
  },
  dyn(ctx, p, th, g) {
    if (p.on === false) { R(ctx, p.x, p.y - (p.tall ? 10 : 7), 1, 1, '#3a3030'); return; }
    flame(ctx, p.x + 0.5, p.y - (p.tall ? 9 : 6), g.t, p.x * 0.37);
  },
  lights: (p, g) => (p.on !== false ? [{ x: p.x, y: p.y - (p.tall ? 12 : 9), r: 32, col: 'candle', a: 0.85 * flick(g.t, p.x, 1.6) }] : []),
  actions: (p) => [{ id: 'toggle', label: p.on !== false ? 'Spegni la candela' : 'Accendi la candela' }],
};

T.clock = {
  label: 'Orologio', w: 14, h: 14, wall: true,
  draw(ctx, p, th) {
    circle(ctx, p.x, p.y, 7, th.wood.dd);
    circle(ctx, p.x, p.y, 6, th.wood.b);
    circle(ctx, p.x, p.y, 5, '#f2e8d2');
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; R(ctx, p.x + Math.round(Math.sin(a) * 4), p.y - Math.round(Math.cos(a) * 4), 1, 1, '#8a7a6a'); }
  },
  dyn(ctx, p, th, g) {
    const h = g.hour;
    const ah = ((h % 12) / 12) * Math.PI * 2, am = ((h % 1)) * Math.PI * 2;
    line(ctx, p.x, p.y, p.x + Math.sin(ah) * 2.6, p.y - Math.cos(ah) * 2.6, '#2a2020');
    line(ctx, p.x, p.y, p.x + Math.sin(am) * 4, p.y - Math.cos(am) * 4, '#4a3a3a');
  },
  actions: () => [{ id: 'time', label: 'Che ore sono?' }],
};

T.frame = {
  label: 'Quadro', w: 24, h: 18, wall: true, movable: true,
  draw(ctx, p, th, game) {
    const w = p.w || 24, h = p.h || 18;
    const x = Math.round(p.x - w / 2), y = p.y;
    const fr = ramp(p.gold ? '#c8a050' : '#6b4a32');
    box(ctx, x, y, w, h, fr);
    const painting = p.painting && game && game.paintingById(p.painting);
    if (painting) {
      const c = game.paintingCanvas(painting);
      ctx.drawImage(c, x + 2, y + 2, w - 4, h - 4);
    } else {
      // piccolo paesaggio invernale dipinto
      const ix = x + 2, iy = y + 2, iw = w - 4, ih = h - 4;
      const sky = p.v === 1 ? ['#2b3a6a', '#7a5a8a'] : ['#7fa8d8', '#d8e6f2'];
      R(ctx, ix, iy, iw, ih, sky[0]);
      R(ctx, ix, iy + Math.floor(ih / 2), iw, Math.ceil(ih / 2), sky[1]);
      for (let i = 0; i < iw; i++) { const mh = Math.round(3 + Math.abs(Math.sin(i * 0.7 + (p.seed || 1))) * ih * 0.35); R(ctx, ix + i, iy + ih - 3 - mh, 1, mh, i % 3 ? '#e8eef6' : '#b0c0d8'); }
      R(ctx, ix, iy + ih - 3, iw, 3, '#f2f6fa');
      R(ctx, ix + 2, iy + ih - 7, 2, 4, '#2f4f4a'); R(ctx, ix + iw - 4, iy + ih - 6, 2, 3, '#2f4f4a');
      if (p.v === 1) R(ctx, ix + iw - 4, iy + 2, 2, 2, '#f2eed8');
    }
  },
  actions: (p) => (p.painting ? [{ id: 'look', label: 'Ammira il quadro' }] : [{ id: 'look', label: 'Ammira il quadro' }]),
};

T.plant = {
  label: 'Pianta', w: 18, h: 28, movable: true,
  draw(ctx, p) {
    const x = p.x, y = FLOOR;
    const pot = ramp(p.pot || '#b5653b');
    box(ctx, x - 6, y - 10, 12, 10, pot);
    R(ctx, x - 7, y - 11, 14, 2, pot.l);
    const g = ['#3f6f4a', '#4f8a56', '#2f5a3e', '#6aa060'];
    const s = p.seed || 2;
    for (let k = 0; k < 9; k++) {
      const a = -Math.PI / 2 + (hash(k, s) - 0.5) * 2.2;
      const len = 8 + hash(k, s + 1) * 12;
      const ex = x + Math.cos(a) * len, ey = y - 11 + Math.sin(a) * len;
      line(ctx, x, y - 11, ex, ey, '#3a5a34');
      circle(ctx, ex, ey, 2, g[k % 4]);
      R(ctx, Math.round(ex) - 1, Math.round(ey) - 2, 2, 1, '#8ac07a');
    }
  },
  actions: () => [{ id: 'water', label: 'Annaffia' }],
};

T.fairy = {
  label: 'Lucine', w: 0, h: 0, wall: true, light: true, decor: true,
  draw() {},
  dyn(ctx, p, th, g) {
    if (!g.fairy.on) return;
    const x0 = p.x0, x1 = p.x1, y0 = p.y || 6;
    const cols = g.fairy.colors;
    let n = 0;
    for (let x = x0; x <= x1; x += 2) {
      const t = (x - x0) / 12;
      const y = y0 + Math.abs(Math.sin(t * Math.PI)) * 5;
      R(ctx, x, Math.round(y), 1, 1, '#3a3330');
      if ((x - x0) % 12 === 6) {
        const tw = 0.55 + 0.45 * Math.sin(g.t * 1.4 + n * 1.7);
        ctx.fillStyle = cols[n % cols.length];
        ctx.globalAlpha = tw;
        ctx.fillRect(x - 1, Math.round(y) + 1, 2, 2);
        ctx.globalAlpha = 1;
        n++;
      }
    }
  },
  lights: (p, g) => {
    if (!g.fairy.on) return [];
    const out = [];
    for (let x = p.x0 + 6; x <= p.x1; x += 24) out.push({ x, y: (p.y || 6) + 6, r: 18, col: 'fairy', a: 0.55 });
    return out;
  },
};

// ---------------- Carrozza degli ospiti ----------------
T.bench = {
  label: 'Panca dei viaggiatori', w: 44, h: 34,
  draw(ctx, p, th) {
    const x = p.x - 22, y = FLOOR, w = th.wood, f = th.fabric;
    R(ctx, x + 2, y - 4, 3, 4, w.dd); R(ctx, x + 39, y - 4, 3, 4, w.dd);
    box(ctx, x, y - 36, 44, 4, w); // poggiatesta
    box(ctx, x + 2, y - 33, 40, 20, f); // schienale imbottito
    for (let i = x + 4; i < x + 40; i += 6) R(ctx, i, y - 31, 1, 16, f.d);
    R(ctx, x + 3, y - 32, 38, 1, f.ll);
    box(ctx, x + 1, y - 14, 42, 9, f);
    R(ctx, x + 2, y - 13, 40, 1, f.ll);
    box(ctx, x, y - 6, 44, 3, w);
    // portabagagli
    R(ctx, x - 1, y - 52, 46, 2, '#8a7a60'); for (let i = x; i < x + 44; i += 4) R(ctx, i, y - 50, 1, 3, '#8a7a60');
  },
  actions: () => [{ id: 'sit', label: 'Siediti' }],
  seat: { dx: 10, dy: -12 },
};

T.keepsakes = {
  label: 'Vetrina dei ricordi', w: 46, h: 42, wall: true,
  draw(ctx, p, th, game) {
    const x = p.x - 23, y = p.y, w = th.wood;
    box(ctx, x - 1, y - 1, 48, 44, ramp('#c8a050'));
    box(ctx, x, y, 46, 42, w);
    R(ctx, x + 2, y + 2, 42, 38, '#5a4250');
    R(ctx, x + 2, y + 2, 42, 3, '#7a5a60');
    const gifts = (game && game.save.travelers && game.save.travelers.gifts) || [];
    for (let s2 = 0; s2 < 3; s2++) {
      const sy = y + 13 + s2 * 12;
      R(ctx, x + 2, sy, 42, 2, w.b); R(ctx, x + 2, sy, 42, 1, w.l);
      for (let k = 0; k < 4; k++) {
        const gi = s2 * 4 + k;
        const gx = x + 5 + k * 10;
        const g = gifts[gi];
        if (!g) { R(ctx, gx + 2, sy - 2, 4, 1, 'rgba(255,255,255,0.08)'); continue; }
        const c = ramp(g.color || '#c8a050');
        if (g.kind === 'song') { circle(ctx, gx + 3, sy - 5, 4, '#1a1418'); circle(ctx, gx + 3, sy - 5, 1, c.b); }
        else if (g.kind === 'book') { R(ctx, gx, sy - 9, 3, 9, c.b); R(ctx, gx + 3, sy - 8, 3, 8, c.d); R(ctx, gx, sy - 9, 3, 1, c.ll); }
        else if (g.kind === 'seed') { R(ctx, gx + 1, sy - 4, 6, 4, '#a85a3a'); R(ctx, gx + 3, sy - 8, 1, 4, '#5a9a4a'); R(ctx, gx + 2, sy - 8, 3, 1, '#7ac06a'); }
        else if (g.kind === 'recipe') { R(ctx, gx, sy - 7, 7, 7, '#f2ead6'); R(ctx, gx + 1, sy - 5, 5, 1, c.b); R(ctx, gx + 1, sy - 3, 4, 1, '#b8a888'); }
        else { R(ctx, gx, sy - 8, 7, 8, c.d); R(ctx, gx + 1, sy - 7, 5, 6, c.l); }
      }
    }
    // vetro
    R(ctx, x + 4, y + 4, 1, 32, 'rgba(255,255,255,0.18)');
    R(ctx, x + 8, y + 4, 1, 10, 'rgba(255,255,255,0.12)');
    R(ctx, x + 22, y + 3, 1, 37, w.d);
  },
  lights: (p) => [{ x: p.x, y: p.y + 6, r: 26, col: 'candle', a: 0.6 }],
  actions: () => [{ id: 'memories', label: 'Album dei viaggiatori' }],
};

// ---------------- Camera da letto ----------------
T.bed = {
  label: 'Letto', w: 74, h: 30, movable: true,
  draw(ctx, p, th) {
    const x = p.x - 37, y = FLOOR, w = th.wood, f = th.fabric, a = th.accent;
    box(ctx, x, y - 34, 8, 34, w); R(ctx, x + 2, y - 32, 4, 1, w.ll);
    box(ctx, x + 66, y - 22, 8, 22, w);
    box(ctx, x + 6, y - 14, 62, 10, w);
    R(ctx, x + 7, y - 4, 3, 4, w.dd); R(ctx, x + 64, y - 4, 3, 4, w.dd);
    // materasso e lenzuola
    R(ctx, x + 7, y - 18, 60, 5, '#efe6d6'); R(ctx, x + 7, y - 18, 60, 1, '#fffaf0');
    // cuscini
    box(ctx, x + 8, y - 24, 14, 7, ramp('#f4ede0'));
    box(ctx, x + 12, y - 22, 12, 6, a);
    // trapunta
    box(ctx, x + 22, y - 20, 46, 10, f);
    for (let i = x + 24; i < x + 66; i += 6) R(ctx, i, y - 19, 1, 8, f.d);
    R(ctx, x + 22, y - 20, 46, 1, f.ll);
    // plaid a maglia sul fondo
    const k = th.knit;
    box(ctx, x + 50, y - 21, 16, 12, k);
    for (let j = 0; j < 10; j += 2) R(ctx, x + 51, y - 20 + j, 14, 1, j % 4 ? k.l : k.d);
  },
  actions: () => [{ id: 'sleep', label: 'Dormi fino al mattino' }, { id: 'nap', label: 'Riposa un po\'' }, { id: 'sleepNight', label: 'Dormi fino a sera' }],
};

T.nightstand = {
  label: 'Comodino', w: 16, h: 18, movable: true,
  draw(ctx, p, th) {
    const x = p.x - 8, y = FLOOR, w = th.wood;
    box(ctx, x, y - 18, 16, 18, w);
    R(ctx, x + 2, y - 12, 12, 1, w.d); R(ctx, x + 7, y - 9, 2, 1, '#c8a050');
    // diario
    R(ctx, x + 2, y - 20, 9, 2, '#7a3b32'); R(ctx, x + 2, y - 20, 9, 1, '#9a5b42'); R(ctx, x + 10, y - 20, 1, 2, '#e8d8b8');
  },
  actions: () => [{ id: 'diary', label: 'Apri il diario' }],
};

T.wardrobe = {
  label: 'Armadio', w: 30, h: 62, movable: true,
  draw(ctx, p, th) {
    const x = p.x - 15, y = FLOOR, w = th.wood;
    box(ctx, x, y - 62, 30, 62, w);
    box(ctx, x + 2, y - 58, 13, 50, w); box(ctx, x + 15, y - 58, 13, 50, w);
    R(ctx, x + 4, y - 54, 9, 20, w.d); R(ctx, x + 17, y - 54, 9, 20, w.d);
    R(ctx, x + 13, y - 34, 1, 3, '#c8a050'); R(ctx, x + 16, y - 34, 1, 3, '#c8a050');
    R(ctx, x - 1, y - 64, 32, 3, w.d);
    // cappelliera
    box(ctx, x + 6, y - 70, 14, 6, th.accent);
  },
  actions: () => [{ id: 'outfit', label: 'Cambia maglione' }],
};

T.slippers = {
  label: 'Pantofole', w: 10, h: 3,
  draw(ctx, p, th) {
    const a = th.knit;
    R(ctx, p.x - 5, FLOOR - 2, 4, 2, a.b); R(ctx, p.x, FLOOR - 1, 4, 2, a.b);
    R(ctx, p.x - 5, FLOOR - 2, 4, 1, a.ll); R(ctx, p.x, FLOOR - 1, 4, 1, a.ll);
  },
};

// ---------------- Cucina ----------------
T.counter = {
  label: 'Cucina', w: 72, h: 30,
  draw(ctx, p, th) {
    const x = p.x - 36, y = FLOOR, w = th.wood;
    box(ctx, x, y - 26, 72, 26, w);
    for (let i = 0; i < 4; i++) { box(ctx, x + 2 + i * 17, y - 22, 16, 18, w); R(ctx, x + 9 + i * 17, y - 17, 3, 1, '#c8a050'); }
    R(ctx, x - 1, y - 29, 74, 4, '#d9d2c4'); R(ctx, x - 1, y - 29, 74, 1, '#f2ede2');
    // piastrelle a parete
    for (let j = 0; j < 3; j++) for (let i = 0; i < 12; i++) R(ctx, x + i * 6, y - 47 + j * 6, 5, 5, (i + j) % 2 ? '#e6efe9' : '#cfe0d8');
    // tagliere, pane
    R(ctx, x + 6, y - 31, 14, 2, '#a8784e');
    // utensili appesi
    R(ctx, x + 30, y - 54, 30, 1, '#6a6060');
    for (let i = 0; i < 4; i++) { R(ctx, x + 33 + i * 7, y - 53, 1, 8, '#7a7070'); circle(ctx, x + 33 + i * 7, y - 44, 1, i % 2 ? '#8a5a3a' : '#a0a0a8'); }
  },
  dyn(ctx, p, th, g) {
    const k = g.kitchen;
    if (!k || !k.active) return;
    const x = p.x - 36, y = FLOOR - 29;
    // ciotola e mestolo animati durante la preparazione
    R(ctx, x + 10, y - 4, 10, 4, '#e8e0d0'); R(ctx, x + 11, y - 4, 8, 1, '#c8a878');
    const a = g.t * 6;
    line(ctx, x + 15 + Math.cos(a) * 2, y - 4, x + 18 + Math.cos(a) * 3, y - 10, '#8a5a3a');
  },
  actions: () => [{ id: 'cook', label: 'Cucina qualcosa' }],
};

T.range = {
  label: 'Fornello', w: 34, h: 40, light: true,
  draw(ctx, p, th) {
    const x = p.x - 17, y = FLOOR;
    box(ctx, x, y - 30, 34, 30, ramp('#3e4a52'));
    R(ctx, x + 4, y - 24, 26, 15, '#1e2428'); R(ctx, x + 5, y - 23, 24, 13, '#2a3036');
    R(ctx, x + 4, y - 27, 26, 1, '#c8a050');
    R(ctx, x - 1, y - 32, 36, 3, '#2a3036'); R(ctx, x - 1, y - 32, 36, 1, '#5a6a74');
    // cappa
    box(ctx, x + 2, y - 72, 30, 10, ramp('#9aa6ae'));
    R(ctx, x + 12, y - 92, 10, 20, '#8a96a0');
  },
  dyn(ctx, p, th, g) {
    const x = p.x - 17, y = FLOOR;
    const k = g.kitchen || {};
    // forno
    if (k.oven) {
      ctx.fillStyle = `rgba(255,150,60,${0.55 + 0.1 * Math.sin(g.t * 4)})`;
      ctx.fillRect(x + 5, y - 23, 24, 13);
      R(ctx, x + 9, y - 15, 16, 3, '#c88a4a');
    }
    // pentola e bollitore sul fuoco
    const pot = k.pot;
    if (pot) {
      R(ctx, x + 4, y - 33, 2, 1, '#ff8a3a'); R(ctx, x + 10, y - 33, 2, 1, '#ff8a3a');
      box(ctx, x + 3, y - 42, 12, 9, ramp('#8a3a2a'));
      R(ctx, x + 1, y - 40, 2, 1, '#5a2a1a'); R(ctx, x + 15, y - 40, 2, 1, '#5a2a1a');
      steam(ctx, x + 9, y - 44, g.t, 1, 4, 18, 0.6);
    }
    const kt = k.kettle;
    box(ctx, x + 20, y - 40, 11, 8, ramp(kt ? '#c8504a' : '#b0605a'));
    R(ctx, x + 22, y - 43, 7, 3, '#7a7070'); R(ctx, x + 31, y - 39, 3, 1, '#8a3a32');
    if (kt) steam(ctx, x + 33, y - 41, g.t * 1.6, 3, 5, 14, 0.7);
  },
  lights: (p, g) => ((g.kitchen && g.kitchen.oven) ? [{ x: p.x, y: FLOOR - 16, r: 40, col: 'fire', a: 0.7 }] : []),
  actions: () => [{ id: 'cook', label: 'Cucina qualcosa' }],
};

T.sink = {
  label: 'Lavello', w: 22, h: 30,
  draw(ctx, p, th) {
    const x = p.x - 11, y = FLOOR, w = th.wood;
    box(ctx, x, y - 26, 22, 26, w); box(ctx, x + 2, y - 22, 18, 18, w);
    R(ctx, x - 1, y - 29, 24, 4, '#d9d2c4');
    R(ctx, x + 3, y - 29, 16, 2, '#9aa8b0');
    R(ctx, x + 10, y - 36, 2, 7, '#b0b8c0'); R(ctx, x + 10, y - 36, 6, 2, '#b0b8c0');
  },
  actions: () => [{ id: 'wash', label: 'Lava le tazze' }],
};

T.shelfWall = {
  label: 'Mensola', w: 40, h: 14, wall: true, movable: true,
  draw(ctx, p, th) {
    const w = p.w || 40, x = p.x - w / 2, y = p.y, wd = th.wood;
    R(ctx, x, y, w, 3, wd.b); R(ctx, x, y, w, 1, wd.l); R(ctx, x + 3, y + 3, 2, 4, wd.d); R(ctx, x + w - 5, y + 3, 2, 4, wd.d);
    if (p.kind === 'jars') {
      const cols = ['#c8783a', '#e8c86a', '#7a4a2a', '#a8c06a', '#d84a3a', '#efe4cc'];
      for (let i = 0; i < Math.floor(w / 7); i++) jar(ctx, x + 2 + i * 7, y, 5, 7 + (i % 3), cols[(i + (p.seed || 0)) % cols.length]);
    } else if (p.kind === 'cups') {
      for (let i = 0; i < Math.floor(w / 8); i++) { const c = ramp(['#e8e0d0', '#7aa0c8', '#c8504a', '#e8c86a'][i % 4]); R(ctx, x + 2 + i * 8, y - 5, 5, 5, c.b); R(ctx, x + 7 + i * 8, y - 4, 1, 2, c.d); }
    } else if (p.kind === 'bottles') {
      const cols = ['#7ab0c8', '#e8a0b0', '#a8d0a0', '#f2e8d0'];
      for (let i = 0; i < Math.floor(w / 6); i++) { R(ctx, x + 2 + i * 6, y - 8, 4, 8, cols[i % 4]); R(ctx, x + 3 + i * 6, y - 10, 2, 2, '#c8a878'); R(ctx, x + 2 + i * 6, y - 7, 1, 6, 'rgba(255,255,255,0.4)'); }
    } else if (p.kind === 'yarn') {
      const cols = ['#d84a4a', '#e8c86a', '#6a9ad8', '#8ac07a', '#c87ad8', '#f2ede2', '#e8904a'];
      for (let i = 0; i < Math.floor(w / 7); i++) { circle(ctx, x + 4 + i * 7, y - 3, 3, cols[(i + (p.seed || 0)) % cols.length]); R(ctx, x + 3 + i * 7, y - 5, 2, 1, 'rgba(255,255,255,0.35)'); }
    } else {
      books(ctx, x + 2, y, w - 4, p.seed || 7, 9);
    }
  },
};

T.diningTable = {
  label: 'Tavolo', w: 40, h: 18, movable: true,
  draw(ctx, p, th) {
    const x = p.x - 20, y = FLOOR, w = th.wood;
    legs(ctx, x + 3, x + 37, y, 15, w);
    box(ctx, x, y - 18, 40, 4, w);
    // tovaglia
    R(ctx, x + 4, y - 18, 32, 1, th.accent.ll);
    R(ctx, x + 4, y - 17, 32, 4, th.accent.b);
    for (let i = x + 5; i < x + 36; i += 3) R(ctx, i, y - 14, 1, 1, th.accent.ll);
    // sedie
    for (const cx of [x - 7, x + 39]) {
      R(ctx, cx + (cx < x ? 0 : 6), y - 26, 2, 26, w.d);
      box(ctx, cx, y - 13, 8, 3, w); R(ctx, cx + 1, y - 10, 1, 10, w.d); R(ctx, cx + 6, y - 10, 1, 10, w.d);
    }
  },
  dyn: (ctx, p, th, g) => servedItem(ctx, p, g, FLOOR - 18, p.x),
  actions: (p, game) => [{ id: 'sit', label: 'Siediti a tavola' }, ...serveActions(p, game)],
  seat: { dx: -22, dy: -11, face: 1 },
};

T.catBowl = {
  label: 'Ciotola del gatto', w: 12, h: 4,
  draw(ctx, p) {
    R(ctx, p.x - 5, FLOOR - 3, 10, 3, '#c8504a'); R(ctx, p.x - 4, FLOOR - 3, 8, 1, '#e8806a');
    R(ctx, p.x + 6, FLOOR - 2, 6, 2, '#6a9ad8');
  },
  dyn(ctx, p, th, g) {
    if (g.catFed) R(ctx, p.x - 3, FLOOR - 4, 6, 1, '#a8784e');
  },
  actions: () => [{ id: 'feedCat', label: 'Dai la pappa al gatto' }],
};

T.hangingHerbs = {
  label: 'Erbe', w: 30, h: 16, wall: true,
  draw(ctx, p) {
    R(ctx, p.x - 15, p.y, 30, 1, '#8a6a4a');
    const cols = ['#5a8a4a', '#7aa05a', '#a87ab8', '#6a904a'];
    for (let i = 0; i < 5; i++) {
      const x = p.x - 12 + i * 6;
      R(ctx, x, p.y + 1, 1, 4, '#8a6a4a');
      for (let j = 0; j < 7; j++) R(ctx, x - 1 + (j % 2), p.y + 5 + j, 2 + (j > 2 ? 1 : 0), 1, cols[(i + j) % 4]);
    }
  },
};

// ---------------- Serra ----------------
T.planter = {
  label: 'Vaso', w: 22, h: 18,
  draw(ctx, p, th) {
    const x = p.x - 11, y = FLOOR;
    const pot = ramp('#a85a3a');
    box(ctx, x + 1, y - 12, 20, 12, pot);
    R(ctx, x, y - 14, 22, 3, pot.l); R(ctx, x, y - 14, 22, 1, pot.ll);
    R(ctx, x + 2, y - 12, 18, 2, '#4a3226');
  },
  dyn(ctx, p, th, g) {
    const pot = g.pots && g.pots[p.slot];
    if (!pot || !pot.plant) return;
    drawPlant(ctx, p.x, FLOOR - 12, pot, g);
  },
  actions: (p, game) => game.potActions(p.slot),
};

T.growLight = {
  label: 'Lampada da serra', w: 60, h: 4, wall: true, light: true,
  draw(ctx, p) {
    R(ctx, p.x - 30, p.y, 60, 3, '#4a4a4a');
    R(ctx, p.x - 20, 0, 1, p.y, '#3a3a3a'); R(ctx, p.x + 20, 0, 1, p.y, '#3a3a3a');
  },
  dyn(ctx, p, th, g) {
    R(ctx, p.x - 29, p.y + 3, 58, 1, g.growOn ? '#fff0d8' : '#6a6a6a');
  },
  lights: (p, g) => (g.growOn ? [{ x: p.x - 15, y: p.y + 8, r: 40, col: 'grow', a: 0.6 }, { x: p.x + 15, y: p.y + 8, r: 40, col: 'grow', a: 0.6 }] : []),
  actions: () => [{ id: 'grow', label: 'Lampade da coltivazione' }],
};

T.wateringCan = {
  label: 'Annaffiatoio', w: 14, h: 10,
  draw(ctx, p) {
    const c = ramp('#5a8aa8');
    box(ctx, p.x - 5, FLOOR - 9, 10, 9, c);
    line(ctx, p.x + 5, FLOOR - 7, p.x + 10, FLOOR - 12, c.d);
    R(ctx, p.x - 3, FLOOR - 12, 6, 1, c.d);
  },
  actions: () => [{ id: 'waterAll', label: 'Annaffia tutte le piante' }],
};

T.hangingPlant = {
  label: 'Pianta pendente', w: 14, h: 26, wall: true,
  draw(ctx, p) {
    line(ctx, p.x, 0, p.x - 4, p.y, '#6a5a4a'); line(ctx, p.x, 0, p.x + 4, p.y, '#6a5a4a');
    R(ctx, p.x - 5, p.y, 10, 5, '#c8784a'); R(ctx, p.x - 5, p.y, 10, 1, '#e8986a');
    const g = ['#4f8a56', '#3f6f4a', '#6aa060'];
    for (let k = 0; k < 6; k++) {
      const x = p.x - 5 + k * 2;
      const l = 6 + hash(k, p.x) * 14;
      for (let j = 0; j < l; j += 2) R(ctx, x + (j % 4 ? 1 : 0), p.y + 4 + j, 2, 2, g[(k + j) % 3]);
    }
  },
};

// ---------------- Biblioteca ----------------
T.bookcaseTall = {
  label: 'Scaffale', w: 44, h: 86,
  draw(ctx, p, th) {
    const x = p.x - 22, y = FLOOR, w = th.wood;
    box(ctx, x, y - 88, 44, 88, w);
    R(ctx, x + 2, y - 86, 40, 84, w.dd);
    for (let s = 0; s < 6; s++) {
      const sy = y - 72 + s * 14;
      books(ctx, x + 3, sy, 38, (p.seed || 5) * 7 + s * 13, 12);
      R(ctx, x + 2, sy, 40, 2, w.b); R(ctx, x + 2, sy, 40, 1, w.l);
    }
    R(ctx, x - 1, y - 90, 46, 3, w.d); R(ctx, x - 1, y - 90, 46, 1, w.l);
    // targhetta d'ottone
    R(ctx, x + 18, y - 87, 8, 2, '#c8a050');
  },
  actions: () => [{ id: 'library', label: 'Consulta la biblioteca' }],
};

T.ladder = {
  label: 'Scala', w: 14, h: 80,
  draw(ctx, p, th) {
    const w = th.wood;
    line(ctx, p.x - 6, FLOOR, p.x - 1, FLOOR - 84, w.dd);
    line(ctx, p.x + 4, FLOOR, p.x + 8, FLOOR - 84, w.dd);
    for (let j = 6; j < 82; j += 9) { const k = j / 84; R(ctx, Math.round(p.x - 6 + k * 5), FLOOR - j, 11, 1, w.l); }
    R(ctx, p.x - 3, 2, 14, 1, '#c8a050');
  },
};

T.globe = {
  label: 'Mappamondo', w: 20, h: 32, movable: true,
  draw(ctx, p) {
    const x = p.x, y = FLOOR;
    const br = ramp('#b48a4a');
    R(ctx, x - 5, y - 2, 11, 2, br.d); R(ctx, x, y - 12, 1, 10, br.b);
    R(ctx, x - 4, y - 12, 9, 1, br.b);
  },
  dyn(ctx, p, th, g) {
    const x = p.x, cy = FLOOR - 22;
    circle(ctx, x, cy, 9, '#2f5f8f');
    const rot = g.t * 0.3;
    for (let j = -8; j <= 8; j++) {
      const w = Math.round(Math.sqrt(81 - j * j));
      for (let i = -w; i <= w; i++) {
        const lon = Math.asin(clamp(i / (w || 1), -1, 1)) + rot;
        const lat = j / 9;
        const land = Math.sin(lon * 2.1 + lat * 3) + Math.sin(lon * 3.7 - lat * 2) * 0.6 > 0.55;
        if (land) R(ctx, x + i, cy + j, 1, 1, Math.abs(j) > 7 ? '#f2f6fa' : '#7aa05a');
      }
    }
    R(ctx, x - 4, cy - 6, 2, 1, 'rgba(255,255,255,0.4)');
    // meridiano d'ottone
    for (let a = -1.9; a <= 1.9; a += 0.1) R(ctx, Math.round(x + Math.sin(a) * 10), Math.round(cy - Math.cos(a) * 10), 1, 1, '#c8a050');
  },
  actions: () => [{ id: 'globe', label: 'Fai girare il mappamondo' }],
};

T.desk = {
  label: 'Scrittoio', w: 40, h: 34, movable: true, light: true,
  draw(ctx, p, th) {
    const x = p.x - 20, y = FLOOR, w = th.wood;
    box(ctx, x, y - 20, 40, 4, w);
    box(ctx, x + 26, y - 16, 12, 16, w); R(ctx, x + 28, y - 12, 8, 1, w.d); R(ctx, x + 28, y - 6, 8, 1, w.d);
    R(ctx, x + 2, y - 16, 2, 16, w.d);
    // libro aperto
    R(ctx, x + 8, y - 22, 14, 2, '#f2ead6'); R(ctx, x + 15, y - 22, 1, 2, '#b8a888');
    for (let i = 0; i < 5; i++) { R(ctx, x + 9, y - 22, 5, 1, '#d8ccb0'); }
    // calamaio
    R(ctx, x + 4, y - 23, 3, 3, '#2a2a3a'); line(ctx, x + 5, y - 23, x + 2, y - 30, '#f2ede2');
    // lampada da tavolo verde
    R(ctx, x + 33, y - 22, 4, 2, '#c8a050'); R(ctx, x + 34, y - 30, 1, 8, '#c8a050');
  },
  dyn(ctx, p) {
    const x = p.x - 20, y = FLOOR;
    R(ctx, x + 29, y - 34, 10, 4, '#2f6a4a'); R(ctx, x + 29, y - 34, 10, 1, '#4f9a6a');
    R(ctx, x + 30, y - 30, 8, 1, p.on !== false ? '#fff0c8' : '#4a4a3a');
  },
  lights: (p) => (p.on !== false ? [{ x: p.x + 14, y: FLOOR - 28, r: 36, col: 'warm', a: 0.8 }] : []),
  actions: () => [{ id: 'library', label: 'Studia alla scrivania' }, { id: 'writeBook', label: 'Scrivi un volume' }],
};

// ---------------- Vagone panoramico ----------------
T.telescope = {
  label: 'Cannocchiale', w: 20, h: 40, movable: true,
  draw(ctx, p) {
    const x = p.x, y = FLOOR, br = ramp('#b48a4a');
    line(ctx, x, y - 26, x - 8, y, br.d); line(ctx, x, y - 26, x + 8, y, br.d); line(ctx, x, y - 26, x, y, br.d);
    for (let k = 0; k < 20; k++) { const xx = x - 8 + k, yy = y - 26 - k * 0.6; R(ctx, Math.round(xx), Math.round(yy) - 2, 1, k < 6 ? 3 : 4, k > 16 ? br.ll : br.b); }
    R(ctx, x - 9, y - 24, 3, 3, '#2a2a3a');
  },
  actions: () => [{ id: 'stars', label: 'Osserva il cielo' }],
};

T.blanketBasket = {
  label: 'Cesto di coperte', w: 18, h: 16, movable: true,
  draw(ctx, p, th) {
    const x = p.x - 9, y = FLOOR;
    box(ctx, x, y - 10, 18, 10, ramp('#b8905a'));
    for (let i = x + 1; i < x + 17; i += 2) R(ctx, i, y - 9, 1, 8, '#a07848');
    R(ctx, x + 2, y - 15, 14, 5, th.knit.b); R(ctx, x + 2, y - 15, 14, 1, th.knit.ll);
    R(ctx, x + 4, y - 18, 10, 3, th.accent.b);
  },
  actions: () => [{ id: 'takeBlanket', label: 'Prendi una coperta' }],
};

// ---------------- Bagno ----------------
T.bathtub = {
  label: 'Vasca', w: 60, h: 26,
  draw(ctx, p) {
    const x = p.x - 30, y = FLOOR;
    const c = ramp('#e8e4dc');
    // piedini
    for (const fx of [x + 6, x + 50]) { R(ctx, fx, y - 4, 4, 4, '#c8a050'); R(ctx, fx - 1, y - 1, 6, 1, '#a88030'); }
    box(ctx, x, y - 24, 60, 21, c);
    R(ctx, x + 2, y - 22, 56, 1, '#ffffff');
    R(ctx, x - 1, y - 25, 62, 2, '#f6f2ea');
    // rubinetto
    R(ctx, x + 4, y - 34, 2, 10, '#c8a050'); R(ctx, x + 4, y - 34, 8, 2, '#c8a050');
  },
  dyn(ctx, p, th, g) {
    const b = g.bath || {};
    const x = p.x - 30, y = FLOOR;
    if (b.level > 0) {
      const lv = Math.round(b.level * 12);
      R(ctx, x + 2, y - 24 + 14 - lv + 2, 56, 1, 'rgba(160,210,230,0.9)');
      // schiuma
      for (let i = 0; i < 26; i++) {
        const bx = x + 4 + i * 2 + Math.sin(g.t + i) * 0.5;
        const by = y - 24 + 14 - lv + 1 - (hash(i, 3) * 3) | 0;
        R(ctx, bx, by, 2, 2, i % 3 ? '#ffffff' : '#e6f2f6');
      }
      steam(ctx, x + 15, y - 24, g.t * 0.6, 1, 4, 26, 0.35 * b.level);
      steam(ctx, x + 40, y - 24, g.t * 0.5, 4, 4, 30, 0.35 * b.level);
    }
    if (b.filling) {
      R(ctx, x + 10, y - 32, 1, 10, 'rgba(180,220,240,0.9)');
    }
  },
  actions: (p, game) => (game.bath.level > 0.5 ? [{ id: 'bathe', label: 'Immergiti nell\'acqua calda' }, { id: 'drain', label: 'Svuota la vasca' }] : [{ id: 'fill', label: 'Riempi la vasca' }]),
};

T.mirror = {
  label: 'Specchio', w: 18, h: 24, wall: true,
  draw(ctx, p) {
    const x = p.x - 9, y = p.y;
    box(ctx, x, y, 18, 24, ramp('#c8a050'));
    R(ctx, x + 2, y + 2, 14, 20, '#9ab8c8');
    line(ctx, x + 4, y + 18, x + 12, y + 4, '#c8e0ec');
  },
  dyn(ctx, p, th, g) {
    const f = g.bath ? g.bath.level : 0;
    if (f > 0.05) { ctx.fillStyle = `rgba(240,245,248,${f * 0.6})`; ctx.fillRect(p.x - 7, p.y + 2, 14, 20); }
  },
  actions: () => [{ id: 'mirror', label: 'Guardati allo specchio' }],
};

T.washbasin = {
  label: 'Lavabo', w: 18, h: 30,
  draw(ctx, p) {
    const x = p.x - 9, y = FLOOR, c = ramp('#e8e4dc');
    R(ctx, x + 7, y - 20, 4, 20, c.d);
    box(ctx, x, y - 26, 18, 7, c);
    R(ctx, x + 8, y - 30, 2, 4, '#c8a050');
  },
  actions: () => [{ id: 'wash', label: 'Rinfrescati' }],
};

T.towelRack = {
  label: 'Asciugamani', w: 20, h: 20, wall: true,
  draw(ctx, p, th) {
    R(ctx, p.x - 10, p.y, 20, 1, '#c8a050');
    const a = th.accent, k = th.fabric;
    R(ctx, p.x - 9, p.y + 1, 8, 14, a.b); R(ctx, p.x - 9, p.y + 12, 8, 1, a.ll);
    R(ctx, p.x + 1, p.y + 1, 8, 11, k.b); R(ctx, p.x + 1, p.y + 9, 8, 1, k.ll);
  },
};

// ---------------- Atelier ----------------
T.easel = {
  label: 'Cavalletto', w: 26, h: 50, movable: true,
  draw(ctx, p, th) {
    const x = p.x, y = FLOOR, w = th.wood;
    line(ctx, x, y - 52, x - 10, y, w.dd); line(ctx, x, y - 52, x + 10, y, w.dd); line(ctx, x, y - 48, x + 2, y, w.d);
    R(ctx, x - 12, y - 22, 24, 2, w.b);
  },
  dyn(ctx, p, th, g) {
    const x = p.x - 11, y = FLOOR - 46;
    R(ctx, x, y, 22, 24, '#f2ece0');
    const cur = g.currentPainting;
    if (cur) ctx.drawImage(cur, x + 1, y + 1, 20, 22);
    else { R(ctx, x + 3, y + 14, 16, 1, '#d8d0c0'); R(ctx, x + 5, y + 6, 6, 6, '#e6dccc'); }
    R(ctx, x, y + 24, 22, 1, '#b8ac98');
  },
  actions: () => [{ id: 'paint', label: 'Dipingi' }],
};

T.knitChair = {
  label: 'Angolo della maglia', w: 30, h: 30, movable: true,
  draw(ctx, p, th) {
    T.armchair.draw(ctx, { x: p.x, alt: true }, th);
    // cesto di gomitoli
    const x = p.x + 14, y = FLOOR;
    box(ctx, x, y - 8, 12, 8, ramp('#b8905a'));
    circle(ctx, x + 3, y - 9, 2, '#d84a4a'); circle(ctx, x + 8, y - 9, 2, '#6a9ad8'); circle(ctx, x + 6, y - 11, 2, '#e8c86a');
  },
  actions: () => [{ id: 'knit', label: 'Lavora a maglia' }, { id: 'craft', label: 'Crea decorazioni' }],
  seat: { dx: 0, dy: -11 },
};

T.craftTable = {
  label: 'Banco da lavoro', w: 46, h: 30, movable: true,
  draw(ctx, p, th) {
    const x = p.x - 23, y = FLOOR, w = th.wood;
    legs(ctx, x + 2, x + 44, y, 16, w);
    R(ctx, x + 4, y - 6, 38, 2, w.d);
    box(ctx, x, y - 20, 46, 4, w);
    // forbici, carta, colla, stelle di carta
    R(ctx, x + 4, y - 22, 12, 2, '#e8dcc0'); R(ctx, x + 6, y - 23, 8, 1, '#d84a4a');
    R(ctx, x + 20, y - 24, 3, 4, '#f2f2e8'); R(ctx, x + 20, y - 25, 3, 1, '#e8a04a');
    R(ctx, x + 28, y - 22, 6, 2, '#c8c8d0'); R(ctx, x + 30, y - 23, 1, 1, '#c8c8d0');
    for (let i = 0; i < 3; i++) R(ctx, x + 36 + (i % 2) * 3, y - 22 - (i > 1 ? 2 : 0), 2, 2, '#e8c86a');
  },
  actions: () => [{ id: 'craft', label: 'Crea decorazioni' }],
};

// ---------------- Locomotiva ----------------
T.controls = {
  label: 'Banco di guida', w: 40, h: 50,
  draw(ctx, p) {
    const x = p.x - 20, y = FLOOR;
    box(ctx, x, y - 30, 40, 30, ramp('#3a3a42'));
    R(ctx, x + 2, y - 28, 36, 1, '#5a5a66');
    for (let i = 0; i < 3; i++) { circle(ctx, x + 8 + i * 12, y - 42, 5, '#c8a050'); circle(ctx, x + 8 + i * 12, y - 42, 4, '#f2ead6'); }
    R(ctx, x, y - 50, 40, 3, '#2a2a30');
    R(ctx, x + 2, y - 36, 36, 6, '#2a2a30');
  },
  dyn(ctx, p, th, g) {
    const x = p.x - 20, y = FLOOR;
    // aghi dei manometri
    const vals = [g.speed / 2, 0.55 + 0.05 * Math.sin(g.t * 0.7), 0.4 + 0.1 * Math.sin(g.t * 0.3)];
    vals.forEach((v, i) => { const a = -2.2 + v * 4.4; line(ctx, x + 8 + i * 12, y - 42, x + 8 + i * 12 + Math.sin(a) * 3, y - 42 - Math.cos(a) * 3, '#a02a1a'); });
    // leva della velocità
    const lx = x + 10 + g.speed * 10;
    line(ctx, x + 20, y - 30, lx, y - 44, '#8a8a96');
    circle(ctx, lx, y - 44, 2, '#c8504a');
    // spie
    R(ctx, x + 32, y - 34, 2, 2, g.lightsOn ? '#7aff9a' : '#2a4a32');
    R(ctx, x + 28, y - 34, 2, 2, Math.sin(g.t * 2) > 0 ? '#ffb43c' : '#5a3a1a');
  },
  actions: () => [{ id: 'drive', label: 'Comandi del treno' }, { id: 'whistle', label: 'Fischio' }],
};

T.firebox = {
  label: 'Focolare', w: 30, h: 44, light: true,
  draw(ctx, p) {
    const x = p.x - 15, y = FLOOR;
    box(ctx, x, y - 44, 30, 44, ramp('#2a2626'));
    for (let j = 0; j < 4; j++) R(ctx, x + 2, y - 40 + j * 10, 26, 1, '#3a3434');
    R(ctx, x + 6, y - 28, 18, 16, '#120c0a');
    for (let i = 0; i < 6; i++) circle(ctx, x + 3 + i * 5, y - 42, 1, '#6a6060');
  },
  dyn(ctx, p, th, g) {
    const x = p.x - 15, y = FLOOR;
    fire(ctx, x + 7, y - 13, 16, 13, g.t * 1.2, 7, (p.s && p.s.stoke > 0) ? 1.25 : 1);
  },
  lights: (p, g) => [{ x: p.x, y: FLOOR - 20, r: 70, col: 'fire', a: 0.95 * flick(g.t, 7) }],
  actions: () => [{ id: 'stoke', label: 'Ravviva il focolare' }, { id: 'warm', label: 'Scaldati' }],
  fire: true,
};

T.bellRope = {
  label: 'Corda del fischio', w: 8, h: 40, wall: true,
  draw(ctx, p) {
    R(ctx, p.x, 0, 1, p.y, '#c8a878');
    R(ctx, p.x - 1, p.y, 3, 4, '#8a3a2a');
  },
  actions: () => [{ id: 'whistle', label: 'Tira la corda' }],
};

T.seat = {
  label: 'Sedile', w: 18, h: 24,
  draw(ctx, p, th) {
    const x = p.x - 9, y = FLOOR;
    R(ctx, x + 8, y - 10, 2, 10, '#3a3a42');
    box(ctx, x, y - 14, 18, 5, ramp('#6b3f2a'));
    box(ctx, x - 1, y - 28, 5, 16, ramp('#6b3f2a'));
  },
  actions: () => [{ id: 'sit', label: 'Siediti e guarda' }],
  seat: { dx: 2, dy: -12 },
};

// decorazioni che si possono creare e appendere
T.wreath = {
  label: 'Ghirlanda', w: 14, h: 14, wall: true, movable: true, decor: true,
  draw(ctx, p) {
    for (let a = 0; a < 6.28; a += 0.25) { const g = a % 0.75 < 0.3 ? '#2f5a3e' : '#4f8a56'; R(ctx, Math.round(p.x + Math.cos(a) * 5), Math.round(p.y + 7 + Math.sin(a) * 5), 2, 2, g); }
    R(ctx, p.x - 1, p.y + 11, 3, 2, '#c8403a');
    for (let k = 0; k < 4; k++) R(ctx, Math.round(p.x + Math.cos(k * 1.7) * 5), Math.round(p.y + 7 + Math.sin(k * 1.7) * 5), 1, 1, '#d84a4a');
  },
};
T.paperStar = {
  label: 'Stella di carta', w: 10, h: 14, wall: true, movable: true, decor: true, light: true,
  draw(ctx, p) {
    R(ctx, p.x, 0, 1, p.y, '#8a7a6a');
    const c = '#f2d27a';
    R(ctx, p.x - 1, p.y, 3, 9, c); R(ctx, p.x - 4, p.y + 3, 9, 3, c); R(ctx, p.x - 2, p.y + 2, 5, 5, '#ffe8a8');
  },
  lights: (p) => [{ x: p.x, y: p.y + 4, r: 16, col: 'candle', a: 0.4 }],
};
T.garland = {
  label: 'Festone', w: 40, h: 10, wall: true, movable: true, decor: true,
  draw(ctx, p) {
    const cols = ['#c8504a', '#e8c86a', '#6a9ad8', '#8ac07a', '#f2ede2'];
    for (let i = 0; i < 40; i++) { const y = p.y + Math.sin((i / 40) * Math.PI) * 5; R(ctx, p.x - 20 + i, Math.round(y), 1, 1, '#7a6a5a'); }
    for (let k = 0; k < 6; k++) {
      const x = p.x - 18 + k * 7, y = Math.round(p.y + Math.sin(((k * 7 + 2) / 40) * Math.PI) * 5);
      const c = cols[k % cols.length];
      for (let j = 0; j < 5; j++) R(ctx, x + Math.floor(j / 2), y + j, 5 - j, 1, c);
    }
  },
};
T.lantern = {
  label: 'Lanterna', w: 8, h: 14, wall: true, movable: true, decor: true, light: true,
  draw(ctx, p) { R(ctx, p.x, 0, 1, p.y, '#5a4a3a'); },
  dyn(ctx, p, th, g) {
    const sw = Math.round(Math.sin(g.t * 1.1 + p.x) * g.sway * 1.2);
    const x = p.x + sw, y = p.y;
    R(ctx, x - 3, y, 7, 1, '#3a3430'); R(ctx, x - 3, y + 1, 1, 8, '#3a3430'); R(ctx, x + 3, y + 1, 1, 8, '#3a3430');
    R(ctx, x - 2, y + 1, 5, 8, 'rgba(255,200,120,0.55)'); R(ctx, x - 3, y + 9, 7, 1, '#3a3430');
    flame(ctx, x, y + 7, g.t, p.x);
  },
  lights: (p, g) => [{ x: p.x, y: p.y + 5, r: 30, col: 'candle', a: 0.75 * flick(g.t, p.x) }],
};
T.knitPillow = {
  label: 'Cuscino a maglia', w: 12, h: 10, movable: true, decor: true,
  draw(ctx, p) {
    const c = ramp(p.color || '#c8504a'), c2 = ramp(p.color2 || '#f2ede2');
    box(ctx, p.x - 6, FLOOR - 9, 12, 9, c);
    for (let j = 0; j < 7; j += 2) R(ctx, p.x - 5, FLOOR - 8 + j, 10, 1, c2.b);
  },
};

// ---------------- piante della serra ----------------
export function drawPlant(ctx, x, y, pot, g) {
  const sp = pot.plantDef;
  if (!sp) return;
  const st = pot.stage; // 0..1 (1 = maturo)
  const t = g.t;
  const sway = Math.sin(t * 1.2 + x) * 0.6;
  const h = Math.max(2, Math.round(sp.h * (0.15 + 0.85 * st)));
  const stem = sp.stem || '#4f8a56';
  const leaf = sp.leaf || '#5a9a5a';
  const leaf2 = sp.leaf2 || '#3f6f4a';
  if (st < 0.12) {
    // germoglio
    R(ctx, x, y - 2, 1, 2, stem); R(ctx, x - 1, y - 3, 1, 1, leaf); R(ctx, x + 1, y - 3, 1, 1, leaf);
    return;
  }
  const shape = sp.shape;
  if (shape === 'tree') {
    R(ctx, x, y - h, 2, h, '#6a4a32');
    const r = Math.round(4 + st * 7);
    circle(ctx, x + 1 + sway, y - h, r, leaf2); circle(ctx, x + sway, y - h - 1, r - 1, leaf);
    if (st > 0.8) for (let k = 0; k < 6; k++) circle(ctx, x + Math.cos(k * 1.3) * (r - 2) + sway, y - h + Math.sin(k * 1.3) * (r - 2), 1, sp.fruit);
    return;
  }
  // steli con foglie
  const stems = sp.stems || 3;
  for (let s = 0; s < stems; s++) {
    const off = (s - (stems - 1) / 2) * 3;
    const sh = Math.round(h * (0.75 + 0.25 * hash(s, x)));
    for (let j = 0; j < sh; j++) {
      const k = j / sh;
      const xx = Math.round(x + off * k + sway * k * 1.5);
      R(ctx, xx, y - j, 1, 1, stem);
      if (j % 3 === 1 && j > 1) { R(ctx, xx - 1 - (j % 2), y - j, 2, 1, j % 6 === 1 ? leaf : leaf2); R(ctx, xx + 1, y - j - 1, 2, 1, leaf); }
    }
    const tx = Math.round(x + off + sway * 1.5), ty = y - sh;
    if (st >= 0.75) {
      if (shape === 'flower') {
        const fc = sp.flower[s % sp.flower.length];
        R(ctx, tx - 1, ty - 2, 3, 3, fc); R(ctx, tx - 2, ty - 1, 5, 1, fc); R(ctx, tx, ty - 1, 1, 1, sp.center || '#f2d27a');
      } else if (shape === 'fruit') {
        circle(ctx, tx + 1, ty + 3, 1, sp.fruit); circle(ctx, tx - 2, ty + 6, 1, sp.fruit);
      } else if (shape === 'herb') {
        R(ctx, tx - 2, ty - 1, 5, 2, leaf);
      } else if (shape === 'tall') {
        R(ctx, tx - 1, ty - 4, 3, 4, sp.flower[0]);
      }
    } else if (st > 0.5 && shape === 'flower') {
      R(ctx, tx, ty - 1, 1, 2, leaf2);
    }
  }
  if (pot.wateredAt && Date.now() - pot.wateredAt < 4000) {
    for (let k = 0; k < 4; k++) {
      const ph = ((t * 1.5 + k * 0.25) % 1);
      ctx.fillStyle = `rgba(180,220,255,${1 - ph})`;
      ctx.fillRect(Math.round(x - 6 + k * 4), Math.round(y - h - 6 + ph * (h + 4)), 1, 2);
    }
  }
}

// ---------------- vassoi: bevande e piatti serviti ----------------
const ITEM_ART = {
  cup(ctx, x, y, c) { R(ctx, x, y - 5, 5, 5, c.cup); R(ctx, x + 1, y - 5, 3, 1, c.liquid); R(ctx, x + 5, y - 4, 1, 2, c.cup); R(ctx, x - 1, y - 1, 7, 1, '#e8e0d0'); },
  bowl(ctx, x, y, c) { R(ctx, x - 1, y - 4, 8, 3, c.cup); R(ctx, x, y - 1, 6, 1, c.cup); R(ctx, x, y - 5, 6, 1, c.liquid); },
  plate(ctx, x, y, c) { R(ctx, x - 2, y - 1, 10, 1, '#f2ede2'); for (let i = 0; i < 3; i++) circle(ctx, x + i * 3, y - 3, 1, c.liquid); },
  loaf(ctx, x, y, c) { R(ctx, x - 2, y - 1, 10, 1, '#a8784e'); R(ctx, x - 1, y - 5, 8, 4, c.liquid); R(ctx, x, y - 6, 6, 1, c.liquid); R(ctx, x + 1, y - 5, 1, 1, '#f2d8a8'); R(ctx, x + 4, y - 5, 1, 1, '#f2d8a8'); },
};

function servedItem(ctx, p, g, sy, sx) {
  const it = p.served;
  if (!it) return;
  const def = g.recipes[it.id];
  if (!def) return;
  ITEM_ART[def.art || 'cup'](ctx, sx - 2, sy, def.colors);
  const hot = Date.now() - it.at < 15 * 60 * 1000;
  if (hot && def.hot) steam(ctx, sx + 1, sy - 6, g.t, sx, 3, 12, 0.55);
}

function serveActions(p, game) {
  const out = [];
  if (p.served) out.push({ id: 'consume', label: game.recipeVerb(p.served.id) });
  if (game.hasPantry()) out.push({ id: 'serve', label: p.served ? 'Servi qualcos\'altro' : 'Servi qualcosa' });
  if (!out.length) out.push({ id: 'emptyTable', label: 'Il tavolo è vuoto' });
  return out;
}
