// Paesaggio infinito a più livelli di parallasse: montagne, foreste, laghi
// ghiacciati, villaggi, pali del telegrafo, binari e cumuli di neve.

import { makeCanvas, rgb, rgba, mix, mul, hash, noise1, fbm, clamp, smooth, mulberry } from '../core/util.js';

const BIOME_LEN = 5200;
const ORDER = ['forest', 'mountains', 'lake', 'village', 'forest', 'lake', 'mountains', 'village'];

export function biomeWeights(t, route) {
  const w = { forest: 0, mountains: 0, lake: 0, village: 0 };
  if (route && route !== 'auto') { w[route] = 1; return w; }
  const s = t / BIOME_LEN;
  const i = Math.floor(s);
  const f = s - i;
  const a = ORDER[((i % ORDER.length) + ORDER.length) % ORDER.length];
  const b = ORDER[(((i + 1) % ORDER.length) + ORDER.length) % ORDER.length];
  const k = smooth(clamp((f - 0.8) / 0.2, 0, 1));
  w[a] += 1 - k;
  w[b] += k;
  return w;
}

// colori diurni di base
const BASE = {
  snow: [236, 242, 250],
  snowSh: [176, 194, 222],
  snowDeep: [140, 160, 196],
  rock: [92, 104, 128],
  rockDark: [62, 70, 92],
  pine: [44, 78, 74],
  pineDark: [28, 52, 54],
  pineLight: [70, 108, 96],
  trunk: [74, 52, 44],
  ice: [170, 205, 230],
  iceDark: [120, 160, 198],
  wood: [118, 72, 52],
  roof: [92, 46, 42],
  window: [255, 198, 120],
};

function palFor(pal, depth, extraFog = 0) {
  // depth 0 (vicino) .. 1 (lontanissimo): foschia atmosferica + nebbia meteo
  const fog = clamp(depth * 0.55 + pal.fog * (0.35 + depth * 0.65) + extraFog, 0, 0.95);
  const fc = pal.fogCol;
  const out = {};
  for (const [k, c] of Object.entries(BASE)) {
    if (k === 'window') { out[k] = c; continue; }
    out[k] = mix(mul(c, pal.amb), fc, fog);
  }
  out.fog = fog;
  return out;
}

// --- sprite degli abeti ---
function drawPine(x, ox, oy, h, P, seed) {
  const r = mulberry(seed);
  const w = Math.max(3, Math.round(h * 0.52));
  const tiers = Math.max(2, Math.round(h / 7));
  const trunkH = Math.max(1, Math.round(h * 0.1));
  const cx = ox + Math.floor(w / 2);
  x.fillStyle = rgb(P.trunk);
  x.fillRect(cx - (h > 30 ? 1 : 0), oy + h - trunkH, h > 30 ? 3 : 1, trunkH);
  const bodyH = h - trunkH;
  for (let t = 0; t < tiers; t++) {
    const ty = oy + Math.round((t / tiers) * bodyH * 0.92);
    const th = Math.round(bodyH / tiers + bodyH * 0.12);
    const tw = Math.round(w * (0.35 + 0.65 * ((t + 1) / tiers)));
    for (let j = 0; j < th; j++) {
      const rw = Math.max(1, Math.round((tw * (j + 1)) / th / 2));
      const y = ty + j;
      if (y >= oy + h - trunkH + 1) break;
      // ombra a destra, luce a sinistra
      x.fillStyle = rgb(P.pine);
      x.fillRect(cx - rw, y, rw * 2 + 1, 1);
      x.fillStyle = rgb(P.pineDark);
      x.fillRect(cx + Math.ceil(rw * 0.35), y, Math.max(1, rw - Math.ceil(rw * 0.35)) + 1, 1);
      // neve sui rami
      if (j < th * 0.45 || (j === th - 1 && r() < 0.8)) {
        const sw = Math.max(1, Math.round(rw * (j < th * 0.45 ? 0.9 : 0.6)));
        x.fillStyle = rgb(j < 2 ? P.snow : P.snowSh);
        x.fillRect(cx - sw, y, sw + (j < 2 ? sw : 0) + (j < 2 ? 1 : 0), 1);
      }
    }
    // bordo nevoso in basso a sinistra
    x.fillStyle = rgb(P.snow);
    x.fillRect(cx - Math.round(tw / 2), ty + th - 1, Math.max(1, Math.round(tw * 0.4)), 1);
  }
  x.fillStyle = rgb(P.snow);
  x.fillRect(cx, oy, 1, 1);
}

function pineAtlas(P, sizes, variants = 3) {
  const items = [];
  let total = 0;
  for (const h of sizes) for (let v = 0; v < variants; v++) { const w = Math.max(3, Math.round(h * 0.52)) + 1; items.push({ h, v, w, x: total }); total += w + 1; }
  const maxH = Math.max(...sizes);
  const [c, x] = makeCanvas(total, maxH);
  for (const it of items) drawPine(x, it.x, maxH - it.h, it.h, P, it.h * 13 + it.v * 7 + 1);
  return { c, items, maxH };
}

function blitPine(ctx, atlas, idx, x, baseY) {
  const it = atlas.items[idx % atlas.items.length];
  ctx.drawImage(atlas.c, it.x, atlas.maxH - it.h, it.w, it.h, Math.round(x - it.w / 2), Math.round(baseY - it.h), it.w, it.h);
}

function cabin(ctx, x, base, s, P, lit, seed, t) {
  const r = mulberry(seed);
  const w = Math.round(14 * s), h = Math.round(9 * s);
  const X = Math.round(x), Y = Math.round(base - h);
  ctx.fillStyle = rgb(P.wood);
  ctx.fillRect(X, Y, w, h);
  ctx.fillStyle = rgb(mix(P.wood, [0, 0, 0], 0.25));
  for (let j = 2; j < h; j += 2) ctx.fillRect(X, Y + j, w, 1);
  // tetto innevato
  const rh = Math.round(6 * s);
  for (let j = 0; j < rh; j++) {
    const ww = Math.round(((j + 1) / rh) * (w / 2 + 2));
    ctx.fillStyle = rgb(j < rh - 1 ? P.snow : P.snowSh);
    ctx.fillRect(X + Math.round(w / 2) - ww, Y - rh + j, ww * 2, 1);
  }
  // camino con fumo
  ctx.fillStyle = rgb(P.rockDark);
  ctx.fillRect(X + w - Math.round(4 * s), Y - rh - 1, Math.max(1, Math.round(2 * s)), Math.round(4 * s));
  // finestre accese
  const wc = lit > 0.3 ? mix(P.wood, P.window, lit) : mix(P.wood, [40, 50, 70], 0.6);
  ctx.fillStyle = rgb(wc);
  const ws = Math.max(1, Math.round(2 * s));
  ctx.fillRect(X + Math.round(3 * s), Y + Math.round(3 * s), ws, ws);
  if (r() < 0.7) ctx.fillRect(X + w - Math.round(5 * s), Y + Math.round(3 * s), ws, ws);
  if (lit > 0.3) {
    ctx.fillStyle = rgba(P.window, 0.18 * lit);
    ctx.fillRect(X - 2, Y + h, w + 4, 2);
  }
  // neve alla base
  ctx.fillStyle = rgb(P.snow);
  ctx.fillRect(X - 1, base - 1, w + 2, 1);
  return { cx: X + w - Math.round(3 * s), cy: Y - rh - 1 };
}

class Layer {
  constructor(factor, depth, drawFn) {
    this.factor = factor;
    this.depth = depth;
    this.drawFn = drawFn;
    this.cache = null;
    this.ctx = null;
    this.off = null;
    this.ver = -1;
  }
}

export class Landscape {
  constructor() {
    this.ver = -1;
    this.atlases = {};
    this.smoke = [];
    this.layers = [
      new Layer(0.035, 1, (c, L, o) => this._mountains(c, L, o, 0)),
      new Layer(0.08, 0.72, (c, L, o) => this._mountains(c, L, o, 1)),
      new Layer(0.17, 0.5, (c, L, o) => this._forestLine(c, L, o)),
      new Layer(0.33, 0.3, (c, L, o) => this._midground(c, L, o)),
      new Layer(0.62, 0.12, (c, L, o) => this._nearTrees(c, L, o)),
    ];
  }

  setLayout(W, H, railY) {
    if (this.W === W && this.H === H && this.railY === railY) return;
    this.W = W; this.H = H; this.railY = railY;
    for (const l of this.layers) {
      [l.cache, l.ctx] = makeCanvas(W + 2, H);
      l.ver = -1;
    }
  }

  _rebuildPalettes(world) {
    const pal = world.pal;
    this.P = this.layers.map((l) => palFor(pal, l.depth));
    this.Pg = palFor(pal, 0);
    this.Pf = palFor(pal, 0, -0.1);
    this.atlases.forest = pineAtlas(this.P[2], [7, 9, 11, 13], 2);
    this.atlases.mid = pineAtlas(this.P[3], [12, 16, 20, 26], 2);
    this.atlases.near = pineAtlas(this.P[4], [38, 50, 64, 80], 2);
    this.ver = world.palVersion;
  }

  _mountains(ctx, L, off, which) {
    const P = this.P[which];
    const base = this.railY - (which === 0 ? 58 : 46);
    const amp = which === 0 ? 125 : 70;
    const W = this.W;
    const hs = [];
    for (let x = -3; x <= W + 4; x++) {
      const u = off + x;
      const bw = biomeWeights(u / L.factor, this.route);
      const mt = 0.45 + 0.55 * bw.mountains + 0.15 * bw.lake;
      const sc = which === 0 ? 0.0055 : 0.011;
      let hgt = fbm(u * sc, which * 41 + 3, 5);
      hgt = Math.pow(hgt, 1.6) * 1.9;
      hgt += Math.abs(noise1(u * sc * 3.1, which * 7 + 11) - 0.5) * 0.25;
      hs.push(hgt * amp * mt + (which === 0 ? 18 : 8));
    }
    const snowC = rgb(P.snow), snowS = rgb(P.snowSh), snowD = rgb(P.snowDeep);
    const rockL = rgb(mix(P.rock, P.snowSh, 0.45)), rockM = rgb(mix(P.rock, P.snowDeep, 0.3)), rockD = rgb(P.rockDark);
    const pineC = rgb(mix(P.pineDark, P.snowDeep, which === 0 ? 0.55 : 0.35));
    const pineT = rgb(mix(P.pineDark, P.snowSh, which === 0 ? 0.6 : 0.45));
    const hiC = rgb(mix(P.snow, [255, 255, 255], 0.5));
    // picchi: massimi locali, per disegnare versanti in luce e in ombra
    const N = hs.length;
    const isPeak = (i) => { for (let k = -5; k <= 5; k++) if (k && i + k >= 0 && i + k < N && hs[i + k] > hs[i]) return false; return true; };
    const leftPeak = new Array(N), rightPeak = new Array(N);
    let lp = 0;
    for (let i = 0; i < N; i++) { if (isPeak(i)) lp = i; leftPeak[i] = lp; }
    let rp = N - 1;
    for (let i = N - 1; i >= 0; i--) { if (isPeak(i)) rp = i; rightPeak[i] = rp; }
    for (let x = 0; x <= W + 1; x++) {
      const i = x + 3;
      const hgt = hs[i];
      const top = Math.round(base - hgt);
      const u = off + x;
      const asc = hs[Math.min(N - 1, i + 1)] >= hs[Math.max(0, i - 1)];
      // cuneo: luce sul versante che sale, ombra su quello che scende
      const wedge = Math.round(asc ? (rightPeak[i] - i) * 0.9 + 2 : (i - leftPeak[i]) * 0.9 + 2);
      const snowLine = Math.round(base - (which === 0 ? 46 : 26) - (noise1(u * 0.035, 5 + which) - 0.5) * 18);
      const treeTop = Math.round(base - (which === 0 ? 10 : 16) - noise1(u * 0.08, 9 + which) * 6 - (hash(u >> 1, 31 + which) < 0.5 ? 2 : 0));
      const wEnd = Math.min(treeTop, top + wedge);
      const seg = (y0, y1, face) => {
        if (y1 <= y0) return;
        const a = Math.max(y0, top), sl = Math.max(a, Math.min(y1, snowLine));
        if (sl > a) { ctx.fillStyle = face > 0 ? snowC : face < 0 ? snowD : snowS; ctx.fillRect(x, a, 1, sl - a); }
        if (y1 > sl) { ctx.fillStyle = face > 0 ? rockL : face < 0 ? rockD : rockM; ctx.fillRect(x, sl, 1, y1 - sl); }
      };
      seg(top, wEnd, asc ? 1 : -1);
      seg(wEnd, treeTop, 0);
      // canaloni innevati sotto la linea della neve
      const gully = noise1(u * 0.11, 17 + which);
      if (gully > 0.64 && treeTop > snowLine) { ctx.fillStyle = asc ? snowS : snowD; ctx.fillRect(x, Math.max(top, snowLine), 1, Math.round((treeTop - Math.max(top, snowLine)) * (gully - 0.5) * 1.4)); }
      // bosco lontano alla base
      ctx.fillStyle = pineC;
      ctx.fillRect(x, Math.max(top, treeTop), 1, base - Math.max(top, treeTop));
      if (treeTop > top) { ctx.fillStyle = pineT; ctx.fillRect(x, treeTop, 1, 1); }
      if (asc) { ctx.fillStyle = hiC; ctx.fillRect(x, top, 1, 1); }
    }
    // pendio innevato fino ai binari
    ctx.fillStyle = rgb(P.snowSh);
    ctx.fillRect(0, base, W + 2, this.railY - base);
  }

  _forestLine(ctx, L, off) {
    const P = this.P[2];
    const base = this.railY - 44;
    const A = this.atlases.forest;
    ctx.fillStyle = rgb(P.snow);
    ctx.fillRect(0, base, this.W + 2, this.H - base);
    const step = 4;
    const start = Math.floor((off - 10) / step);
    for (let i = start; i < start + (this.W + 20) / step; i++) {
      const u = i * step;
      const bw = biomeWeights((u / L.factor), this.route);
      const dens = 0.25 + bw.forest * 0.7 + bw.village * 0.25 + bw.mountains * 0.35;
      if (hash(i, 21) > dens) continue;
      const x = u - off + hash(i, 5) * 3;
      blitPine(ctx, A, Math.floor(hash(i, 8) * A.items.length), x, base + 1 + hash(i, 6) * 3);
    }
    ctx.fillStyle = rgb(P.snowSh);
    ctx.fillRect(0, base + 3, this.W + 2, 1);
  }

  _midground(ctx, L, off) {
    const P = this.P[3];
    const base = this.railY - 30;
    const W = this.W;
    const A = this.atlases.mid;
    const night = this.night;
    // terreno
    ctx.fillStyle = rgb(P.snow);
    ctx.fillRect(0, base - 2, W + 2, this.H - base + 2);
    // lago ghiacciato
    for (let x = 0; x < W + 2; x++) {
      const u = off + x;
      const bw = biomeWeights(u / L.factor, this.route);
      if (bw.lake > 0.35) {
        const k = clamp((bw.lake - 0.35) / 0.4, 0, 1);
        const lh = Math.round(k * 10);
        if (lh > 0) {
          ctx.fillStyle = rgb(P.ice);
          ctx.fillRect(x, base - lh + 2, 1, lh);
          if (hash(Math.floor(u / 7), 4) < 0.25) { ctx.fillStyle = rgb(mix(P.ice, [255, 255, 255], 0.5)); ctx.fillRect(x, base - lh + 3 + ((hash(u, 2) * lh) | 0), 1, 1); }
          ctx.fillStyle = rgb(P.iceDark);
          ctx.fillRect(x, base + 1, 1, 1);
        }
      }
    }
    // alberi, case e lampioni
    const step = 7;
    const start = Math.floor((off - 30) / step);
    for (let i = start; i < start + (W + 60) / step; i++) {
      const u = i * step;
      const bw = biomeWeights(u / L.factor, this.route);
      const x = u - off;
      if (bw.lake > 0.6) continue;
      if (bw.village > 0.4 && i % 9 === 0 && hash(i, 31) < 0.85) {
        const lit = night > 0.25 ? night : hash(i, 2) < 0.3 ? 0.4 : 0;
        const ch = cabin(ctx, x, base + 1, 1 + hash(i, 3) * 0.4, P, lit, i, 0);
        this.chimneys.push({ x: ch.cx, y: ch.cy, f: L.factor });
        continue;
      }
      const dens = 0.12 + bw.forest * 0.45 + bw.mountains * 0.2 + bw.village * 0.12;
      if (hash(i, 13) < dens) blitPine(ctx, A, Math.floor(hash(i, 14) * A.items.length), x + hash(i, 15) * 4, base + 2);
    }
  }

  _nearTrees(ctx, L, off) {
    const P = this.P[4];
    const W = this.W;
    const base = this.railY - 12;
    const A = this.atlases.near;
    const step = 22;
    const start = Math.floor((off - 60) / step);
    for (let i = start; i < start + (W + 120) / step; i++) {
      const u = i * step;
      const bw = biomeWeights(u / L.factor, this.route);
      const dens = 0.04 + bw.forest * 0.5 + bw.mountains * 0.15 + bw.village * 0.1;
      if (hash(i, 41) > dens) continue;
      blitPine(ctx, A, Math.floor(hash(i, 42) * A.items.length), u - off + hash(i, 43) * 10, base + hash(i, 44) * 3);
    }
  }

  // livelli dietro al treno (cielo già disegnato)
  drawBack(ctx, world, camX, dt) {
    if (this.ver !== world.palVersion) this._rebuildPalettes(world);
    this.route = world.save.world.route;
    this.travelNow = world.travel;
    this.camT = 0;
    this.night = world.night;
    this.chimneys = this.chimneys || [];
    for (let li = 0; li < this.layers.length; li++) {
      const L = this.layers[li];
      const offF = (world.travel + camX) * L.factor;
      const off = Math.floor(offF);
      if (off !== L.off || L.ver !== this.ver) {
        L.ctx.clearRect(0, 0, L.cache.width, L.cache.height);
        if (li === 3) this.chimneys = [];
        L.drawFn(L.ctx, L, off);
        L.off = off;
        L.ver = this.ver;
        if (li === 3) this._chimOff = off;
      }
      ctx.drawImage(L.cache, -(offF - off) | 0, 0);
      // nebbia tra i livelli durante la tormenta
      if (li >= 1 && world.w.fog > 0.08) {
        ctx.fillStyle = rgba(world.pal.fogCol, world.w.fog * 0.16);
        ctx.fillRect(0, 0, this.W, this.H);
      }
      if (li === 3) this._smoke(ctx, world, offF, dt);
    }
  }

  _smoke(ctx, world, offF, dt) {
    // fumo dei comignoli del villaggio
    const shift = offF - (this._chimOff || 0);
    if (Math.random() < dt * 6) for (const c of this.chimneys) if (Math.random() < 0.3) this.smoke.push({ wx: c.x + (this._chimOff || 0), y: c.y, life: 1, r: 1 });
    ctx.fillStyle = rgba(mix(this.P[3].snow, [255, 255, 255], 0.2), 1);
    for (const s of this.smoke) {
      s.life -= dt * 0.35;
      s.y -= dt * 6;
      s.wx -= dt * (2 + world.w.wind * 18);
      s.r += dt * 1.5;
      ctx.globalAlpha = Math.max(0, s.life) * 0.35;
      const x = s.wx - offF;
      ctx.fillRect(Math.round(x - s.r / 2), Math.round(s.y), Math.ceil(s.r), Math.ceil(s.r));
    }
    ctx.globalAlpha = 1;
    this.smoke = this.smoke.filter((s) => s.life > 0);
    void shift;
  }

  // terreno, binari e pali: davanti ai livelli lontani, dietro al treno
  drawGround(ctx, world, camX, railY, H) {
    const P = this.Pg;
    const W = this.W;
    const off = (world.travel + camX);
    // pendio vicino
    ctx.fillStyle = rgb(P.snow);
    ctx.fillRect(0, railY - 16, W, H - railY + 16);
    ctx.fillStyle = rgb(mix(P.snow, P.snowSh, 0.5));
    for (let x = 0; x < W; x++) {
      const u = off + x;
      const h = Math.round(fbm(u * 0.02, 5, 3) * 6);
      ctx.fillRect(x, railY - 16 - h + 6, 1, 1);
    }
    // pali del telegrafo con fili
    const poleGap = 230;
    const firstPole = Math.floor((off - 40) / poleGap);
    const poles = [];
    for (let i = firstPole; i < firstPole + W / poleGap + 3; i++) poles.push(i * poleGap - off + 40);
    const topY = railY - 132;
    ctx.fillStyle = rgb(mix(P.trunk, [30, 30, 40], 0.3));
    for (const px of poles) {
      ctx.fillRect(Math.round(px), topY, 3, railY - 10 - topY);
      ctx.fillRect(Math.round(px) - 6, topY + 4, 15, 2);
      ctx.fillStyle = rgb(P.snow);
      ctx.fillRect(Math.round(px), topY - 1, 3, 1);
      ctx.fillRect(Math.round(px) - 6, topY + 3, 15, 1);
      ctx.fillStyle = rgb(mix(P.trunk, [30, 30, 40], 0.3));
    }
    ctx.fillStyle = rgba([30, 34, 48], 0.75);
    for (let k = 0; k < poles.length - 1; k++) {
      const a = poles[k], b = poles[k + 1];
      for (let wire = 0; wire < 2; wire++) {
        const y0 = topY + 4 + wire * 0;
        const xa = a - 5 + wire * 12, xb = b - 5 + wire * 12;
        for (let x = Math.max(0, Math.floor(xa)); x < Math.min(W, xb); x++) {
          const t = (x - xa) / (xb - xa);
          const sag = Math.sin(Math.PI * t) * 9;
          ctx.fillRect(x, Math.round(y0 + sag), 1, 1);
        }
      }
    }
    // massicciata e traversine
    ctx.fillStyle = rgb(mix(P.rockDark, P.snowSh, 0.3));
    ctx.fillRect(0, railY + 1, W, 7);
    ctx.fillStyle = rgb(mix(P.trunk, [0, 0, 0], 0.2));
    const tie = 9;
    const t0 = Math.floor(off / tie);
    for (let i = t0; i < t0 + W / tie + 2; i++) {
      const x = Math.round(i * tie - off);
      ctx.fillRect(x, railY + 2, 5, 3);
    }
    ctx.fillStyle = rgb(P.snow);
    for (let i = t0; i < t0 + W / tie + 2; i++) if (hash(i, 3) < 0.5) ctx.fillRect(Math.round(i * tie - off), railY + 2, 2, 1);
    // rotaia
    ctx.fillStyle = rgb(mul([150, 156, 170], world.pal.amb));
    ctx.fillRect(0, railY, W, 2);
    ctx.fillStyle = rgb(mul([210, 215, 225], world.pal.amb));
    ctx.fillRect(0, railY, W, 1);
    // bordo innevato davanti
    ctx.fillStyle = rgb(P.snowSh);
    ctx.fillRect(0, railY + 8, W, 1);
    ctx.fillStyle = rgb(P.snow);
    ctx.fillRect(0, railY + 9, W, H - railY);
  }

  // cumuli in primo piano che sfrecciano davanti alle ruote
  drawFront(ctx, world, camX, railY, H) {
    const P = this.Pf;
    const W = this.W;
    const f = 1.45;
    const off = (world.travel + camX) * f;
    const step = 6;
    const start = Math.floor(off / step) - 2;
    for (let i = start; i < start + W / step + 6; i++) {
      const x = i * step - off;
      const n = fbm(i * 0.09, 61, 3);
      const h = Math.max(0, (n - 0.42) * 46);
      if (h < 1) continue;
      ctx.fillStyle = rgb(P.snow);
      ctx.fillRect(Math.round(x), Math.round(H - h), step + 1, Math.ceil(h));
      ctx.fillStyle = rgb(mix(P.snow, [255, 255, 255], 0.5));
      ctx.fillRect(Math.round(x), Math.round(H - h), step + 1, 1);
      ctx.fillStyle = rgb(P.snowSh);
      ctx.fillRect(Math.round(x) + step - 1, Math.round(H - h) + 1, 2, Math.ceil(h));
      // cespugli secchi
      if (hash(i, 71) < 0.08) {
        ctx.fillStyle = rgb(mix(P.trunk, [0, 0, 0], 0.2));
        for (let k = 0; k < 5; k++) ctx.fillRect(Math.round(x + k * 2), Math.round(H - h - 3 - hash(i * 5 + k, 2) * 5), 1, 4);
      }
    }
  }
}
