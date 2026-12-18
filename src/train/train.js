// Il treno: disposizione dei vagoni, interni a "casa delle bambole",
// guscio esterno, ruote, illuminazione dinamica, vetri e tende.

import { CARS, GAP, THEME_DEFAULTS, PALETTES } from './cars.js';
import { PROPS } from './props.js';
import { R, box, planks, circle, line, ramp, FLOOR, IH } from './draw.js';
import { makeCanvas, hex, mix, mul, rgb, rgba, shade, hash, clamp, lerp } from '../core/util.js';

const ROOF = 14; // spessore del tetto sopra il soffitto
const UNDER = 18; // pavimento + telaio sotto l'interno
const DOOR_TOP = 50;

const LIGHT_COLS = {
  candle: [255, 168, 88],
  fire: [255, 128, 56],
  grow: [255, 226, 205],
  fairy: [255, 205, 140],
  cool: [190, 210, 255],
};


// carattere pixel 3x5 per le scritte dorate sulle fiancate
const GLYPH = {
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', G: '011100101101011',
  H: '101101111101101', I: '111010010010111', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010',
  P: '110101110100100', R: '110101110101101', S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010',
  0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110', 4: '101101111001001', 5: '111100110001110', 6: '011100110101010', 7: '111001010010010', 8: '010101010101010', 9: '010101011001110', '+': '000010111010000', '-': '000000111000000', '/': '001001010100100', '.': '000000000000010', ':': '000010000010000',
  W: '101101111111101', F: '111100110100100', Z: '111001010100111', K: '101101110101101', Y: '101101010010010', X: '101101010101101', J: '001001001101010', Q: '010101101110011', "'": '010010000000000', ' ': '000000000000000',
};
export function pixText(ctx, text, x, y, col, shadow) {
  let cx = x;
  for (const ch of text) {
    const g = GLYPH[ch] || GLYPH[' '];
    for (let i = 0; i < 15; i++) if (g[i] === '1') {
      if (shadow) { ctx.fillStyle = shadow; ctx.fillRect(cx + (i % 3) + 1, y + Math.floor(i / 3) + 1, 1, 1); }
      ctx.fillStyle = col; ctx.fillRect(cx + (i % 3), y + Math.floor(i / 3), 1, 1);
    }
    cx += 4;
  }
  return cx - x;
}
const EXT_NAMES = { panoramico: 'PANORAMICO', camera: 'CAMERA', bagno: 'BAGNO', atelier: 'ATELIER', salotto: 'SALOTTO', cucina: 'CUCINA', serra: 'SERRA', biblioteca: 'BIBLIOTECA', locomotiva: 'SNOWHAVEN' };

function clone(o) { return JSON.parse(JSON.stringify(o)); }

export class Train {
  constructor(game) {
    this.game = game;
    this.cars = [];
    let x = 0;
    for (const def of CARS) {
      const saved = game.save.cars[def.id] || {};
      const car = {
        def, id: def.id, name: def.name, w: def.w, x,
        theme: { ...THEME_DEFAULTS, ...(def.theme || {}), ...(saved.theme || {}) },
        props: clone(saved.props && saved.props.length ? saved.props : def.props),
        canvas: null, shell: null, ext: null, shellVer: -1, dirty: true,
      };
      car.props.forEach((p, i) => { p._i = i; p.s = {}; });
      this.cars.push(car);
      x += def.w + GAP;
    }
    this.length = x - GAP;
    this.lightSprites = new Map();
    this.bob = 0;
    this.sway = 0;
    this.smoke = [];
    this.minX = this.cars[0].x + 10;
    this.maxX = this.cars[this.cars.length - 1].x + this.cars[this.cars.length - 1].w - 10;
    this.lightmap = null;
  }

  car(id) { return this.cars.find((c) => c.id === id); }
  carAt(x) {
    for (const c of this.cars) if (x >= c.x - GAP / 2 && x < c.x + c.w + GAP / 2) return c;
    return x < 0 ? this.cars[0] : this.cars[this.cars.length - 1];
  }

  // tema risolto in rampe di colore
  themeOf(car) {
    const t = car.theme;
    if (car._thKey === JSON.stringify(t)) return car._th;
    const fairy = PALETTES.fairy.find((f) => f.id === t.fairy) || PALETTES.fairy[0];
    car._th = {
      wall: ramp(t.wall), wood: ramp(t.wood), fabric: ramp(t.fabric), accent: ramp(t.accent), knit: ramp(t.knit),
      rug: ramp(t.rug), shade: ramp(t.shade), pattern: t.pattern, warmth: t.warmth, level: t.level, fairy: fairy.colors,
    };
    car._thKey = JSON.stringify(t);
    return car._th;
  }

  saveCar(car) {
    const s = this.game.save.cars[car.id] || (this.game.save.cars[car.id] = {});
    s.theme = { ...car.theme };
    s.props = car.props.map((p) => { const { s: _s, _i, ...rest } = p; return rest; });
    car.dirty = true;
  }

  resetCar(car) {
    delete this.game.save.cars[car.id];
    car.theme = { ...THEME_DEFAULTS, ...(car.def.theme || {}) };
    car.props = clone(car.def.props);
    car.props.forEach((p, i) => { p._i = i; p.s = {}; });
    car.dirty = true;
  }

  // ---------------- interno statico ----------------
  _wallpaper(ctx, w, y0, y1, th) {
    const c = th.wall;
    R(ctx, 0, y0, w, y1 - y0, c.b);
    const pat = th.pattern;
    if (pat === 'stripes') {
      for (let x = 0; x < w; x += 8) { R(ctx, x, y0, 3, y1 - y0, c.l); R(ctx, x + 3, y0, 1, y1 - y0, c.d); }
    } else if (pat === 'damask') {
      for (let y = y0 + 4; y < y1; y += 10) for (let x = ((y / 10) & 1) * 6; x < w; x += 12) {
        R(ctx, x + 2, y, 1, 5, c.l); R(ctx, x, y + 2, 5, 1, c.l); R(ctx, x + 1, y + 1, 3, 3, c.d); R(ctx, x + 2, y + 2, 1, 1, c.ll);
      }
    } else if (pat === 'check') {
      for (let y = y0; y < y1; y += 6) for (let x = 0; x < w; x += 6) if (((x + y) / 6) & 1) R(ctx, x, y, 6, 6, c.l);
      for (let y = y0; y < y1; y += 6) R(ctx, 0, y, w, 1, c.d);
    } else if (pat === 'planks') {
      planks(ctx, 0, y0, w, y1 - y0, c, 'v', 7);
      for (let x = 3; x < w; x += 7) if (hash(x, 4) < 0.3) R(ctx, x, y0 + ((hash(x, 9) * (y1 - y0)) | 0), 1, 2, c.dd);
    } else if (pat === 'flowers') {
      for (let y = y0 + 3; y < y1; y += 9) for (let x = ((y / 9) & 1) * 5 + 2; x < w; x += 10) {
        R(ctx, x, y, 3, 1, c.ll); R(ctx, x + 1, y - 1, 1, 3, c.ll); R(ctx, x + 1, y, 1, 1, th.accent.b); R(ctx, x + 3, y + 2, 1, 1, c.d);
      }
    } else if (pat === 'diamond') {
      for (let y = y0; y < y1; y += 8) for (let x = ((y / 8) & 1) * 4; x < w; x += 8) { R(ctx, x + 3, y, 2, 1, c.d); R(ctx, x + 2, y + 1, 4, 1, c.d); R(ctx, x + 3, y + 2, 2, 1, c.d); }
    }
    // patina dall'alto
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    ctx.fillRect(0, y0, w, 3);
  }

  _buildInterior(car) {
    const w = car.w;
    const th = this.themeOf(car);
    const [c, ctx] = car.canvas ? [car.canvas, car.ctx] : makeCanvas(w, IH);
    car.canvas = c; car.ctx = ctx;
    ctx.clearRect(0, 0, w, IH);
    const wd = th.wood;
    // parete
    this._wallpaper(ctx, w, 4, 70, th);
    // boiserie
    R(ctx, 0, 69, w, 2, wd.l); R(ctx, 0, 71, w, 1, wd.d);
    R(ctx, 0, 72, w, 19, wd.b);
    for (let x = 4; x < w - 18; x += 22) { box(ctx, x, 74, 18, 14, wd, { noHi: false }); R(ctx, x + 2, 76, 14, 10, wd.d); R(ctx, x + 3, 77, 12, 8, wd.b); }
    R(ctx, 0, 89, w, 3, wd.d); R(ctx, 0, 89, w, 1, wd.l);
    // pavimento in assi
    const fl = ramp(mix(hex(car.theme.wood), [210, 170, 120], 0.25));
    R(ctx, 0, 92, w, 8, fl.b);
    for (let r = 0; r < 4; r++) {
      const y = 92 + r * 2;
      R(ctx, 0, y, w, 1, r % 2 ? fl.d : fl.l);
      for (let x = (r * 13) % 31; x < w; x += 31) R(ctx, x, y, 1, 2, fl.dd);
    }
    // soffitto
    if (car.def.skylight) {
      R(ctx, 0, 0, w, 4, wd.d);
      for (let x = 8; x < w - 8; x += 32) ctx.clearRect(x, 0, 26, 3);
    } else {
      R(ctx, 0, 0, w, 4, wd.d); R(ctx, 0, 3, w, 1, wd.dd);
      for (let x = 10; x < w; x += 40) R(ctx, x, 0, 6, 5, wd.b);
    }
    // finestre
    for (const win of car.def.windows) this._window(ctx, win, th, car);
    // pareti di testa con le porte
    for (const ex of [0, w - 6]) {
      R(ctx, ex, 0, 6, IH, wd.dd);
      R(ctx, ex + 1, 0, 4, IH, wd.d);
      if (!(car.def.loco && ex > 0)) {
        R(ctx, ex + 1, DOOR_TOP, 4, IH - DOOR_TOP - 4, '#1c1410');
        R(ctx, ex + (ex === 0 ? 4 : 1), DOOR_TOP, 1, IH - DOOR_TOP - 4, 'rgba(255,200,140,0.25)');
        R(ctx, ex, DOOR_TOP - 2, 6, 2, wd.l);
      }
    }
    // arredi statici (prima a pavimento, poi parete, poi mobili)
    const order = [...car.props].sort((a, b) => (PROPS[a.type].floor ? -2 : PROPS[a.type].wall ? -1 : 0) - (PROPS[b.type].floor ? -2 : PROPS[b.type].wall ? -1 : 0));
    for (const p of order) {
      const T = PROPS[p.type];
      if (T && T.draw) T.draw(ctx, p, th, this.game);
    }
    car.dirty = false;
  }

  _window(ctx, win, th, car) {
    const wd = th.wood;
    const { x, y, w, h } = win;
    box(ctx, x - 3, y - 3, w + 6, h + 6, wd);
    ctx.clearRect(x, y, w, h);
    // traversine
    const bars = car.def.frosted ? 1 : Math.max(1, Math.round(w / 30));
    const mc = wd.d;
    for (let i = 1; i < bars; i++) R(ctx, x + Math.round((w * i) / bars) - 1, y, 2, h, mc);
    if (h > 34 && !car.def.skylight) R(ctx, x, y + Math.round(h * 0.38), w, 2, mc);
    // davanzale
    R(ctx, x - 5, y + h + 2, w + 10, 3, wd.l); R(ctx, x - 5, y + h + 4, w + 10, 1, wd.dd);
    // bastone delle tende
    if (!car.def.skylight && !car.def.loco) { R(ctx, x - 8, y - 6, w + 16, 2, '#7a5a3a'); R(ctx, x - 9, y - 7, 3, 4, '#c8a050'); R(ctx, x + w + 6, y - 7, 3, 4, '#c8a050'); }
  }

  // ---------------- guscio esterno ----------------
  _buildShell(car, world) {
    const w = car.w;
    const amb = world.pal.amb;
    const livery = mul(hex(this.game.save.world.livery || '#6e2a2e'), amb);
    const L = ramp(livery.map((v) => v | 0));
    const gold = rgb(mul([200, 160, 80], amb));
    const snow = rgb(mul([238, 244, 252], amb));
    const snowSh = rgb(mul([180, 196, 222], amb));
    const steel = ramp(mul([70, 74, 86], amb).map((v) => v | 0));
    const extra = car.def.loco ? 150 : 0;
    const lead = car === this.cars[0] ? 30 : 0;
    const [c, ctx] = makeCanvas(w + extra + lead, ROOF + IH + UNDER + 8);
    const ox = lead;
    const top = 0;
    // tetto
    if (car.def.skylight) {
      R(ctx, ox, top + 6, w, ROOF - 6, L.d);
      for (let x = 8; x < w - 8; x += 32) {
        R(ctx, ox + x, top + 2, 26, ROOF - 2, rgba(mul([170, 210, 235], amb), 0.35));
        R(ctx, ox + x, top + 2, 26, 1, rgba([255, 255, 255], 0.5));
        R(ctx, ox + x + 3, top + 4, 1, 6, rgba([255, 255, 255], 0.35));
      }
      for (let x = 6; x < w; x += 32) R(ctx, ox + x, top + 1, 2, ROOF - 1, L.dd);
      R(ctx, ox, top + 1, w, 1, L.dd);
    } else {
      R(ctx, ox + 2, top + 3, w - 4, ROOF - 3, L.dd);
      R(ctx, ox, top + 6, w, ROOF - 6, L.b);
      R(ctx, ox, top + 6, w, 1, L.l);
      R(ctx, ox, ROOF - 3, w, 2, L.d);
      // neve sul tetto
      for (let x = 0; x < w; x++) {
        const hh = 2 + Math.round(hash(Math.floor((x + car.x) / 5), 3) * 3 + Math.sin((x + car.x) * 0.05) * 1.2);
        R(ctx, ox + x, top + 4 - hh + 2, 1, hh, snow);
        if (hash(x + car.x, 8) < 0.15) R(ctx, ox + x, top + 4 - hh + 2, 1, 1, rgb([255, 255, 255]));
      }
      R(ctx, ox, top + 5, w, 1, snowSh);
      // lanterna di ventilazione
      for (let x = 30; x < w - 30; x += 90) { R(ctx, ox + x, top, 18, 4, L.d); R(ctx, ox + x, top - 1, 18, 2, snow); }
    }
    // filetto dorato sotto il tetto
    R(ctx, ox, ROOF - 1, w, 1, gold);
    // pavimento e telaio
    const fy = ROOF + IH;
    R(ctx, ox, fy, w, 7, L.d);
    R(ctx, ox, fy, w, 1, gold);
    R(ctx, ox, fy + 1, w, 1, L.l);
    R(ctx, ox + 4, fy + 7, w - 8, 4, steel.dd);
    for (let x = 12; x < w - 12; x += 16) R(ctx, ox + x, fy + 7, 3, 4, steel.d);
    // carrelli
    for (const bx of [30, w - 30]) {
      R(ctx, ox + bx - 16, fy + 10, 32, 4, steel.d);
      R(ctx, ox + bx - 16, fy + 10, 32, 1, steel.l);
      R(ctx, ox + bx - 3, fy + 9, 6, 3, steel.dd);
    }
    // ghiaccioli sotto il bordo del pavimento
    for (let x = 6; x < w - 6; x += 7) {
      const l = Math.round(hash(x + car.x, 11) * 4);
      if (l > 0) R(ctx, ox + x, fy + 7, 1, l, rgba(mul([220, 235, 250], amb), 0.85));
    }
    // piattaforma posteriore sul primo vagone
    if (lead) {
      R(ctx, 2, fy, lead, 4, L.d); R(ctx, 2, fy, lead, 1, gold);
      for (let x = 4; x < lead; x += 5) R(ctx, x, fy - 18, 1, 18, steel.l);
      R(ctx, 2, fy - 19, lead, 2, steel.l);
      R(ctx, 3, fy - 30, 2, 12, steel.d);
      R(ctx, 0, fy + 4, lead + 2, 2, steel.d);
      R(ctx, 2, fy - 20, lead, 1, snow);
    }
    // locomotiva: caldaia, duomo, camino, fanale, cilindri, spazzaneve
    if (car.def.loco) {
      const bx = ox + w;
      const blk = ramp(mul([46, 48, 58], amb).map((v) => v | 0));
      const red = ramp(mul([150, 46, 40], amb).map((v) => v | 0));
      const brass = rgb(mul([206, 168, 86], amb));
      const by = ROOF + 42, bh = 42;
      // telaio sotto la caldaia
      R(ctx, bx, by + bh + 3, 128, fy - (by + bh + 3) + 3, steel.dd);
      // caldaia cilindrica con riflessi orizzontali
      for (let j = 0; j < bh; j++) {
        const k = j / bh;
        const col = k < 0.08 ? blk.ll : k < 0.2 ? blk.l : k > 0.85 ? blk.dd : k > 0.7 ? blk.d : blk.b;
        R(ctx, bx, by + j, 106, 1, col);
      }
      // camera a fumo, un po' più grande e scura
      for (let j = -2; j < bh + 2; j++) R(ctx, bx + 106, by + j, 20, 1, j < 3 ? blk.l : j > bh - 6 ? blk.dd : blk.d);
      for (let j = 2; j < bh; j += 6) R(ctx, bx + 108, by + j, 1, 1, blk.ll);
      R(ctx, bx + 125, by - 2, 2, bh + 4, blk.dd);
      // fasce d'ottone
      for (let x = 14; x < 106; x += 23) { R(ctx, bx + x, by, 2, bh, brass); R(ctx, bx + x, by, 2, 2, rgb([255, 236, 190].map((v, i) => v * amb[i]))); }
      // duomo e sabbiera
      for (let j = 0; j < 10; j++) { const ww = Math.round(9 * Math.sqrt(1 - ((9 - j) / 10) ** 2)); R(ctx, bx + 46 - ww, by - 10 + j, ww * 2, 1, j < 3 ? blk.l : blk.b); }
      for (let j = 0; j < 7; j++) { const ww = Math.round(6 * Math.sqrt(1 - ((6 - j) / 7) ** 2)); R(ctx, bx + 78 - ww, by - 7 + j, ww * 2, 1, brass); }
      R(ctx, bx + 37, by - 11, 18, 2, snow); R(ctx, bx + 72, by - 8, 12, 1, snow);
      // camino svasato
      R(ctx, bx + 110, by - 20, 9, 20, blk.dd); R(ctx, bx + 111, by - 20, 2, 20, blk.l);
      R(ctx, bx + 107, by - 25, 15, 5, blk.d); R(ctx, bx + 107, by - 25, 15, 1, blk.l); R(ctx, bx + 107, by - 26, 15, 1, snow);
      // fanale
      R(ctx, bx + 118, by - 12, 9, 9, blk.dd); R(ctx, bx + 119, by - 11, 6, 7, blk.d);
      R(ctx, bx + 125, by - 10, 3, 5, rgb(mix([255, 232, 170], mul([255, 232, 170], amb), 0.25)));
      R(ctx, bx + 117, by - 13, 11, 1, snow);
      // neve sulla caldaia
      for (let x = 0; x < 104; x++) if (hash(x, 9) < 0.75) R(ctx, bx + x, by - 1, 1, 1 + ((hash(x, 5) * 2) | 0), snow);
      // passerella con bordo rosso
      R(ctx, bx - 2, by + bh, 130, 3, blk.dd); R(ctx, bx - 2, by + bh + 2, 130, 1, red.b);
      R(ctx, bx - 2, by + bh - 1, 130, 1, snowSh);
      // cilindro e biella
      R(ctx, bx + 98, by + bh + 4, 26, 11, blk.d); R(ctx, bx + 98, by + bh + 4, 26, 1, blk.l);
      R(ctx, bx + 100, by + bh + 7, 22, 1, blk.dd); R(ctx, bx + 100, by + bh + 11, 22, 1, blk.dd);
      // trave dei respingenti e spazzaneve
      R(ctx, bx + 124, fy - 6, 6, 9, red.b); R(ctx, bx + 124, fy - 6, 6, 1, red.l);
      R(ctx, bx + 130, fy - 4, 3, 3, steel.l);
      for (let j = 0; j < 15; j++) R(ctx, bx + 123 + Math.floor(j * 0.95), fy + 3 + j - 2, 2, 1, steel.b);
      for (let j = 0; j < 12; j += 3) R(ctx, bx + 123, fy + 3 + j, Math.floor(j * 0.95) + 2, 1, steel.d);
    }
    car.shell = c;
    car.shellOx = ox;
    car.shellVer = world.palVersion;
    car.ext = null;
  }

  // facciata esterna (menu e transizione "Sali a bordo")
  _buildExterior(car, world) {
    const w = car.w;
    const amb = world.pal.amb;
    const night = world.night;
    const livery = mul(hex(this.game.save.world.livery || '#6e2a2e'), amb).map((v) => v | 0);
    const L = ramp(livery);
    const gold = rgb(mul([200, 160, 80], amb));
    const [c, ctx] = makeCanvas(w, IH);
    R(ctx, 0, 0, w, IH, L.b);
    for (let x = 0; x < w; x += 24) R(ctx, x, 0, 1, IH, L.d);
    R(ctx, 0, 0, w, 2, L.l);
    R(ctx, 0, 64, w, 2, gold);
    R(ctx, 0, IH - 2, w, 2, L.dd);
    const lit = mix([255, 196, 120], [255, 225, 170], 0.3);
    const th = this.themeOf(car);
    for (const win of car.def.windows) {
      const { x, y, w: ww, h } = win;
      R(ctx, x - 2, y - 2, ww + 4, h + 4, L.dd);
      const g = ctx.createLinearGradient(0, y, 0, y + h);
      const dayTop = mul([120, 150, 190], amb), dayBot = mul([190, 205, 220], amb);
      g.addColorStop(0, rgb(mix(dayTop, mix(lit, [255, 160, 90], 0.3), night)));
      g.addColorStop(1, rgb(mix(dayBot, lit, night)));
      ctx.fillStyle = g;
      ctx.fillRect(x, y, ww, h);
      // tende in controluce
      R(ctx, x, y, 5, h, rgba(th.fabric.raw ? mul(th.fabric.raw, [0.8, 0.8, 0.8]) : [120, 50, 40], 0.9));
      R(ctx, x + ww - 5, y, 5, h, rgba(th.fabric.raw ? mul(th.fabric.raw, [0.8, 0.8, 0.8]) : [120, 50, 40], 0.9));
      R(ctx, x + 3, y + 3, 1, h - 6, rgba([255, 255, 255], 0.25));
      const bars = Math.max(1, Math.round(ww / 30));
      for (let i = 1; i < bars; i++) R(ctx, x + Math.round((ww * i) / bars), y, 1, h, L.dd);
      R(ctx, x - 3, y + h + 2, ww + 6, 1, gold);
    }
    // porte alle estremità
    if (!car.def.loco) { R(ctx, 3, DOOR_TOP - 6, 10, IH - DOOR_TOP + 4, L.d); R(ctx, 5, DOOR_TOP - 3, 6, 10, rgb(mix(mul([100, 120, 150], amb), lit, night * 0.8))); }
    R(ctx, w - 13, DOOR_TOP - 6, 10, IH - DOOR_TOP + 4, L.d);
    // pannelli rivettati e nome del vagone in lettere dorate
    for (let x = 6; x < w - 6; x += 12) { R(ctx, x, 4, 1, 1, L.l); R(ctx, x, 62, 1, 1, L.l); R(ctx, x, 68, 1, 1, L.l); R(ctx, x, IH - 5, 1, 1, L.l); }
    const name = EXT_NAMES[car.id] || '';
    const tw = name.length * 4 - 1;
    R(ctx, Math.round(w / 2 - tw / 2) - 4, 74, tw + 8, 9, L.dd);
    R(ctx, Math.round(w / 2 - tw / 2) - 3, 75, tw + 6, 7, L.d);
    pixText(ctx, name, Math.round(w / 2 - tw / 2), 76, gold, rgb(mul([40, 20, 20], amb)));
    // stemma: fiocco di neve dorato
    for (const sx of [24, w - 24]) {
      if (car.def.loco && sx > w / 2) continue;
      R(ctx, sx, 72, 1, 11, gold); R(ctx, sx - 5, 77, 11, 1, gold);
      for (let k = 1; k < 4; k++) { R(ctx, sx - k, 77 - k, 1, 1, gold); R(ctx, sx + k, 77 - k, 1, 1, gold); R(ctx, sx - k, 77 + k, 1, 1, gold); R(ctx, sx + k, 77 + k, 1, 1, gold); }
    }
    car.ext = c;
  }

  _lightSprite(rgbc) {
    const key = rgbc.join(',');
    let s = this.lightSprites.get(key);
    if (s) return s;
    const [c, x] = makeCanvas(64, 64);
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, rgba(rgbc, 1));
    g.addColorStop(0.35, rgba(rgbc, 0.55));
    g.addColorStop(0.7, rgba(rgbc, 0.15));
    g.addColorStop(1, rgba(rgbc, 0));
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
    this.lightSprites.set(key, c);
    return c;
  }

  warmColor(th) {
    const k = Math.round(th.warmth * 6) / 6;
    return mix([255, 236, 210], [255, 168, 86], k).map((v) => Math.round(v));
  }

  // ---------------- disegno di un fotogramma ----------------
  draw(ctx, v) {
    const { W, H, camX, railY, world, t, g, exteriorAlpha } = v;
    if (!this.lightmap || this.lightmap.width !== W || this.lightmap.height !== H) [this.lightmap, this.lctx] = makeCanvas(W, H);
    const iy = railY - UNDER - IH + (this.bob | 0);
    this.iy = iy;
    const visible = this.cars.filter((c) => c.x - camX < W + 160 && c.x + c.w + (c.def.loco ? 160 : 0) - camX > -40);
    for (const car of visible) {
      if (car.dirty) this._buildInterior(car);
      if (car.shellVer !== world.palVersion) this._buildShell(car, world);
    }
    // soffietti tra i vagoni (dietro)
    for (let i = 0; i < this.cars.length - 1; i++) {
      const a = this.cars[i];
      const gx = Math.round(a.x + a.w - camX);
      if (gx < -GAP || gx > W) continue;
      this._gangway(ctx, gx, iy, world);
    }
    // interni
    for (const car of visible) {
      const sx = Math.round(car.x - camX);
      ctx.drawImage(car.canvas, sx, iy);
    }
    // elementi animati
    const lights = [];
    for (const car of visible) {
      const sx = Math.round(car.x - camX);
      const th = this.themeOf(car);
      ctx.save();
      ctx.translate(sx, iy);
      g.fairy = { on: th.fairy && car.theme.fairyOn !== false && this.game.save.world.lights !== false, colors: th.fairy };
      g.car = car;
      for (const p of car.props) {
        const T = PROPS[p.type];
        if (!T) continue;
        if (T.dyn) T.dyn(ctx, p, th, g);
        if (T.lights) {
          const lightsOn = this.game.save.world.lights !== false || T.fire || p.type === 'candle' || p.type === 'lantern';
          if (lightsOn) for (const L of T.lights(p, g)) lights.push({ ...L, x: L.x + sx, y: L.y + iy, car, th });
        }
      }
      // tende
      if (!car.def.skylight && !car.def.loco) for (const win of car.def.windows) this._curtains(ctx, win, th, t, car, g);
      ctx.restore();
    }
    v.drawActors && v.drawActors(ctx, iy);

    // ---- illuminazione ----
    const L = this.lctx;
    const night = world.night;
    const day = 1 - night;
    const dayAmb = mix([238, 232, 226], [200, 205, 220], world.w.cloud * 0.6);
    const nightAmb = [58, 52, 78];
    const amb = mix(nightAmb, dayAmb, day);
    L.globalCompositeOperation = 'source-over';
    L.fillStyle = rgb(amb);
    L.fillRect(0, 0, W, H);
    L.globalCompositeOperation = 'lighter';
    // luce diurna dalle finestre
    if (day > 0.05) {
      const wc = mul([255, 250, 240], world.pal.amb).map((x) => x * 0.5);
      const spr = this._lightSprite(wc.map((x) => Math.round(x)));
      for (const car of visible) for (const win of car.def.windows) {
        const cx = car.x - camX + win.x + win.w / 2, cy = iy + win.y + win.h;
        const r = win.w * 1.1 + 40;
        L.globalAlpha = day * 0.7;
        L.drawImage(spr, cx - r, cy - r * 0.8, r * 2, r * 1.6);
      }
    }
    for (const l of lights) {
      const col = l.col === 'warm' ? this.warmColor(l.th) : LIGHT_COLS[l.col] || [255, 200, 140];
      const spr = this._lightSprite(col);
      const r = l.r * (0.8 + 0.2 * l.th.level);
      L.globalAlpha = clamp(l.a * l.th.level * (0.55 + 0.45 * night), 0, 1);
      L.drawImage(spr, l.x - r, l.y - r, r * 2, r * 2);
    }
    L.globalAlpha = 1;
    // finestre e lucernari: il paesaggio resta com'è
    L.globalCompositeOperation = 'source-over';
    L.fillStyle = '#ffffff';
    for (const car of visible) {
      const sx = car.x - camX;
      for (const win of car.def.windows) L.fillRect(Math.round(sx + win.x), iy + win.y, win.w, win.h);
      if (car.def.skylight) for (let x = 8; x < car.w - 8; x += 32) L.fillRect(Math.round(sx + x), iy, 26, 3);
    }
    // applica la luce solo agli interni e ai soffietti
    ctx.save();
    ctx.beginPath();
    for (const car of visible) ctx.rect(Math.round(car.x - camX) - GAP, iy, car.w + GAP * 2, IH);
    ctx.clip();
    ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(this.lightmap, 0, 0);
    // alone luminoso (bloom)
    ctx.globalCompositeOperation = 'lighter';
    for (const l of lights) {
      const col = l.col === 'warm' ? this.warmColor(l.th) : LIGHT_COLS[l.col] || [255, 200, 140];
      const spr = this._lightSprite(col);
      const r = l.r * 0.45;
      ctx.globalAlpha = clamp(l.a * 0.22 * (0.3 + night) * l.th.level, 0, 1);
      ctx.drawImage(spr, l.x - r, l.y - r, r * 2, r * 2);
    }
    ctx.restore();
    ctx.globalAlpha = 1;

    // vetri: riflessi, condensa, neve sul davanzale
    for (const car of visible) {
      const sx = Math.round(car.x - camX);
      for (const win of car.def.windows) this._glass(ctx, sx + win.x, iy + win.y, win.w, win.h, world, t, car);
    }

    // guscio esterno e ruote
    for (const car of visible) {
      const sx = Math.round(car.x - camX);
      ctx.drawImage(car.shell, sx - car.shellOx, iy - ROOF);
      this._wheels(ctx, sx, iy + IH, car, world);
    }
    const loco = this.cars[this.cars.length - 1];
    if (visible.includes(loco)) this._locoFx(ctx, Math.round(loco.x - camX) + loco.w, iy, world, t, v.dt);
    const rear = this.cars[0];
    if (visible.includes(rear) && night > 0.2) {
      const spr = this._lightSprite([255, 60, 50]);
      const x = Math.round(rear.x - camX) - 26, y = iy + IH - 30;
      R(ctx, x, y, 3, 3, '#ff4a3a');
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.5 * night;
      ctx.drawImage(spr, x - 12, y - 12, 26, 26);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }

    // facciata esterna sopra a tutto (menu, transizioni)
    if (exteriorAlpha > 0.001) {
      ctx.globalAlpha = exteriorAlpha;
      for (const car of visible) {
        if (!car.ext || car.extVer !== world.palVersion) { this._buildExterior(car, world); car.extVer = world.palVersion; }
        ctx.drawImage(car.ext, Math.round(car.x - camX), iy);
      }
      for (let i = 0; i < this.cars.length - 1; i++) {
        const a = this.cars[i];
        const gx = Math.round(a.x + a.w - camX);
        if (gx > -GAP && gx < W) R(ctx, gx, iy + DOOR_TOP - 6, GAP, IH - DOOR_TOP + 6, rgb(mul([40, 40, 48], world.pal.amb)));
      }
      ctx.globalAlpha = 1;
      // finestre accese di notte: alone sulla neve
      if (night > 0.3) {
        ctx.globalCompositeOperation = 'lighter';
        const spr = this._lightSprite([255, 170, 90]);
        ctx.globalAlpha = 0.28 * night * exteriorAlpha;
        for (const car of visible) for (const win of car.def.windows) {
          const cx = car.x - camX + win.x + win.w / 2;
          ctx.drawImage(spr, cx - win.w, iy + win.y - 10, win.w * 2, win.h + 30);
          ctx.drawImage(spr, cx - win.w * 0.8, railY - 4, win.w * 1.6, 16);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
      }
    }
    return lights;
  }

  _gangway(ctx, gx, iy, world) {
    const amb = world.pal.amb;
    const c = ramp(mul([60, 58, 62], amb).map((v) => v | 0));
    R(ctx, gx - 1, iy + DOOR_TOP - 6, GAP + 2, IH - DOOR_TOP + 6, c.dd);
    for (let x = 0; x < GAP; x += 2) R(ctx, gx + x, iy + DOOR_TOP - 6, 1, IH - DOOR_TOP + 6, c.b);
    R(ctx, gx - 1, iy + IH - 4, GAP + 2, 4, rgb(mul([90, 90, 100], amb)));
    R(ctx, gx - 1, iy + IH + 2, GAP + 2, 3, c.dd);
  }

  _curtains(ctx, win, th, t, car, g) {
    const f = th.fabric;
    const sway = g.sway;
    const open = car.theme.curtains === 'closed' ? 0 : 1;
    const cw = open ? 7 : Math.ceil(win.w / 2) + 2;
    const len = win.h + 10;
    for (const side of [0, 1]) {
      const bx = side ? win.x + win.w + 5 - cw : win.x - 5;
      for (let j = 0; j < len; j++) {
        const k = j / len;
        const off = Math.round(Math.sin(t * 1.2 + j * 0.08 + side * 2 + car.x * 0.01) * k * 1.6 * sway);
        const tieIn = open ? Math.round(Math.sin(Math.PI * clamp((k - 0.45) / 0.55, 0, 1)) * 2) * (side ? 1 : -1) : 0;
        const y = win.y - 5 + j;
        const x = bx + off - tieIn;
        R(ctx, x, y, cw, 1, f.b);
        for (let i = 1; i < cw; i += 3) R(ctx, x + i, y, 1, 1, f.d);
        R(ctx, x + (side ? 0 : cw - 1), y, 1, 1, f.l);
      }
      if (open) R(ctx, bx + (side ? -1 : 0), win.y + Math.round(len * 0.55), cw + 1, 2, th.accent.b);
      R(ctx, bx, win.y - 5, cw, 1, f.l);
    }
  }

  _glass(ctx, x, y, w, h, world, t, car) {
    const night = world.night;
    const cold = 0.35 + world.w.snow * 0.35 + world.w.wind * 0.3;
    // neve accumulata sul bordo esterno
    const sn = Math.round(1 + world.w.snow * 3);
    for (let i = 0; i < w; i++) {
      const hh = Math.round(sn * (0.6 + 0.4 * Math.sin(i * 0.4 + car.x)) + (i < 6 ? (6 - i) * 0.6 : 0) + (i > w - 7 ? (i - (w - 7)) * 0.6 : 0));
      R(ctx, x + i, y + h - hh, 1, hh, night > 0.5 ? '#c8d0e2' : '#f4f8fc');
    }
    // vetro smerigliato del bagno
    if (car.def.frosted) { ctx.fillStyle = 'rgba(225,235,240,0.55)'; ctx.fillRect(x, y, w, h); }
    // riflesso caldo dell'interno di notte
    ctx.fillStyle = `rgba(255,190,120,${0.07 * night})`;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = `rgba(200,225,255,${0.05 + 0.04 * (1 - night)})`;
    ctx.fillRect(x, y, w, h);
    // riflessi diagonali
    ctx.fillStyle = `rgba(255,255,255,${0.1 + 0.06 * night})`;
    for (let k = 0; k < Math.min(w, h) * 0.6; k++) {
      ctx.fillRect(x + 4 + k, y + h - 6 - k, 1, 1);
      if (k % 2 === 0) ctx.fillRect(x + 9 + k, y + h - 6 - k, 1, 1);
    }
    // condensa: velo sul fondo e bordi
    const fogA = 0.1 + cold * 0.28;
    const fc = night > 0.5 ? '235,220,210' : '245,248,252';
    for (let j = 0; j < 7; j++) { ctx.fillStyle = `rgba(${fc},${fogA * (1 - j / 7)})`; ctx.fillRect(x, y + h - 1 - j, w, 1); }
    for (let j = 0; j < 3; j++) { ctx.fillStyle = `rgba(${fc},${fogA * 0.6 * (1 - j / 3)})`; ctx.fillRect(x + j, y, 1, h); ctx.fillRect(x + w - 1 - j, y, 1, h); }
    // ghiaccio agli angoli con la tormenta
    if (world.w.wind > 0.4 || night > 0.7) {
      const fr = Math.round(2 + cold * 4);
      ctx.fillStyle = 'rgba(240,248,255,0.5)';
      for (let i = 0; i < fr; i++) for (let j = 0; j < fr - i; j++) if (hash(i * 7 + j, car.x) < 0.6) { ctx.fillRect(x + i, y + j, 1, 1); ctx.fillRect(x + w - 1 - i, y + j, 1, 1); }
    }
    // goccioline che scendono
    const nd = Math.floor(w / 14);
    for (let d = 0; d < nd; d++) {
      const ph = (t * (0.04 + hash(d, car.x) * 0.05) + hash(d, 3)) % 1;
      const dx = x + 3 + Math.floor(hash(d, car.x + 1) * (w - 6));
      const dy = y + 4 + ph * (h - 10);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(dx, Math.round(dy), 1, 2);
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(dx, Math.round(dy - 6), 1, 6);
    }
  }

  _wheels(ctx, sx, fy, car, world) {
    const amb = world.pal.amb;
    const steel = rgb(mul([58, 60, 70], amb));
    const rim = rgb(mul([120, 122, 134], amb));
    const a = world.travel / 5;
    for (const bx of [30, car.w - 30]) for (const dx of [-9, 9]) {
      const cx = sx + bx + dx, cy = fy + UNDER - 5 + 0;
      circle(ctx, cx, cy, 5, steel);
      circle(ctx, cx, cy, 4, rim);
      circle(ctx, cx, cy, 3, steel);
      for (let k = 0; k < 3; k++) { const an = a + (k * Math.PI) / 3; R(ctx, Math.round(cx + Math.cos(an) * 2.5), Math.round(cy + Math.sin(an) * 2.5), 1, 1, rim); R(ctx, Math.round(cx - Math.cos(an) * 2.5), Math.round(cy - Math.sin(an) * 2.5), 1, 1, rim); }
      R(ctx, cx, cy, 1, 1, rim);
    }
    if (car.def.loco) {
      // grandi ruote motrici con biella
      const bx = sx + car.w;
      for (let i = 0; i < 3; i++) {
        const cx = bx + 20 + i * 28, cy = fy + UNDER - 10;
        circle(ctx, cx, cy, 10, steel); circle(ctx, cx, cy, 9, rim); circle(ctx, cx, cy, 8, steel);
        for (let k = 0; k < 6; k++) { const an = a * 0.5 + (k * Math.PI) / 6; line(ctx, cx, cy, cx + Math.cos(an) * 7, cy + Math.sin(an) * 7, rim); }
        circle(ctx, cx, cy, 2, rgb(mul([200, 160, 80], amb)));
      }
      const an = a * 0.5;
      const px = Math.cos(an) * 5, py = Math.sin(an) * 5;
      R(ctx, Math.round(bx + 20 + px), Math.round(fy + UNDER - 11 + py), 57, 2, rgb(mul([170, 170, 182], amb)));
    }
  }

  _locoFx(ctx, bx, iy, world, t, dt) {
    // fumo/vapore dal camino che scivola all'indietro sopra il treno
    const cx = bx + 114, cy = iy + 14;
    const rate = 3 + world.speed * 4;
    if (Math.random() < dt * rate) this.smoke.push({ x: cx + (Math.random() - 0.5) * 4, y: cy, r: 3 + Math.random() * 2, life: 1, vx: -(20 + world.speed * 30 + world.w.wind * 30), vy: -(10 + Math.random() * 8) });
    const night = world.night;
    const base = night > 0.5 ? [150, 155, 175] : [235, 238, 245];
    for (const s of this.smoke) {
      s.life -= dt * 0.28;
      s.x += s.vx * dt; s.y += s.vy * dt; s.vy *= 0.985; s.r += dt * 5;
      const a = Math.max(0, s.life) * 0.55;
      ctx.fillStyle = rgba(mix(base, world.pal.fogCol, 1 - s.life), a);
      circle(ctx, s.x, s.y, Math.round(s.r), ctx.fillStyle);
    }
    this.smoke = this.smoke.filter((s) => s.life > 0);
    // fascio del fanale di notte
    if (night > 0.2 && this.game.save.world.lights !== false) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const hx = bx + 128, hy = iy + 35;
      const g = ctx.createLinearGradient(hx, 0, hx + 220, 0);
      g.addColorStop(0, `rgba(255,230,170,${0.35 * night})`);
      g.addColorStop(1, 'rgba(255,230,170,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(hx, hy - 3); ctx.lineTo(hx + 240, hy - 40); ctx.lineTo(hx + 240, hy + 60); ctx.lineTo(hx, hy + 3);
      ctx.fill();
      ctx.restore();
    }
  }

  // ---------------- interazione ----------------
  hitTest(wx, wy) {
    // wx in coordinate mondo, wy in coordinate schermo del buffer
    const car = this.carAt(wx);
    if (!car) return null;
    const lx = wx - car.x, ly = wy - this.iy;
    if (ly < -4 || ly > IH + 6) return null;
    let best = null, bestArea = 1e9;
    for (const p of car.props) {
      const T = PROPS[p.type];
      if (!T || !T.actions) continue;
      const r = this.propRect(p);
      const pad = 3;
      if (lx >= r.x - pad && lx <= r.x + r.w + pad && ly >= r.y - pad && ly <= r.y + r.h + pad) {
        const area = r.w * r.h;
        if (area < bestArea) { best = p; bestArea = area; }
      }
    }
    return best ? { car, prop: best } : null;
  }

  propRect(p) {
    const T = PROPS[p.type];
    let w = p.w || T.w, h = p.h || T.h;
    if (p.type === 'fairy') return { x: p.x0, y: 0, w: p.x1 - p.x0, h: 12 };
    if (p.type === 'pendant') return { x: p.x - 7, y: 0, w: 14, h: (p.len || 14) + 8 };
    if (p.type === 'lantern' || p.type === 'paperStar') return { x: p.x - 4, y: p.y, w: 9, h: 12 };
    if (p.type === 'candle') return { x: p.x - 3, y: p.y - 12, w: 7, h: 12 };
    if (p.type === 'bellRope') return { x: p.x - 3, y: p.y - 30, w: 7, h: 36 };
    if (T.wall) return { x: p.x - w / 2, y: p.y, w, h };
    if (p.type === 'globe') h = 32;
    return { x: p.x - w / 2, y: FLOOR - h, w, h };
  }

  // dove si mette il personaggio per usare un oggetto
  standX(car, p) {
    const T = PROPS[p.type];
    if (T.seat) return car.x + p.x + (T.seat.dx || 0);
    const r = this.propRect(p);
    if (['bed', 'bathtub', 'counter', 'range', 'planter', 'easel', 'craftTable', 'controls', 'desk', 'globe', 'telescope', 'stove', 'firebox', 'radio', 'bookshelf', 'bookcaseTall', 'sink', 'washbasin', 'mirror', 'nightstand', 'wardrobe', 'catBowl', 'diningTable'].includes(p.type)) {
      // davanti all'oggetto, leggermente di lato
      const side = p.type === 'bed' ? r.x + r.w + 6 : p.type === 'bathtub' ? r.x + r.w + 8 : r.x + r.w / 2 + (p.type === 'easel' ? 14 : p.type === 'telescope' ? -14 : 0);
      return car.x + side;
    }
    return car.x + p.x;
  }
}
