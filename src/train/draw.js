// Primitive di disegno pixel art condivise da arredi e vagoni.

import { hex, shade, rgb, mix } from '../core/util.js';

export const FLOOR = 96; // linea d'appoggio dei mobili (coordinate locali del vagone)
export const IH = 100; // altezza interna

const cache = new Map();
// "Rampa" di colore: base, chiara, scura, molto scura
export function ramp(c) {
  const key = typeof c === 'string' ? c : c.join(',');
  let r = cache.get(key);
  if (r) return r;
  const b = typeof c === 'string' ? hex(c) : c;
  r = { b: rgb(b), l: rgb(shade(b, 0.22)), ll: rgb(shade(b, 0.45)), d: rgb(shade(b, -0.22)), dd: rgb(shade(b, -0.45)), raw: b };
  cache.set(key, r);
  return r;
}

export function R(ctx, x, y, w, h, c) {
  ctx.fillStyle = c;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

// rettangolo con bordo scuro e luce in alto a sinistra
export function box(ctx, x, y, w, h, rp, o = {}) {
  R(ctx, x, y, w, h, rp.dd);
  R(ctx, x + 1, y + 1, w - 2, h - 2, rp.b);
  if (!o.noHi) { R(ctx, x + 1, y + 1, w - 2, 1, rp.l); R(ctx, x + 1, y + 1, 1, h - 2, rp.l); }
  if (!o.noSh) R(ctx, x + 1, y + h - 2, w - 2, 1, rp.d);
}

export function planks(ctx, x, y, w, h, rp, dir = 'h', gap = 4) {
  R(ctx, x, y, w, h, rp.b);
  ctx.fillStyle = rp.d;
  if (dir === 'h') for (let j = y + gap - 1; j < y + h; j += gap) ctx.fillRect(x, j, w, 1);
  else for (let i = x + gap - 1; i < x + w; i += gap) ctx.fillRect(i, y, 1, h);
  ctx.fillStyle = rp.l;
  if (dir === 'h') for (let j = y; j < y + h; j += gap) ctx.fillRect(x, j, w, 1);
}

export function circle(ctx, cx, cy, r, c) {
  ctx.fillStyle = c;
  for (let j = -r; j <= r; j++) {
    const w = Math.round(Math.sqrt(r * r - j * j));
    ctx.fillRect(Math.round(cx - w), Math.round(cy + j), w * 2 + 1, 1);
  }
}

export function line(ctx, x0, y0, x1, y1, c) {
  ctx.fillStyle = c;
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let e = dx + dy;
  for (let i = 0; i < 400; i++) {
    ctx.fillRect(x0, y0, 1, 1);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * e;
    if (e2 >= dy) { e += dy; x0 += sx; }
    if (e2 <= dx) { e += dx; y0 += sy; }
  }
}

// fila di libri su un ripiano
export function books(ctx, x, y, w, seed, h = 10) {
  const cols = ['#8e3b46', '#3b6e8e', '#c9a24a', '#4f7a4a', '#6b4a8e', '#b0603a', '#2f4f6f', '#d8cdb5', '#7a2f2f', '#3f5f4f'];
  let cx = x;
  let s = seed;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  while (cx < x + w - 2) {
    const bw = 2 + Math.floor(rnd() * 3);
    if (cx + bw > x + w) break;
    const bh = h - Math.floor(rnd() * 4);
    const col = ramp(cols[Math.floor(rnd() * cols.length)]);
    if (rnd() < 0.08 && cx + 6 < x + w) {
      // libro inclinato
      for (let k = 0; k < bh - 1; k++) R(ctx, cx + Math.floor(k / 3), y - k - 1, 3, 1, col.b);
      cx += 5;
      continue;
    }
    R(ctx, cx, y - bh, bw, bh, col.b);
    R(ctx, cx, y - bh, 1, bh, col.l);
    R(ctx, cx + bw - 1, y - bh, 1, bh, col.d);
    if (bh > 6) R(ctx, cx, y - bh + 2, bw, 1, col.ll);
    cx += bw;
  }
}

export function jar(ctx, x, y, w, h, c) {
  const g = ramp('#cfe0e6');
  R(ctx, x, y - h, w, h, g.d);
  R(ctx, x + 1, y - h + 2, w - 2, h - 3, c);
  R(ctx, x + 1, y - h + 2, 1, h - 3, 'rgba(255,255,255,0.35)');
  R(ctx, x, y - h - 1, w, 2, '#8a6a4a');
}

export function mixRgb(a, b, t) { return rgb(mix(hex(a), hex(b), t)); }
