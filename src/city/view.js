// Disegno della città su rotaie in sezione: vagoni a più piani, stanze,
// scale, locomotiva, luci, badge di produzione, sovrapposizioni di costruzione.

import { PROPS } from '../train/props.js';
import { R, box, circle, line, ramp, planks } from '../train/draw.js';
import { pixText } from '../train/train.js';
import { roomLayout } from './art.js';
import { ROOMS, RES, SLOTS } from '../sim/data.js';
import { makeCanvas, hex, mix, mul, rgb, rgba, shade, hash, clamp } from '../core/util.js';

export const G = {
  SLOT_W: 80, IH: 72, FH: 78, STAIR: 18, WALL: 4, GAP: 12, UNDER: 18, ROOF: 12,
};
G.CW = G.WALL + SLOTS * G.SLOT_W + G.STAIR + G.WALL;
G.LOCO_W = 150;
const FLOOR_L = 68; // linea del pavimento nelle coordinate della stanza
const DY = FLOOR_L - 96; // da coordinate degli arredi (FLOOR = 96) a quelle della stanza

const LIGHT_COLS = { candle: [255, 168, 88], fire: [255, 128, 56], grow: [255, 226, 205], fairy: [255, 205, 140], cool: [190, 210, 255] };

export class CityView {
  constructor(game) {
    this.game = game;
    this.cache = new Map();
    this.lightSprites = new Map();
    this.lightmap = null;
    this.smoke = [];
    this.fx = []; // testi fluttuanti "+5 farina"
  }

  get city() { return this.game.city; }

  // ---------- geometria (coordinate mondo: rotaia a y = 0) ----------
  carX(i) { return i * (G.CW + G.GAP); }
  locoX() { return this.city.c.cars.length * (G.CW + G.GAP); }
  get length() { return this.locoX() + G.LOCO_W + 140; }
  floorTop(f) { return -G.UNDER - (f + 1) * G.FH; }
  floorLine(f) { return this.floorTop(f) + FLOOR_L; }
  slotX(i, slot) { return this.carX(i) + G.WALL + slot * G.SLOT_W; }
  stairX(i) { return this.carX(i) + G.WALL + SLOTS * G.SLOT_W + G.STAIR / 2; }
  maxFloors() { return Math.max(1, ...this.city.c.cars.map((c) => c.floors)); }
  height() { return G.UNDER + this.maxFloors() * G.FH + G.ROOF + 20; }
  roomRect(room) {
    const c = this.city.c;
    const i = c.cars.findIndex((car) => car.rooms.includes(room));
    return { x: this.slotX(i, room.slot), y: this.floorTop(room.floor), w: room.size * G.SLOT_W, h: G.IH, car: i };
  }

  // ---------- stanze: tela statica e arredi ----------
  theme(type) {
    const T = ROOMS[type];
    const key = type;
    let th = this.cache.get('th:' + key);
    if (th) return th;
    const fabrics = { cuccette: '#7a5a8a', mensa: '#c8504a', biblioteca: '#7a3a4a', musica: '#8a4a6a', sartoria: '#3d6b8a', giardino: '#5a8a6a', terme: '#e8e0d0' };
    th = {
      wall: ramp(T.wall), wood: ramp(type === 'biblioteca' || type === 'musica' ? '#6b4a32' : '#8a5a3a'), fabric: ramp(fabrics[type] || '#a8604a'),
      accent: ramp('#e9c46a'), knit: ramp('#e8c86a'), rug: ramp('#6a3a4a'), shade: ramp('#f2d8a0'), pattern: T.pattern, warmth: 0.65, level: 1,
      fairy: ['#ffd27a', '#ffc060', '#ffe0a0'],
    };
    this.cache.set('th:' + key, th);
    return th;
  }

  roomArt(room) {
    const key = `${room.id}:${room.type}:${room.size}:${room.level}`;
    let a = this.cache.get(key);
    if (a) return a;
    for (const k of this.cache.keys()) if (k.startsWith(room.id + ':')) this.cache.delete(k);
    const W = room.size * G.SLOT_W;
    const T = ROOMS[room.type];
    const th = this.theme(room.type);
    const { props, spots } = roomLayout(room.type, room.size, room.level);
    props.forEach((p, i) => { p.s = {}; p._i = i; });
    const [c, ctx] = makeCanvas(W, G.IH);
    this._wall(ctx, W, th, room.level);
    const windows = [];
    if (T.glass) windows.push({ x: 6, y: 5, w: W - 12, h: 40 });
    else for (let s = 0; s < room.size; s++) if (!(room.type === 'magazzino') || s === 0) windows.push({ x: s * G.SLOT_W + 24, y: 9, w: 32, h: 26 });
    for (const w of windows) this._window(ctx, w, th, T.glass);
    ctx.save();
    ctx.translate(0, DY);
    const order = [...props].sort((p, q) => (PROPS[p.type].floor ? -2 : PROPS[p.type].wall ? -1 : 0) - (PROPS[q.type].floor ? -2 : PROPS[q.type].wall ? -1 : 0));
    for (const p of order) if (PROPS[p.type] && PROPS[p.type].draw) PROPS[p.type].draw(ctx, p, th, this.game);
    ctx.restore();
    // separatori tra slot fusi: travi sottili
    for (let s = 1; s < room.size; s++) R(ctx, s * G.SLOT_W - 1, 0, 2, 3, th.wood.d);
    a = { canvas: c, props, spots, windows, th, W };
    this.cache.set(key, a);
    return a;
  }

  _wall(ctx, W, th, level) {
    const c = th.wall;
    R(ctx, 0, 0, W, G.IH, c.b);
    const pat = th.pattern;
    const y0 = 3, y1 = 46;
    if (pat === 'stripes') for (let x = 0; x < W; x += 8) { R(ctx, x, y0, 3, y1 - y0, c.l); R(ctx, x + 3, y0, 1, y1 - y0, c.d); }
    else if (pat === 'damask') for (let y = y0 + 3; y < y1; y += 10) for (let x = ((y / 10) & 1) * 6; x < W; x += 12) { R(ctx, x + 2, y, 1, 5, c.l); R(ctx, x, y + 2, 5, 1, c.l); R(ctx, x + 1, y + 1, 3, 3, c.d); }
    else if (pat === 'check') { for (let y = y0; y < y1; y += 6) for (let x = 0; x < W; x += 6) if (((x + y) / 6) & 1) R(ctx, x, y, 6, 6, c.l); }
    else if (pat === 'planks') planks(ctx, 0, y0, W, y1 - y0, c, 'v', 7);
    else if (pat === 'flowers') for (let y = y0 + 3; y < y1; y += 9) for (let x = ((y / 9) & 1) * 5 + 2; x < W; x += 10) { R(ctx, x, y, 3, 1, c.ll); R(ctx, x + 1, y - 1, 1, 3, c.ll); R(ctx, x + 1, y, 1, 1, th.accent.b); }
    else if (pat === 'diamond') for (let y = y0; y < y1; y += 8) for (let x = ((y / 8) & 1) * 4; x < W; x += 8) { R(ctx, x + 3, y, 2, 1, c.d); R(ctx, x + 2, y + 1, 4, 1, c.d); R(ctx, x + 3, y + 2, 2, 1, c.d); }
    ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(0, y0, W, 3);
    // boiserie e pavimento
    const wd = th.wood;
    R(ctx, 0, 46, W, 2, wd.l); R(ctx, 0, 48, W, 14, wd.b);
    for (let x = 3; x < W - 12; x += 18) { R(ctx, x, 50, 14, 10, wd.d); R(ctx, x + 1, 51, 12, 8, wd.b); }
    R(ctx, 0, 62, W, 2, wd.d);
    const fl = ramp(mix(wd.raw, [210, 170, 120], 0.25));
    R(ctx, 0, 64, W, 8, fl.b);
    for (let r = 0; r < 4; r++) { R(ctx, 0, 64 + r * 2, W, 1, r % 2 ? fl.d : fl.l); for (let x = (r * 13) % 29; x < W; x += 29) R(ctx, x, 64 + r * 2, 1, 2, fl.dd); }
    R(ctx, 0, 0, W, 3, wd.d);
    if (level >= 3) for (let x = 6; x < W; x += 20) R(ctx, x, 44, 8, 1, '#c8a050');
  }

  _window(ctx, w, th, glass) {
    const wd = th.wood;
    box(ctx, w.x - 2, w.y - 2, w.w + 4, w.h + 4, wd);
    ctx.clearRect(w.x, w.y, w.w, w.h);
    const bars = glass ? Math.max(2, Math.round(w.w / 26)) : 2;
    for (let i = 1; i < bars; i++) R(ctx, w.x + Math.round((w.w * i) / bars) - 1, w.y, 2, w.h, wd.d);
    if (!glass) R(ctx, w.x, w.y + Math.round(w.h * 0.4), w.w, 1, wd.d);
    R(ctx, w.x - 4, w.y + w.h + 2, w.w + 8, 2, wd.l);
  }

  // ---------- guscio dei vagoni ----------
  shell(i, world) {
    const car = this.city.c.cars[i];
    const key = `shell:${car.id}:${car.floors}:${world.palVersion}`;
    let c = this.cache.get(key);
    if (c) return c;
    for (const k of this.cache.keys()) if (k.startsWith(`shell:${car.id}:`)) this.cache.delete(k);
    const H = car.floors * G.FH + G.ROOF + G.UNDER;
    const [cv, ctx] = makeCanvas(G.CW, H + 4);
    const amb = world.pal.amb;
    const L = ramp(mul(hex(this.game.save.world.livery || '#6e2a2e'), amb).map((v) => v | 0));
    const gold = rgb(mul([200, 160, 80], amb));
    const snow = rgb(mul([238, 244, 252], amb));
    const steel = ramp(mul([70, 74, 86], amb).map((v) => v | 0));
    const wd = ramp('#5a3a2a');
    // tetto innevato
    R(ctx, 2, 3, G.CW - 4, G.ROOF - 3, L.dd); R(ctx, 0, 6, G.CW, G.ROOF - 6, L.b); R(ctx, 0, 6, G.CW, 1, L.l);
    for (let x = 0; x < G.CW; x++) { const hh = 2 + Math.round(hash(Math.floor((x + i * 97) / 5), 3) * 3); R(ctx, x, 6 - hh + 1, 1, hh, snow); }
    R(ctx, 0, G.ROOF - 1, G.CW, 1, gold);
    // pareti di testa, scale e solai
    for (let f = 0; f < car.floors; f++) {
      const top = G.ROOF + (car.floors - 1 - f) * G.FH;
      // muri alle estremità (con porta al piano terra verso il soffietto)
      for (const ex of [0, G.CW - G.WALL]) {
        R(ctx, ex, top, G.WALL, G.FH, wd.d);
        if (f === 0) { R(ctx, ex + 1, top + 28, G.WALL - 2, 40, '#1c1410'); R(ctx, ex, top + 26, G.WALL, 2, wd.b); }
      }
      // pozzo della scala
      const sx = G.WALL + SLOTS * G.SLOT_W;
      R(ctx, sx, top, G.STAIR, G.IH, '#3a2a26');
      R(ctx, sx, top, 1, G.IH, '#2a1e1c');
      for (let k = 0; k < 9; k++) { const yy = top + G.IH - 4 - k * 8; R(ctx, sx + 3 + (k % 2) * 6, yy, 8, 2, '#8a5a3a'); R(ctx, sx + 3 + (k % 2) * 6, yy, 8, 1, '#a8784e'); }
      R(ctx, sx + 2, top, 1, G.IH, '#6b4a32'); R(ctx, sx + G.STAIR - 3, top, 1, G.IH, '#6b4a32');
      // solaio (sezione del pavimento)
      R(ctx, 0, top + G.IH, G.CW, G.FH - G.IH, L.d);
      R(ctx, 0, top + G.IH, G.CW, 1, gold);
      for (let x = 8; x < G.CW; x += 16) R(ctx, x, top + G.IH + 2, 6, 2, L.dd);
    }
    // telaio e carrelli
    const fy = G.ROOF + car.floors * G.FH;
    R(ctx, 4, fy, G.CW - 8, 5, steel.dd);
    for (const bx of [34, G.CW - 34]) { R(ctx, bx - 18, fy + 3, 36, 4, steel.d); R(ctx, bx - 18, fy + 3, 36, 1, steel.l); }
    for (let x = 6; x < G.CW - 6; x += 7) { const l = Math.round(hash(x + i * 31, 11) * 4); if (l) R(ctx, x, fy, 1, l, rgba(mul([220, 235, 250], amb), 0.8)); }
    c = { canvas: cv, H };
    this.cache.set(key, c);
    return c;
  }

  lightSprite(col) {
    const key = col.join(',');
    let s = this.lightSprites.get(key);
    if (s) return s;
    const [c, x] = makeCanvas(64, 64);
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, rgba(col, 1)); g.addColorStop(0.35, rgba(col, 0.55)); g.addColorStop(0.7, rgba(col, 0.15)); g.addColorStop(1, rgba(col, 0));
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    this.lightSprites.set(key, c);
    return c;
  }

  // ---------- fotogramma ----------
  draw(ctx, v) {
    const { W, H, camX, rail, world, t, dt } = v;
    const city = this.city, c = city.c;
    if (!this.lightmap || this.lightmap.width !== W || this.lightmap.height !== H) [this.lightmap, this.lctx] = makeCanvas(W, H);
    const S = (x) => Math.round(x - camX);
    const Y = (y) => Math.round(y + rail);
    const night = world.night;
    const g = this.game.dynState();
    const interiors = [];
    const lights = [];
    const windows = [];

    // soffietti tra i vagoni (piano terra)
    for (let i = 0; i < c.cars.length; i++) {
      const gx = S(this.carX(i) + G.CW);
      if (gx < -G.GAP || gx > W) continue;
      const top = Y(this.floorTop(0));
      R(ctx, gx - 1, top + 24, G.GAP + 2, G.IH - 24, rgb(mul([46, 44, 50], world.pal.amb)));
      for (let x = 0; x < G.GAP; x += 2) R(ctx, gx + x, top + 24, 1, G.IH - 24, rgb(mul([70, 66, 72], world.pal.amb)));
      R(ctx, gx - 1, top + G.IH - 3, G.GAP + 2, 3, rgb(mul([90, 90, 100], world.pal.amb)));
    }

    // stanze
    for (let i = 0; i < c.cars.length; i++) {
      const car = c.cars[i];
      const cx = S(this.carX(i));
      if (cx > W + 10 || cx + G.CW < -10) continue;
      for (let f = 0; f < car.floors; f++) {
        const top = Y(this.floorTop(f));
        if (top > H || top + G.FH < 0) continue;
        interiors.push([cx, top, G.CW, G.IH]);
        // slot vuoti
        for (let s = 0; s < SLOTS; s++) {
          if (city.roomAt(car, f, s)) continue;
          const x = S(this.slotX(i, s));
          this._emptySlot(ctx, x, top, world, i, f, s);
        }
      }
      for (const room of car.rooms) {
        const x = S(this.slotX(i, room.slot)), top = Y(this.floorTop(room.floor));
        if (x > W || x + room.size * G.SLOT_W < 0 || top > H || top + G.IH < 0) continue;
        const art = this.roomArt(room);
        ctx.drawImage(art.canvas, x, top);
        for (const w of art.windows) windows.push([x + w.x, top + w.y, w.w, w.h]);
        // arredi animati e luci
        ctx.save();
        ctx.beginPath(); ctx.rect(x, top, art.W, G.IH); ctx.clip();
        ctx.translate(x, top + DY);
        const working = room.workers.length > 0;
        const gr = { ...g, kitchen: { active: working, kettle: working && room.type !== 'forno', pot: working, oven: working && room.type === 'forno' }, bath: { level: room.type === 'terme' ? 1 : 0 }, growOn: true };
        for (const p of art.props) {
          const P = PROPS[p.type];
          if (P.dyn) P.dyn(ctx, p, art.th, gr);
          if (P.lights) for (const l of P.lights(p, gr)) lights.push({ x: l.x + x, y: l.y + top + DY, r: l.r, col: l.col, a: l.a, th: art.th });
        }
        ctx.restore();
      }
    }

    // residenti (prima della luce, così ne sono illuminati)
    if (v.drawAgents) v.drawAgents(ctx, S, Y);

    // ---- luce ----
    const L = this.lctx;
    const day = 1 - night;
    const amb = mix([58, 50, 80], mix([238, 232, 228], [200, 205, 220], world.w.cloud * 0.6), day);
    L.globalCompositeOperation = 'source-over';
    L.fillStyle = rgb(amb);
    L.fillRect(0, 0, W, H);
    L.globalCompositeOperation = 'lighter';
    if (day > 0.05) {
      const spr = this.lightSprite(mul([255, 250, 240], world.pal.amb).map((x) => Math.round(x * 0.5)));
      L.globalAlpha = day * 0.65;
      for (const [x, y, w, h] of windows) { const r = w + 30; L.drawImage(spr, x + w / 2 - r, y + h - r * 0.6, r * 2, r * 1.4); }
    }
    for (const l of lights) {
      const col = l.col === 'warm' ? [255, 196, 128] : LIGHT_COLS[l.col] || [255, 200, 140];
      L.globalAlpha = clamp(l.a * (0.55 + 0.45 * night), 0, 1);
      const r = l.r * 1.05;
      L.drawImage(this.lightSprite(col), l.x - r, l.y - r, r * 2, r * 2);
    }
    // luce calda di base in ogni stanza costruita, anche senza lampade
    L.globalAlpha = 0.35 * (0.4 + night);
    for (const room of city.rooms()) {
      const rr = this.roomRect(room);
      const x = S(rr.x), y = Y(rr.y);
      if (x > W || x + rr.w < 0) continue;
      L.drawImage(this.lightSprite([255, 190, 120]), x - 10, y - 10, rr.w + 20, G.IH + 20);
    }
    L.globalAlpha = 1;
    L.globalCompositeOperation = 'source-over';
    L.fillStyle = '#ffffff';
    for (const [x, y, w, h] of windows) L.fillRect(x, y, w, h);
    ctx.save();
    ctx.beginPath();
    for (const [x, y, w, h] of interiors) ctx.rect(x - G.GAP, y, w + G.GAP * 2, h);
    ctx.clip();
    ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(this.lightmap, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    for (const l of lights) {
      const col = l.col === 'warm' ? [255, 196, 128] : LIGHT_COLS[l.col] || [255, 200, 140];
      ctx.globalAlpha = clamp(l.a * 0.22 * (0.3 + night), 0, 1);
      const r = l.r * 0.45;
      ctx.drawImage(this.lightSprite(col), l.x - r, l.y - r, r * 2, r * 2);
    }
    ctx.restore();
    ctx.globalAlpha = 1;

    // vetri
    for (const [x, y, w, h] of windows) this._glass(ctx, x, y, w, h, world, t);

    // gusci, ruote, locomotiva
    for (let i = 0; i < c.cars.length; i++) {
      const car = c.cars[i];
      const cx = S(this.carX(i));
      if (cx > W + 10 || cx + G.CW < -10) continue;
      const sh = this.shell(i, world);
      ctx.drawImage(sh.canvas, cx, Y(-G.UNDER - car.floors * G.FH - G.ROOF));
      this._wheels(ctx, cx, Y(0), world);
    }
    this._loco(ctx, S(this.locoX()), Y, world, t, dt, g, lights);
    // fanale rosso in coda
    if (night > 0.2) {
      const x = S(-8), y = Y(-G.UNDER - 30);
      R(ctx, x, y, 3, 3, '#ff4a3a');
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 * night;
      ctx.drawImage(this.lightSprite([255, 60, 50]), x - 12, y - 12, 26, 26);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
    this._badges(ctx, S, Y, t);
    if (v.build) this._buildOverlay(ctx, S, Y, t);
    if (v.selected) this._selection(ctx, S, Y, v.selected, t);
    this._fx(ctx, S, Y, dt);
  }

  _emptySlot(ctx, x, top, world, i, f, s) {
    // spazio non ancora costruito: assi grezze e qualche cassa
    const c = ramp(mul([92, 72, 62], [1, 1, 1]).map((v) => v | 0));
    R(ctx, x, top, G.SLOT_W, G.IH, '#3a2c2a');
    for (let xx = 0; xx < G.SLOT_W; xx += 8) { R(ctx, x + xx, top, 7, G.IH, (xx / 8) % 2 ? '#43322e' : '#3e2e2a'); }
    R(ctx, x, top + 64, G.SLOT_W, 8, '#2a201e');
    if (hash(i * 7 + f * 3 + s, 5) < 0.6) { box(ctx, x + 12 + ((hash(i + s, 2) * 30) | 0), top + 52, 14, 12, c); }
    void world;
  }

  _glass(ctx, x, y, w, h, world, t) {
    const night = world.night;
    ctx.fillStyle = `rgba(255,190,120,${0.06 * night})`; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = `rgba(200,225,255,${0.05 + 0.04 * (1 - night)})`; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = `rgba(255,255,255,${0.1 + 0.05 * night})`;
    for (let k = 0; k < Math.min(w, h) * 0.6; k++) ctx.fillRect(x + 3 + k, y + h - 4 - k, 1, 1);
    const cold = 0.35 + world.w.snow * 0.35 + world.w.wind * 0.3;
    const fc = night > 0.5 ? '235,220,210' : '245,248,252';
    for (let j = 0; j < 5; j++) { ctx.fillStyle = `rgba(${fc},${(0.1 + cold * 0.25) * (1 - j / 5)})`; ctx.fillRect(x, y + h - 1 - j, w, 1); }
    const sn = Math.round(1 + world.w.snow * 2);
    ctx.fillStyle = night > 0.5 ? '#c8d0e2' : '#f4f8fc';
    for (let i = 0; i < w; i++) { const hh = Math.round(sn * (0.6 + 0.4 * Math.sin(i * 0.4 + x))); ctx.fillRect(x + i, y + h - hh, 1, hh); }
    void t;
  }

  _wheels(ctx, cx, fy, world) {
    const amb = world.pal.amb;
    const steel = rgb(mul([58, 60, 70], amb)), rim = rgb(mul([120, 122, 134], amb));
    const a = world.travel / 5;
    for (const bx of [34, G.CW - 34]) for (const dx of [-10, 10]) {
      const x = cx + bx + dx, y = fy - 5;
      circle(ctx, x, y, 5, steel); circle(ctx, x, y, 4, rim); circle(ctx, x, y, 3, steel);
      for (let k = 0; k < 3; k++) { const an = a + (k * Math.PI) / 3; R(ctx, Math.round(x + Math.cos(an) * 2.5), Math.round(y + Math.sin(an) * 2.5), 1, 1, rim); }
    }
  }

  _loco(ctx, lx, Y, world, t, dt, g, lights) {
    const amb = world.pal.amb;
    const L = ramp(mul(hex(this.game.save.world.livery || '#6e2a2e'), amb).map((v) => v | 0));
    const blk = ramp(mul([46, 48, 58], amb).map((v) => v | 0));
    const gold = rgb(mul([206, 168, 86], amb)), snow = rgb(mul([238, 244, 252], amb));
    const top = Y(this.floorTop(0));
    // cabina: interno con focolare e banco di guida
    const cabW = 120;
    R(ctx, lx, top, cabW, G.IH, '#4a3a30');
    planks(ctx, lx + 4, top + 3, cabW - 8, 44, ramp('#5a4a3a'), 'v', 7);
    R(ctx, lx, top + 64, cabW, 8, '#6a4a32');
    ctx.save(); ctx.translate(lx, top + DY);
    const th = this.theme('legnaia');
    PROPS.firebox.draw(ctx, { x: 26 }, th); PROPS.firebox.dyn(ctx, { x: 26, s: {} }, th, g);
    PROPS.controls.draw(ctx, { x: 86 }, th); PROPS.controls.dyn(ctx, { x: 86 }, th, g);
    ctx.restore();
    lights.push({ x: lx + 26, y: top + 48, r: 50, col: 'fire', a: 0.9 });
    // finestrino della cabina
    R(ctx, lx + 52, top + 10, 20, 22, rgba([180, 210, 235], 0.25)); R(ctx, lx + 50, top + 8, 24, 2, '#3a2a22'); R(ctx, lx + 50, top + 32, 24, 2, '#3a2a22');
    // tetto e telaio della cabina
    R(ctx, lx - 2, top - G.ROOF + 4, cabW + 6, G.ROOF - 4, L.b); R(ctx, lx - 2, top - 3, cabW + 6, 3, L.d);
    R(ctx, lx - 2, top - G.ROOF + 2, cabW + 6, 2, snow);
    R(ctx, lx, top + G.IH, cabW, G.FH - G.IH + G.UNDER - 8, L.d); R(ctx, lx, top + G.IH, cabW, 1, gold);
    // caldaia
    const bx = lx + cabW, by = top + 26, bh = 40;
    R(ctx, bx, by + bh + 3, 120, Y(0) - 6 - (by + bh + 3), blk.dd);
    for (let j = 0; j < bh; j++) { const k = j / bh; R(ctx, bx, by + j, 100, 1, k < 0.08 ? blk.ll : k < 0.2 ? blk.l : k > 0.85 ? blk.dd : k > 0.7 ? blk.d : blk.b); }
    for (let j = -2; j < bh + 2; j++) R(ctx, bx + 100, by + j, 18, 1, j < 3 ? blk.l : j > bh - 6 ? blk.dd : blk.d);
    for (let x = 14; x < 100; x += 22) R(ctx, bx + x, by, 2, bh, gold);
    for (let j = 0; j < 9; j++) { const ww = Math.round(8 * Math.sqrt(1 - ((8 - j) / 9) ** 2)); R(ctx, bx + 42 - ww, by - 9 + j, ww * 2, 1, j < 3 ? blk.l : blk.b); }
    R(ctx, bx + 34, by - 10, 16, 2, snow);
    R(ctx, bx + 104, by - 18, 8, 18, blk.dd); R(ctx, bx + 101, by - 23, 14, 5, blk.d); R(ctx, bx + 101, by - 24, 14, 1, snow);
    R(ctx, bx + 112, by - 10, 8, 8, blk.dd); R(ctx, bx + 118, by - 8, 3, 4, '#ffe8aa');
    for (let x = 0; x < 98; x++) if (hash(x, 9) < 0.75) R(ctx, bx + x, by - 1, 1, 1, snow);
    R(ctx, bx - 2, by + bh, 122, 3, blk.dd); R(ctx, bx - 2, by + bh + 2, 122, 1, rgb(mul([150, 46, 40], amb)));
    // ruote motrici e biella
    const a = world.travel / 10;
    const steel = rgb(mul([58, 60, 70], amb)), rim = rgb(mul([120, 122, 134], amb));
    for (let i = 0; i < 3; i++) {
      const cx = bx + 18 + i * 28, cy = Y(0) - 10;
      circle(ctx, cx, cy, 10, steel); circle(ctx, cx, cy, 9, rim); circle(ctx, cx, cy, 8, steel);
      for (let k = 0; k < 6; k++) { const an = a + (k * Math.PI) / 6; line(ctx, cx, cy, cx + Math.cos(an) * 7, cy + Math.sin(an) * 7, rim); }
    }
    R(ctx, Math.round(bx + 18 + Math.cos(a) * 5), Math.round(Y(0) - 11 + Math.sin(a) * 5), 57, 2, rgb(mul([170, 170, 182], amb)));
    for (let j = 0; j < 14; j++) R(ctx, bx + 118 + Math.floor(j * 0.9), Y(0) - 14 + j, 2, 1, rim);
    // vapore dal camino
    const sx = bx + 108, sy = by - 24;
    if (Math.random() < dt * (3 + world.speed * 4)) this.smoke.push({ x: sx + this.game.camX, y: sy - Y(0), r: 3, life: 1, vx: -(20 + world.speed * 30 + world.w.wind * 30), vy: -(10 + Math.random() * 8) });
    const base = world.night > 0.5 ? [150, 150, 175] : [235, 238, 245];
    for (const s of this.smoke) {
      s.life -= dt * 0.28; s.x += s.vx * dt; s.y += s.vy * dt; s.vy *= 0.985; s.r += dt * 5;
      circle(ctx, s.x - this.game.camX, s.y + Y(0), Math.round(s.r), rgba(mix(base, world.pal.fogCol, 1 - s.life), Math.max(0, s.life) * 0.5));
    }
    this.smoke = this.smoke.filter((s) => s.life > 0);
    // fanale
    if (world.night > 0.2) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const hx = bx + 121, hy = by - 6;
      const gr = ctx.createLinearGradient(hx, 0, hx + 220, 0);
      gr.addColorStop(0, `rgba(255,230,170,${0.35 * world.night})`); gr.addColorStop(1, 'rgba(255,230,170,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(hx, hy - 3); ctx.lineTo(hx + 240, hy - 40); ctx.lineTo(hx + 240, hy + 60); ctx.lineTo(hx, hy + 3); ctx.fill();
      ctx.restore();
    }
  }

  // badge di produzione sopra le stanze
  _badges(ctx, S, Y, t) {
    const city = this.city;
    for (const room of city.rooms()) {
      const T = ROOMS[room.type];
      const rr = this.roomRect(room);
      const cx = S(rr.x + rr.w / 2), y = Y(rr.y) + 4;
      if (T.out && room.stock >= Math.min(T.batch, city.stockCap(room))) {
        const n = Math.floor(room.stock);
        const label = String(n);
        const w = 12 + label.length * 4;
        const bob = Math.round(Math.sin(t * 3 + room.id) * 1.2) + (room.full ? 0 : 0);
        const x = cx - w / 2, yy = y + bob;
        R(ctx, x, yy, w, 11, room.full ? '#f6d27a' : '#fbf3e6');
        R(ctx, x - 1, yy + 1, w + 2, 9, room.full ? '#f6d27a' : '#fbf3e6');
        R(ctx, x + 2, yy + 2, 7, 7, RES[T.out].color); R(ctx, x + 2, yy + 2, 7, 1, 'rgba(255,255,255,0.5)');
        R(ctx, x + 2, yy + 8, 7, 1, 'rgba(0,0,0,0.25)');
        pixText(ctx, label, x + 11, yy + 3, '#3a2a30');
        R(ctx, cx - 1, yy + 11, 3, 2, room.full ? '#f6d27a' : '#fbf3e6');
      } else if (T.out && room.workers.length && !room.blocked) {
        // barra di avanzamento: si vede il lavoro che procede
        const w = Math.min(36, rr.w - 20), x = cx - w / 2, yy = y + 2;
        R(ctx, x - 1, yy - 1, w + 2, 5, 'rgba(20,14,24,0.55)');
        R(ctx, x, yy, Math.max(1, Math.round(w * Math.min(1, room.progress))), 3, RES[T.out].color);
        R(ctx, x, yy, Math.max(1, Math.round(w * Math.min(1, room.progress))), 1, 'rgba(255,255,255,0.45)');
      } else if (room.blocked) {
        const x = cx - 7, yy = y;
        R(ctx, x, yy, 14, 11, '#3a2a3a'); R(ctx, x + 3, yy + 2, 7, 7, RES[room.blocked].color);
        line(ctx, x + 2, yy + 9, x + 11, yy + 1, '#e8604a');
      }
    }
  }

  _buildOverlay(ctx, S, Y, t) {
    const city = this.city, c = city.c;
    const pulse = 0.55 + 0.25 * Math.sin(t * 3);
    for (let i = 0; i < c.cars.length; i++) {
      const car = c.cars[i];
      for (let f = 0; f < car.floors; f++) for (let s = 0; s < SLOTS; s++) {
        if (city.roomAt(car, f, s)) continue;
        const x = S(this.slotX(i, s)), y = Y(this.floorTop(f));
        ctx.fillStyle = `rgba(255,220,160,${0.12 * pulse})`; ctx.fillRect(x + 2, y + 2, G.SLOT_W - 4, G.IH - 4);
        ctx.fillStyle = `rgba(255,230,190,${pulse})`;
        for (let k = 0; k < G.SLOT_W - 4; k += 4) { ctx.fillRect(x + 2 + k, y + 2, 2, 1); ctx.fillRect(x + 2 + k, y + G.IH - 3, 2, 1); }
        for (let k = 0; k < G.IH - 4; k += 4) { ctx.fillRect(x + 2, y + 2 + k, 1, 2); ctx.fillRect(x + G.SLOT_W - 3, y + 2 + k, 1, 2); }
        R(ctx, x + G.SLOT_W / 2 - 5, y + G.IH / 2 - 1, 11, 3, '#ffe6b8'); R(ctx, x + G.SLOT_W / 2 - 1, y + G.IH / 2 - 5, 3, 11, '#ffe6b8');
      }
      if (car.floors < 3) this._plusBadge(ctx, S(this.carX(i) + G.CW / 2), Y(-G.UNDER - car.floors * G.FH - G.ROOF) - 16, 'PIANO', pulse);
    }
    if (c.cars.length < 12) this._plusBadge(ctx, S(-50), Y(this.floorTop(0)) + 26, 'VAGONE', pulse);
  }

  _plusBadge(ctx, cx, y, label, pulse) {
    const w = label.length * 4 + 16;
    R(ctx, cx - w / 2, y, w, 12, `rgba(255,214,150,${0.7 + pulse * 0.3})`);
    R(ctx, cx - w / 2 + 3, y + 5, 5, 1, '#3a2a30'); R(ctx, cx - w / 2 + 5, y + 3, 1, 5, '#3a2a30');
    pixText(ctx, label, cx - w / 2 + 11, y + 4, '#3a2a30');
  }

  _selection(ctx, S, Y, room, t) {
    if (!this.city.rooms().includes(room)) return;
    const rr = this.roomRect(room);
    const x = S(rr.x), y = Y(rr.y);
    ctx.fillStyle = `rgba(255,214,140,${0.7 + 0.3 * Math.sin(t * 4)})`;
    ctx.fillRect(x, y, rr.w, 1); ctx.fillRect(x, y + G.IH - 1, rr.w, 1); ctx.fillRect(x, y, 1, G.IH); ctx.fillRect(x + rr.w - 1, y, 1, G.IH);
  }

  floatText(wx, wy, text, color) { this.fx.push({ x: wx, y: wy, text, color, life: 1.6 }); }

  _fx(ctx, S, Y, dt) {
    for (const f of this.fx) {
      f.life -= dt; f.y -= dt * 14;
      const a = Math.min(1, f.life);
      ctx.globalAlpha = a;
      const w = f.text.length * 4 + 4;
      R(ctx, S(f.x) - w / 2, Y(f.y) - 1, w, 7, 'rgba(30,20,30,0.7)');
      pixText(ctx, f.text, S(f.x) - w / 2 + 2, Y(f.y), f.color || '#fff4d8');
      ctx.globalAlpha = 1;
    }
    this.fx = this.fx.filter((f) => f.life > 0);
  }

  // ---------- pick ----------
  hit(wx, wy) {
    const city = this.city, c = city.c;
    for (let i = 0; i < c.cars.length; i++) {
      const car = c.cars[i];
      const x0 = this.carX(i);
      if (wx < x0 - 4 || wx > x0 + G.CW + 4) continue;
      for (let f = 0; f < car.floors; f++) {
        const top = this.floorTop(f);
        if (wy < top - 14 || wy > top + G.FH) continue;
        const slot = Math.floor((wx - x0 - G.WALL) / G.SLOT_W);
        if (slot < 0 || slot >= SLOTS) return { kind: 'stair', car: i, floor: f };
        const room = city.roomAt(car, f, slot);
        if (room) return { kind: 'room', room, car: i, floor: f };
        return { kind: 'empty', car: i, floor: f, slot };
      }
      const roofY = -G.UNDER - car.floors * G.FH - G.ROOF;
      if (wy < roofY && wy > roofY - 22) return { kind: 'roof', car: i };
    }
    if (wx < -10 && wx > -90 && wy > this.floorTop(0) && wy < 0) return { kind: 'rear' };
    if (wx > this.locoX() && wx < this.locoX() + 260 && wy > this.floorTop(0) - 30 && wy < 0) return { kind: 'loco' };
    return null;
  }
}
