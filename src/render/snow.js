// Particelle di neve e pioggia ghiacciata su più profondità.

export class Precip {
  constructor() {
    this.far = [];
    this.near = [];
    this.rain = [];
  }

  _spawn(arr, n, W, H, depth) {
    while (arr.length < n) arr.push(this._flake(W, H, depth, true));
    if (arr.length > n) arr.length = n;
  }

  _flake(W, H, depth, anywhere) {
    const size = depth === 0 ? (Math.random() < 0.15 ? 2 : 1) : Math.random() < 0.25 ? 3 : 2;
    return {
      x: anywhere ? Math.random() * (W + 40) - 20 : W + Math.random() * 30,
      y: anywhere ? Math.random() * H : Math.random() * H,
      vy: (depth === 0 ? 8 : 18) + Math.random() * 10,
      sway: Math.random() * 6.28,
      s: size,
      a: depth === 0 ? 0.5 + Math.random() * 0.4 : 0.8 + Math.random() * 0.2,
      d: depth === 0 ? 0.35 + Math.random() * 0.35 : 1 + Math.random() * 0.5,
    };
  }

  update(dt, W, H, world) {
    const w = world.w;
    const amount = Math.max(w.snow, 0.04);
    const q = world.quality === 'low' ? 0.5 : 1;
    this._spawn(this.far, Math.round((40 + amount * 340) * q * w.flake), W, H, 0);
    this._spawn(this.near, Math.round((6 + amount * 70) * q * w.flake), W, H, 1);
    const rainN = Math.round(w.ice * 120 * q);
    while (this.rain.length < rainN) this.rain.push({ x: Math.random() * (W + 80), y: Math.random() * H, l: 3 + Math.random() * 4 });
    if (this.rain.length > rainN) this.rain.length = rainN;

    const drift = -(12 + world.speed * 55 + w.wind * 110);
    const t = world.time;
    for (const arr of [this.far, this.near]) {
      for (const f of arr) {
        f.x += (drift * f.d + Math.sin(t * 1.5 + f.sway) * 6 * (1 - w.wind)) * dt;
        f.y += (f.vy * (1 + w.wind * 0.6) + Math.sin(t * 2 + f.sway) * 2) * dt;
        if (f.x < -10 || f.y > H + 4) {
          const n = this._flake(W, H, arr === this.far ? 0 : 1, false);
          if (Math.random() < 0.55) { n.x = Math.random() * (W + 40); n.y = -4; }
          Object.assign(f, n);
        }
      }
    }
    for (const r of this.rain) {
      r.x += (drift * 1.2 - 40) * dt;
      r.y += 190 * dt;
      if (r.y > H || r.x < -10) { r.y = -8; r.x = Math.random() * (W + 120); }
    }
    this.drift = drift;
  }

  drawFar(ctx, world) {
    const c = world.night > 0.5 ? '220,228,245' : '255,255,255';
    for (const f of this.far) {
      ctx.fillStyle = `rgba(${c},${f.a})`;
      ctx.fillRect(f.x | 0, f.y | 0, f.s, f.s);
    }
    if (this.rain.length) {
      ctx.fillStyle = 'rgba(200,220,240,0.55)';
      const k = (this.drift * 1.2 - 40) / 190;
      for (const r of this.rain) {
        for (let i = 0; i < r.l; i++) ctx.fillRect((r.x + k * i) | 0, (r.y + i) | 0, 1, 1);
      }
    }
  }

  // primo piano: fuori dagli interni (clip già impostato dal chiamante)
  drawNear(ctx, world) {
    const streak = world.w.wind > 0.5;
    const c = world.night > 0.5 ? '228,234,248' : '255,255,255';
    for (const f of this.near) {
      ctx.fillStyle = `rgba(${c},${f.a})`;
      if (streak) ctx.fillRect(f.x | 0, f.y | 0, f.s + 3, f.s - 1 || 1);
      else ctx.fillRect(f.x | 0, f.y | 0, f.s, f.s);
    }
  }
}
