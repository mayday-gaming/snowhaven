// Generatore di sprite pixel art: personaggio (molte pose) e gatto.
// Ogni fotogramma viene disegnato una volta, contornato e messo in cache.

import { makeCanvas, hex, shade, rgb } from '../core/util.js';

const FW = 26, FH = 38; // fotogramma personaggio
const AX = 12, AY = 37; // ancora: punto tra i piedi

function outline(c, col = [38, 26, 30]) {
  const x = c.getContext('2d');
  const d = x.getImageData(0, 0, c.width, c.height);
  const a = d.data, w = c.width, h = c.height;
  const out = new Uint8ClampedArray(a);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const k = (j * w + i) * 4;
    if (a[k + 3] > 0) continue;
    const n = (i > 0 && a[k - 1] > 0) || (i < w - 1 && a[k + 7] > 0) || (j > 0 && a[k - w * 4 + 3] > 0) || (j < h - 1 && a[k + w * 4 + 3] > 0);
    if (n) { out[k] = col[0]; out[k + 1] = col[1]; out[k + 2] = col[2]; out[k + 3] = 255; }
  }
  d.data.set(out);
  x.putImageData(d, 0, 0);
}

function P(ctx, x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); }
function limb(ctx, x0, y0, x1, y1, w, c) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  ctx.fillStyle = c;
  for (let i = 0; i <= n; i++) ctx.fillRect(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), w, w);
}

export class CharacterSprites {
  constructor(colors) {
    this.setColors(colors);
  }
  setColors(colors) {
    this.colors = colors;
    const r = (h) => { const b = hex(h); return { b: rgb(b), l: rgb(shade(b, 0.2)), d: rgb(shade(b, -0.25)), dd: rgb(shade(b, -0.45)) }; };
    this.C = { hair: r(colors.hair), sweater: r(colors.sweater), scarf: r(colors.scarf), pants: r(colors.pants), skin: r(colors.skin), boot: r(colors.boot || '#4a3226') };
    this.look = colors.look || {};
    if (this.look.hat) this.C.hat = r(this.look.hat.color);
    if (this.look.beard) this.C.beard = r(this.look.beard);
    if (this.look.coat) this.C.coat = r(this.look.coat);
    this.cache = new Map();
  }

  get(pose, frame = 0) {
    const key = pose + ':' + frame;
    let c = this.cache.get(key);
    if (!c) {
      [c] = makeCanvas(FW, FH);
      this._draw(c.getContext('2d'), pose, frame);
      outline(c);
      this.cache.set(key, c);
    }
    return c;
  }

  // testa: occhi chiusi con blink
  _head(ctx, hx, hy, o = {}) {
    const C = this.C;
    // capelli dietro
    P(ctx, hx - 4, hy - 4, 8, 10, C.hair.b);
    P(ctx, hx - 4, hy + 2, 3, 5, C.hair.d);
    // viso
    P(ctx, hx - 1, hy - 1, 6, 7, C.skin.b);
    P(ctx, hx + 5, hy + 1, 1, 2, C.skin.b); // naso
    P(ctx, hx - 1, hy + 5, 5, 1, C.skin.d);
    // frangia e calotta
    P(ctx, hx - 4, hy - 5, 9, 3, C.hair.b);
    P(ctx, hx - 3, hy - 6, 6, 1, C.hair.b);
    P(ctx, hx + 1, hy - 2, 4, 2, C.hair.b);
    P(ctx, hx - 2, hy - 5, 5, 1, C.hair.l);
    P(ctx, hx + 4, hy - 2, 1, 1, C.hair.d);
    // orecchio
    P(ctx, hx - 1, hy + 1, 1, 2, C.skin.d);
    // occhio, guancia
    if (o.closed) P(ctx, hx + 2, hy + 2, 2, 1, '#3a2a2a');
    else { P(ctx, hx + 3, hy + 1, 1, 2, '#2a1e22'); }
    P(ctx, hx + 3, hy + 3, 2, 1, 'rgba(230,120,110,0.55)');
    const L = this.look;
    if (L.hair === 'long') { P(ctx, hx - 5, hy - 2, 4, 12, C.hair.b); P(ctx, hx - 5, hy + 6, 3, 4, C.hair.d); }
    if (L.hair === 'bun') { P(ctx, hx - 6, hy - 6, 4, 4, C.hair.b); P(ctx, hx - 5, hy - 6, 2, 1, C.hair.l); }
    if (L.hair === 'grey') { /* colore già grigio, nessuna forma extra */ }
    if (L.beard) { P(ctx, hx, hy + 3, 6, 4, C.beard.b); P(ctx, hx + 4, hy + 3, 2, 1, C.beard.l); P(ctx, hx + 3, hy + 4, 2, 1, '#3a2020'); }
    if (L.glasses) { P(ctx, hx + 2, hy + 1, 3, 2, 'rgba(200,230,255,0.55)'); P(ctx, hx + 1, hy + 1, 1, 1, '#2a2020'); P(ctx, hx + 5, hy + 1, 1, 1, '#2a2020'); }
    if (L.hat) {
      const H = C.hat, k = L.hat.kind;
      if (k === 'beanie') { P(ctx, hx - 4, hy - 7, 9, 5, H.b); P(ctx, hx - 4, hy - 3, 9, 1, H.d); P(ctx, hx - 1, hy - 9, 3, 2, H.l); }
      else if (k === 'cap') { P(ctx, hx - 4, hy - 7, 9, 4, H.b); P(ctx, hx + 3, hy - 3, 5, 1, H.d); P(ctx, hx - 4, hy - 7, 9, 1, H.l); }
      else if (k === 'beret') { P(ctx, hx - 5, hy - 7, 10, 3, H.b); P(ctx, hx - 4, hy - 8, 7, 1, H.l); P(ctx, hx, hy - 9, 1, 1, H.d); }
      else if (k === 'brim') { P(ctx, hx - 3, hy - 9, 7, 5, H.b); P(ctx, hx - 6, hy - 4, 13, 1, H.d); P(ctx, hx - 3, hy - 6, 7, 1, C.scarf.b); }
    }
  }

  _torso(ctx, x, y, o = {}) {
    const C = this.C;
    // maglione con motivo nordico
    P(ctx, x - 4, y, 8, 10, C.sweater.b);
    P(ctx, x - 4, y, 2, 10, C.sweater.d);
    P(ctx, x - 4, y + 9, 8, 1, C.sweater.d);
    for (let i = 0; i < 8; i += 2) P(ctx, x - 4 + i + ((y + 4) & 1), y + 4, 1, 1, C.sweater.l);
    P(ctx, x - 3, y + 5, 7, 1, C.sweater.l);
    // sciarpa
    P(ctx, x - 4, y - 1, 9, 2, C.scarf.b);
    P(ctx, x - 4, y - 1, 9, 1, C.scarf.l);
    if (!o.noTail) { P(ctx, x - 5, y + 1, 2, 5, C.scarf.b); P(ctx, x - 5, y + 5, 2, 1, C.scarf.d); }
    if (C.coat && !o.sitting) {
      // cappotto lungo sopra il maglione
      P(ctx, x - 4, y + 1, 8, 13, C.coat.b);
      P(ctx, x - 4, y + 1, 2, 13, C.coat.d);
      P(ctx, x + 1, y + 1, 1, 13, C.coat.d);
      for (let j = 3; j < 12; j += 3) P(ctx, x + 2, y + j, 1, 1, '#d8c08a');
      P(ctx, x - 4, y + 13, 8, 1, C.coat.dd);
    } else if (C.coat) {
      P(ctx, x - 4, y + 1, 8, 9, C.coat.b); P(ctx, x - 4, y + 1, 2, 9, C.coat.d); P(ctx, x + 1, y + 1, 1, 9, C.coat.d);
    }
  }

  _draw(ctx, pose, f) {
    const C = this.C;
    const ph = (f / 8) * Math.PI * 2;
    const ax = AX, ay = AY;
    if (pose === 'walk' || pose === 'stand' || pose === 'blink' || pose === 'run') {
      const walking = pose !== 'stand' && pose !== 'blink';
      const amp = pose === 'run' ? 4 : 3;
      const s = walking ? Math.sin(ph) : 0;
      const bob = walking ? Math.round(Math.abs(Math.cos(ph)) * 1) : (f % 4 === 2 ? 1 : 0);
      const hipY = ay - 12 + bob;
      // gamba dietro
      const lb = { kx: ax - 1 - s * amp * 0.6, ky: hipY + 5, fx: ax - 1 - s * amp, fy: ay - 2 + Math.max(0, s) * 1 };
      const lf = { kx: ax + 1 + s * amp * 0.6, ky: hipY + 5, fx: ax + 1 + s * amp, fy: ay - 2 + Math.max(0, -s) * 1 };
      limb(ctx, ax - 2, hipY, lb.kx - 1, lb.ky, 2, C.pants.d);
      limb(ctx, lb.kx - 1, lb.ky, lb.fx - 1, lb.fy - 1, 2, C.pants.d);
      P(ctx, lb.fx - 2, lb.fy - 1, 4, 2, C.boot.d);
      // braccio dietro
      limb(ctx, ax - 1, hipY - 9, ax - 1 - s * 3, hipY - 2, 2, C.sweater.d);
      P(ctx, ax - 1 - s * 3, hipY - 1, 2, 2, C.skin.d);
      // busto e testa
      this._torso(ctx, ax, hipY - 10);
      this._head(ctx, ax, hipY - 17, { closed: pose === 'blink' });
      // gamba davanti
      limb(ctx, ax, hipY, lf.kx, lf.ky, 2, C.pants.b);
      limb(ctx, lf.kx, lf.ky, lf.fx, lf.fy - 1, 2, C.pants.b);
      P(ctx, lf.fx - 1, lf.fy - 1, 4, 2, C.boot.b);
      P(ctx, lf.fx - 1, lf.fy - 1, 4, 1, C.boot.l);
      // braccio davanti
      limb(ctx, ax + 1, hipY - 9, ax + 1 + s * 3, hipY - 2, 2, C.sweater.b);
      P(ctx, ax + 1 + s * 3, hipY - 1, 2, 2, C.skin.b);
      return;
    }
    if (['sit', 'read', 'knit', 'drink', 'drive', 'blanket', 'sitBlink'].includes(pose)) {
      // ancora: anca sul sedile (ax, ay-12)
      const hipY = ay - 12;
      const breathe = f % 8 >= 4 ? 1 : 0;
      // gambe: coscia in avanti, stinco giù
      limb(ctx, ax - 1, hipY, ax + 5, hipY, 2, C.pants.d);
      limb(ctx, ax + 5, hipY, ax + 5, ay - 2, 2, C.pants.d);
      P(ctx, ax + 4, ay - 2, 4, 2, C.boot.d);
      this._torso(ctx, ax - 1, hipY - 10 + breathe * 0, { noTail: false, sitting: true });
      this._head(ctx, ax - 1, hipY - 17, { closed: pose === 'sitBlink' || pose === 'blanket' && f % 8 > 5 });
      limb(ctx, ax, hipY, ax + 6, hipY, 2, C.pants.b);
      limb(ctx, ax + 6, hipY, ax + 7, ay - 2, 2, C.pants.b);
      P(ctx, ax + 6, ay - 2, 4, 2, C.boot.b);
      const hy = hipY - 9;
      if (pose === 'read') {
        // libro aperto tra le mani
        limb(ctx, ax, hy, ax + 4, hy + 5, 2, C.sweater.b);
        P(ctx, ax + 4, hy + 1, 6, 6, '#f2ead6'); P(ctx, ax + 4, hy + 1, 1, 6, '#7a3b32'); P(ctx, ax + 9, hy + 1, 1, 6, '#7a3b32');
        P(ctx, ax + 7, hy + 1, 1, 6, '#c8b898');
        if (f % 8 === 7) P(ctx, ax + 6, hy, 2, 4, '#fffaf0');
        P(ctx, ax + 4, hy + 5, 2, 2, C.skin.b);
      } else if (pose === 'knit') {
        limb(ctx, ax, hy, ax + 4, hy + 6, 2, C.sweater.b);
        const k = f % 2;
        limb(ctx, ax + 4, hy + 6, ax + 10, hy + 1 + k, 1, '#c8c8d0');
        limb(ctx, ax + 5, hy + 7, ax + 10, hy + 4 - k, 1, '#c8c8d0');
        P(ctx, ax + 3, hy + 7, 6, 3, C.scarf.b); P(ctx, ax + 3, hy + 8, 6, 1, C.scarf.l);
        P(ctx, ax + 4, hy + 6, 2, 2, C.skin.b);
      } else if (pose === 'drink') {
        const up = f % 8 < 4;
        limb(ctx, ax, hy, ax + 3, hy + (up ? 2 : 6), 2, C.sweater.b);
        const cy = up ? hy - 2 : hy + 5;
        P(ctx, ax + 3, cy, 3, 4, '#e8e0d0'); P(ctx, ax + 6, cy + 1, 1, 2, '#e8e0d0');
        P(ctx, ax + 3, cy + 3, 2, 2, C.skin.b);
      } else if (pose === 'drive') {
        limb(ctx, ax, hy, ax + 7, hy + 2, 2, C.sweater.b);
        P(ctx, ax + 7, hy + 2, 2, 2, C.skin.b);
      } else if (pose === 'blanket') {
        // coperta avvolta sulle gambe e sulle spalle
        P(ctx, ax - 5, hipY - 9, 10, 9, C.scarf.d);
        P(ctx, ax - 4, hipY - 3, 13, 5, C.scarf.b);
        for (let i = 0; i < 12; i += 3) P(ctx, ax - 4 + i, hipY - 2, 1, 4, C.scarf.l);
        P(ctx, ax - 5, hipY - 9, 10, 1, C.scarf.l);
      } else {
        limb(ctx, ax, hy, ax + 4, hy + 7, 2, C.sweater.b);
        P(ctx, ax + 4, hy + 7, 2, 2, C.skin.b);
      }
      return;
    }
    if (['cook', 'paint', 'warm', 'reach', 'wash', 'pet', 'crouch', 'water'].includes(pose)) {
      const crouch = pose === 'crouch' || pose === 'pet' || pose === 'water';
      const hipY = ay - (crouch ? 8 : 12);
      if (crouch) {
        limb(ctx, ax - 2, hipY, ax + 3, hipY - 2, 2, C.pants.d);
        limb(ctx, ax + 3, hipY - 2, ax + 1, ay - 2, 2, C.pants.d);
        P(ctx, ax, ay - 2, 4, 2, C.boot.d);
      } else {
        limb(ctx, ax - 2, hipY, ax - 2, ay - 2, 2, C.pants.d);
        P(ctx, ax - 3, ay - 2, 4, 2, C.boot.d);
      }
      this._torso(ctx, ax, hipY - 10);
      this._head(ctx, ax + (crouch ? 1 : 0), hipY - 17);
      if (crouch) {
        limb(ctx, ax, hipY, ax + 5, hipY - 1, 2, C.pants.b);
        limb(ctx, ax + 5, hipY - 1, ax + 4, ay - 2, 2, C.pants.b);
        P(ctx, ax + 3, ay - 2, 4, 2, C.boot.b);
      } else {
        limb(ctx, ax, hipY, ax + 1, ay - 2, 2, C.pants.b);
        P(ctx, ax, ay - 2, 4, 2, C.boot.b);
      }
      const sy = hipY - 9;
      const k = f % 4;
      if (pose === 'cook' || pose === 'wash') {
        const dx = [0, 1, 0, -1][k], dy = [0, 1, 2, 1][k];
        limb(ctx, ax + 1, sy, ax + 7 + dx, sy + 4 + dy, 2, C.sweater.b);
        P(ctx, ax + 7 + dx, sy + 4 + dy, 2, 2, C.skin.b);
      } else if (pose === 'paint') {
        const dy = [0, -2, -3, -1][k];
        limb(ctx, ax + 1, sy, ax + 6, sy - 2 + dy, 2, C.sweater.b);
        P(ctx, ax + 6, sy - 3 + dy, 2, 2, C.skin.b);
        limb(ctx, ax + 7, sy - 3 + dy, ax + 10, sy - 6 + dy, 1, '#8a5a3a');
        P(ctx, ax + 10, sy - 7 + dy, 1, 1, ['#d84a4a', '#6a9ad8', '#e8c86a', '#8ac07a'][(f >> 2) % 4]);
      } else if (pose === 'warm') {
        limb(ctx, ax + 1, sy, ax + 7, sy + 2, 2, C.sweater.b);
        P(ctx, ax + 7, sy + 1 + (k > 1 ? 1 : 0), 2, 3, C.skin.b);
      } else if (pose === 'reach') {
        limb(ctx, ax + 1, sy, ax + 4, sy - 8, 2, C.sweater.b);
        P(ctx, ax + 4, sy - 10, 2, 2, C.skin.b);
      } else if (pose === 'pet') {
        const dx = [0, 1, 2, 1][k];
        limb(ctx, ax + 2, sy, ax + 7 + dx, sy + 6, 2, C.sweater.b);
        P(ctx, ax + 7 + dx, sy + 6, 2, 2, C.skin.b);
      } else if (pose === 'water') {
        limb(ctx, ax + 2, sy, ax + 7, sy + 3, 2, C.sweater.b);
        P(ctx, ax + 6, sy + 1, 6, 4, '#5a8aa8'); P(ctx, ax + 12, sy + 2, 2, 1, '#5a8aa8');
        if (k % 2) for (let i = 0; i < 3; i++) P(ctx, ax + 13 + i, sy + 4 + i * 2, 1, 1, '#a8d8f0');
      } else {
        limb(ctx, ax + 2, sy, ax + 7, sy + 7, 2, C.sweater.b);
        P(ctx, ax + 7, sy + 7, 2, 2, C.skin.b);
      }
      return;
    }
    if (pose === 'sleep') {
      // testa sul cuscino, sdraiata (ancora = punto sul cuscino)
      const hx = ax - 2, hy = ay - 5;
      P(ctx, hx - 5, hy - 3, 9, 7, C.hair.b);
      P(ctx, hx - 1, hy - 2, 6, 5, C.skin.b);
      P(ctx, hx + 1, hy, 3, 1, '#3a2a2a');
      P(ctx, hx + 2, hy + 1, 2, 1, 'rgba(230,120,110,0.55)');
      return;
    }
    if (pose === 'bathe') {
      // testa e spalle fuori dall'acqua
      const y = ay - 4 - (f % 8 >= 4 ? 1 : 0);
      P(ctx, ax - 4, y - 2, 9, 4, C.skin.b);
      P(ctx, ax - 4, y - 2, 9, 1, C.skin.l);
      this._head(ctx, ax, y - 9, { closed: true });
      // asciugamano sui capelli
      P(ctx, ax - 4, y - 16, 9, 4, '#f2ede2'); P(ctx, ax - 3, y - 17, 6, 1, '#f2ede2');
      return;
    }
  }
}

// ---------------- gatto ----------------
const CAT_COLORS = {
  ginger: { b: '#e0a050', d: '#b86a30', l: '#f6d6a0', eye: '#4a7a2a' },
  grey: { b: '#8a8e9a', d: '#62666f', l: '#d0d2d8', eye: '#c8a02a' },
  black: { b: '#3a3438', d: '#262226', l: '#5a5458', eye: '#d8c02a' },
  calico: { b: '#f2e6d6', d: '#c86a30', l: '#ffffff', eye: '#4a7a2a', patch: '#3a3438' },
  white: { b: '#f2f0ec', d: '#c8c4c0', l: '#ffffff', eye: '#5a8ad8' },
};
export const CAT_NAMES = { ginger: 'Rosso', grey: 'Grigio', black: 'Nero', calico: 'Tricolore', white: 'Bianco' };

export class CatSprites {
  constructor(color = 'ginger') { this.setColor(color); }
  setColor(c) { this.col = CAT_COLORS[c] || CAT_COLORS.ginger; this.cache = new Map(); }
  get(pose, f = 0) {
    const key = pose + ':' + f;
    let c = this.cache.get(key);
    if (!c) {
      [c] = makeCanvas(24, 16);
      this._draw(c.getContext('2d'), pose, f);
      outline(c, [40, 28, 26]);
      this.cache.set(key, c);
    }
    return c;
  }
  _draw(ctx, pose, f) {
    const C = this.col;
    // ancora: (12, 15) = zampe a terra, orientato a destra
    const by = 15;
    const tail = (y0, k) => {
      for (let i = 0; i < 7; i++) {
        const tx = 4 - i * 0.6 + Math.sin(k + i * 0.6) * (i * 0.35);
        const ty = y0 - i * 0.9;
        P(ctx, tx, ty, 2, 1, i > 4 ? C.d : C.b);
      }
    };
    const head = (hx, hy, o = {}) => {
      P(ctx, hx, hy, 6, 5, C.b);
      P(ctx, hx, hy - 1, 2, 1, C.b); P(ctx, hx + 4, hy - 1, 2, 1, C.b); // orecchie
      P(ctx, hx, hy - 2, 1, 1, C.b); P(ctx, hx + 5, hy - 2, 1, 1, C.b);
      P(ctx, hx + 1, hy - 1, 1, 1, '#e89a9a'); P(ctx, hx + 4, hy - 1, 1, 1, '#e89a9a');
      P(ctx, hx + 1, hy + 3, 5, 2, C.l);
      if (o.closed) { P(ctx, hx + 2, hy + 2, 1, 1, C.d); P(ctx, hx + 4, hy + 2, 1, 1, C.d); }
      else { P(ctx, hx + 2, hy + 1, 1, 2, C.eye); P(ctx, hx + 4, hy + 1, 1, 2, C.eye); }
      P(ctx, hx + 5, hy + 3, 1, 1, '#d87a7a');
      P(ctx, hx + 1, hy, 1, 1, C.d); P(ctx, hx + 3, hy, 1, 1, C.d);
      if (C.patch) P(ctx, hx, hy, 2, 3, C.patch);
    };
    if (pose === 'walk' || pose === 'stand') {
      const k = pose === 'walk' ? f % 4 : 0;
      const lg = [[0, 1, 1, 0], [1, 0, 0, 1], [0, 1, 1, 0], [1, 0, 0, 1]][k];
      tail(by - 7, f * 0.8);
      P(ctx, 5, by - 8, 11, 5, C.b);
      P(ctx, 6, by - 4, 9, 1, C.l);
      for (let i = 7; i < 15; i += 3) P(ctx, i, by - 8, 1, 3, C.d);
      if (C.patch) P(ctx, 8, by - 8, 4, 3, C.patch);
      const legs = [6, 8, 13, 15];
      legs.forEach((x, i) => P(ctx, x - (lg[i] && pose === 'walk' ? (i < 2 ? -1 : 1) : 0), by - 3, 1, 3, i % 2 ? C.d : C.b));
      head(14, by - 12);
      return;
    }
    if (pose === 'sit' || pose === 'watch') {
      const sw = Math.sin(f * 0.8) * 1.5;
      for (let i = 0; i < 7; i++) P(ctx, 3 + i + (i > 4 ? sw * 0.4 : 0), by - 1 - (i > 4 ? Math.round((i - 4) * 0.8 * sw) : 0), 1, 1, C.d);
      P(ctx, 7, by - 9, 7, 9, C.b);
      P(ctx, 8, by - 9, 2, 8, C.d);
      P(ctx, 11, by - 6, 3, 5, C.l);
      P(ctx, 12, by - 2, 2, 2, C.l); P(ctx, 9, by - 2, 2, 2, C.b);
      if (C.patch) P(ctx, 7, by - 8, 3, 4, C.patch);
      head(pose === 'watch' ? 9 : 10, by - 14, { closed: f % 16 === 15 });
      return;
    }
    if (pose === 'sleep') {
      const br = f % 8 >= 4 ? 1 : 0;
      P(ctx, 5, by - 6 - br, 13, 6 + br, C.b);
      P(ctx, 4, by - 5, 1, 4, C.b); P(ctx, 18, by - 5, 1, 4, C.b);
      for (let i = 7; i < 17; i += 3) P(ctx, i, by - 6 - br, 1, 2, C.d);
      if (C.patch) P(ctx, 9, by - 6 - br, 4, 3, C.patch);
      P(ctx, 4, by - 1, 15, 1, C.d); // coda avvolta
      P(ctx, 14, by - 9 - br, 5, 4, C.b);
      P(ctx, 14, by - 10 - br, 1, 1, C.b); P(ctx, 18, by - 10 - br, 1, 1, C.b);
      P(ctx, 15, by - 8 - br, 1, 1, C.d); P(ctx, 17, by - 8 - br, 1, 1, C.d);
      P(ctx, 15, by - 6 - br, 3, 1, C.l);
      return;
    }
    if (pose === 'groom') {
      tail(by - 3, 0);
      P(ctx, 6, by - 9, 7, 9, C.b);
      P(ctx, 7, by - 9, 2, 8, C.d);
      const up = f % 4 < 2;
      head(9, by - 14 + (up ? 0 : 1), { closed: true });
      P(ctx, 13, by - 7 - (up ? 3 : 1), 2, 4, C.l);
      P(ctx, 15, by - 10 + (up ? 0 : 2), 1, 1, '#e89a9a');
      return;
    }
    if (pose === 'stretch') {
      tail(by - 9, 0.5);
      P(ctx, 5, by - 9, 6, 4, C.b);
      P(ctx, 10, by - 7, 6, 4, C.b);
      P(ctx, 6, by - 5, 1, 5, C.b); P(ctx, 8, by - 5, 1, 5, C.d);
      P(ctx, 14, by - 3, 4, 1, C.b); P(ctx, 14, by - 2, 5, 2, C.b);
      head(16, by - 8, { closed: true });
      return;
    }
  }
}
