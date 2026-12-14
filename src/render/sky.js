// Cielo: gradiente, sole, luna, stelle, stelle cadenti, nuvole e aurore boreali.

import { makeCanvas, rgb, rgba, mix, hash, noise1, clamp, mulberry } from '../core/util.js';

export class Sky {
  constructor() {
    this.grad = null;
    this.gradVer = -1;
    this.H = 0;
    const r = mulberry(7);
    this.stars = [];
    for (let i = 0; i < 420; i++) this.stars.push({ x: r() * 2000, y: r(), b: r(), tw: r() * 6.28, s: r() < 0.06 ? 2 : 1, c: r() });
    this.shooting = null;
    this.auroraStrip = this._auroraStrip();
    this.clouds = [];
    for (let i = 0; i < 14; i++) this.clouds.push({ x: r() * 1600, y: r() * 0.45, w: 40 + r() * 90, seed: i, sp: 0.4 + r() * 0.6 });
    this.cloudCache = new Map();
    this.moon = this._moonSprite();
  }

  _auroraStrip() {
    const [c, x] = makeCanvas(1, 90);
    const g = x.createLinearGradient(0, 0, 0, 90);
    g.addColorStop(0, 'rgba(170,90,255,0)');
    g.addColorStop(0.25, 'rgba(150,110,255,0.35)');
    g.addColorStop(0.55, 'rgba(90,255,180,0.75)');
    g.addColorStop(0.8, 'rgba(70,240,160,0.35)');
    g.addColorStop(1, 'rgba(60,220,150,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 1, 90);
    return c;
  }

  _moonSprite() {
    const S = 15;
    const [c, x] = makeCanvas(S, S);
    const r = S / 2 - 0.5;
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const dx = i - r, dy = j - r, d = Math.hypot(dx, dy);
      if (d <= r) {
        let v = 236 - (dx + dy) * 2;
        if (Math.hypot(i - 5, j - 5) < 2.2 || Math.hypot(i - 9, j - 9) < 1.6 || Math.hypot(i - 10, j - 4) < 1.2) v -= 22;
        x.fillStyle = rgb([v, v + 2, v - 6 + 10]);
        x.fillRect(i, j, 1, 1);
      }
    }
    return c;
  }

  _cloud(seed, w, col) {
    const key = `${seed}|${w | 0}|${col.join(',')}`;
    let c = this.cloudCache.get(key);
    if (c) return c;
    if (this.cloudCache.size > 120) this.cloudCache.clear();
    const h = Math.ceil(w * 0.32);
    const [cv, x] = makeCanvas(w, h);
    const r = mulberry(seed * 31 + 5);
    const blobs = [];
    for (let i = 0; i < 6; i++) blobs.push({ cx: w * (0.15 + r() * 0.7), cy: h * (0.55 + r() * 0.2), rr: h * (0.3 + r() * 0.35) });
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      let inside = false, top = 0;
      for (const b of blobs) {
        const dx = (i - b.cx) / 1.6, dy = j - b.cy;
        if (dx * dx + dy * dy < b.rr * b.rr) { inside = true; top = Math.max(top, 1 - (j - (b.cy - b.rr)) / (b.rr * 2)); }
      }
      if (j > h * 0.82) inside = false;
      if (inside) {
        x.fillStyle = rgb(mix(col, [255, 255, 255], top > 0.6 ? 0.18 : top > 0.35 ? 0.08 : 0));
        x.fillRect(i, j, 1, 1);
      }
    }
    this.cloudCache.set(key, cv);
    return cv;
  }

  draw(ctx, W, H, world, camX, dt) {
    const pal = world.pal;
    if (this.gradVer !== world.palVersion || this.H !== H) {
      const [c, x] = makeCanvas(1, H);
      const g = x.createLinearGradient(0, 0, 0, H * 0.78);
      g.addColorStop(0, rgb(pal.top));
      g.addColorStop(1, rgb(pal.bot));
      x.fillStyle = g;
      x.fillRect(0, 0, 1, H);
      this.grad = c;
      this.gradVer = world.palVersion;
      this.H = H;
    }
    ctx.drawImage(this.grad, 0, 0, W, H);
    const night = world.night;
    const cloud = world.w.cloud;
    const t = world.time;
    const horizon = H * 0.62;

    // stelle
    const starA = night * (1 - cloud * 0.95);
    if (starA > 0.02) {
      const off = camX * 0.01 + world.travel * 0.002;
      for (const s of this.stars) {
        const x = ((s.x - off) % 2000 + 2000) % 2000;
        if (x > W) continue;
        const y = s.y * horizon * 0.95;
        const tw = 0.55 + 0.45 * Math.sin(t * (1.2 + s.b * 2) + s.tw);
        const a = starA * (0.35 + s.b * 0.65) * tw * (1 - y / horizon * 0.5);
        ctx.fillStyle = s.c < 0.15 ? `rgba(255,220,200,${a})` : s.c > 0.9 ? `rgba(200,220,255,${a})` : `rgba(255,255,255,${a})`;
        ctx.fillRect(x | 0, y | 0, s.s, s.s);
      }
      // stella cadente
      if (!this.shooting && Math.random() < dt * 0.025 * starA) {
        this.shooting = { x: Math.random() * W, y: Math.random() * horizon * 0.4, vx: -60 - Math.random() * 60, vy: 25 + Math.random() * 15, life: 1 };
      }
    }
    if (this.shooting) {
      const s = this.shooting;
      s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt * 1.4;
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = `rgba(255,255,240,${Math.max(0, s.life) * (1 - i / 8) * 0.9})`;
        ctx.fillRect((s.x - (s.vx * i) / 60) | 0, (s.y - (s.vy * i) / 60) | 0, 1, 1);
      }
      if (s.life <= 0) this.shooting = null;
    }

    // aurora
    const au = world.w.aurora * night * (1 - cloud * 0.8);
    if (au > 0.02) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const off = camX * 0.02 + world.travel * 0.004;
      for (let x = 0; x < W; x += 2) {
        const u = (x + off) * 0.012;
        const band = noise1(u * 0.6 + t * 0.03, 3);
        const wave = Math.sin(u * 2.3 + t * 0.25) * 0.5 + Math.sin(u * 5.1 - t * 0.4) * 0.25;
        const y = horizon * (0.12 + 0.18 * band) + wave * 10;
        const hgt = 50 + 40 * noise1(u * 1.7 - t * 0.05, 9);
        const a = au * clamp(band * 1.6 - 0.25, 0, 1) * (0.55 + 0.45 * Math.sin(u * 11 + t * 1.3));
        if (a <= 0.01) continue;
        ctx.globalAlpha = a * 0.55;
        ctx.drawImage(this.auroraStrip, x, y, 2, hgt);
      }
      ctx.restore();
    }

    // sole e luna
    const h = world.hour;
    const sunT = (h - 6) / 12; // 0 alba, 1 tramonto
    if (sunT > -0.05 && sunT < 1.05) {
      const sx = W * (0.15 + 0.7 * sunT) - camX * 0.005;
      const sy = horizon * (0.95 - Math.sin(Math.PI * clamp(sunT, 0, 1)) * 0.75);
      const a = (1 - cloud * 0.85);
      const warm = 1 - Math.sin(Math.PI * clamp(sunT, 0, 1));
      const col = mix([255, 250, 230], [255, 170, 110], warm);
      const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, 40);
      g.addColorStop(0, rgba(col, 0.5 * a));
      g.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = g;
      ctx.fillRect(sx - 40, sy - 40, 80, 80);
      ctx.fillStyle = rgba(mix(col, [255, 255, 255], 0.5), a);
      ctx.beginPath();
      ctx.arc(sx | 0, sy | 0, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    const moonT = ((h + 24 - 18.5) % 24) / 12;
    if (moonT >= 0 && moonT <= 1) {
      const mx = W * (0.85 - 0.7 * moonT) - camX * 0.005;
      const my = horizon * (0.9 - Math.sin(Math.PI * moonT) * 0.7);
      const a = night * (1 - cloud * 0.8);
      if (a > 0.02) {
        const g = ctx.createRadialGradient(mx, my, 0, mx, my, 34);
        g.addColorStop(0, `rgba(210,225,255,${0.28 * a})`);
        g.addColorStop(1, 'rgba(210,225,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(mx - 34, my - 34, 68, 68);
        ctx.globalAlpha = a;
        ctx.drawImage(this.moon, (mx - 7) | 0, (my - 7) | 0);
        ctx.globalAlpha = 1;
      }
    }

    // nuvole
    const nC = Math.round(3 + cloud * 11);
    const ccol = mix(mix(pal.bot, pal.top, 0.3), [235, 238, 245], 0.35 * (1 - night) + 0.05);
    const ccolQ = ccol.map((v) => Math.round(v / 6) * 6);
    for (let i = 0; i < nC && i < this.clouds.length; i++) {
      const c = this.clouds[i];
      const span = W + 260;
      const x = (((c.x - world.travel * 0.02 * c.sp - camX * 0.02 - t * 1.5 * c.sp) % span) + span) % span - 130;
      const y = c.y * horizon * 0.9;
      ctx.globalAlpha = 0.5 + cloud * 0.4;
      ctx.drawImage(this._cloud(c.seed, c.w, ccolQ), x | 0, y | 0);
    }
    ctx.globalAlpha = 1;
  }
}
