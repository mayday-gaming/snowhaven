// Il gatto: vive per conto suo, sceglie i posti più caldi, guarda la neve,
// si lava, si stiracchia, segue il personaggio e fa le fusa se accarezzato.

import { audio } from '../core/audio.js';
import { FLOOR } from '../train/draw.js';

const SPOTS = [
  { car: 'salotto', x: 138, y: 0, pose: 'sleep', w: 4, warm: true },
  { car: 'salotto', x: 232, y: -13, pose: 'sleep', w: 3 },
  { car: 'salotto', x: 52, y: -36, pose: 'watch', w: 3 },
  { car: 'camera', x: 142, y: -18, pose: 'sleep', w: 3, night: true },
  { car: 'panoramico', x: 100, y: -24, pose: 'watch', w: 4 },
  { car: 'panoramico', x: 232, y: -24, pose: 'watch', w: 2 },
  { car: 'cucina', x: 296, y: 0, pose: 'sit', w: 1 },
  { car: 'biblioteca', x: 236, y: -20, pose: 'sleep', w: 2 },
  { car: 'biblioteca', x: 166, y: 0, pose: 'groom', w: 1 },
  { car: 'atelier', x: 150, y: 0, pose: 'groom', w: 2 },
  { car: 'serra', x: 148, y: 0, pose: 'sit', w: 2 },
  { car: 'locomotiva', x: 56, y: 0, pose: 'sleep', w: 2, warm: true },
];

export class Cat {
  constructor(game, sprites) {
    this.game = game;
    this.sprites = sprites;
    const s = SPOTS[0];
    const car = game.train.car(s.car);
    this.x = car.x + s.x;
    this.elev = 0; // altezza sopra il pavimento
    this.face = -1;
    this.state = 'rest';
    this.pose = 'sleep';
    this.timer = 20 + Math.random() * 30;
    this.spot = s;
    this.target = null;
    this.hop = null;
    this.f = 0;
    this.petT = 0;
    this.hearts = [];
    this.meowCd = 5;
  }

  get car() { return this.game.train.carAt(this.x); }

  _chooseSpot() {
    const night = this.game.world.isNight;
    const p = this.game.player;
    // a volte va dal personaggio
    if (Math.random() < 0.25) {
      const off = (Math.random() < 0.5 ? -1 : 1) * (16 + Math.random() * 14);
      return { x: p.x + off, y: 0, pose: Math.random() < 0.5 ? 'sit' : 'groom', follow: true };
    }
    if (this.game.catFed && Math.random() < 0.6) {
      const c = this.game.train.car('cucina');
      return { x: c.x + 302, y: 0, pose: 'eat', eat: true };
    }
    let tot = 0;
    const ws = SPOTS.map((s) => { let w = s.w; if (night && s.pose === 'sleep') w *= 2; if (s.night && !night) w *= 0.3; if (s === this.spot) w *= 0.2; tot += w; return w; });
    let r = Math.random() * tot;
    for (let i = 0; i < SPOTS.length; i++) { r -= ws[i]; if (r <= 0) { const s = SPOTS[i]; return { x: this.game.train.car(s.car).x + s.x, y: s.y, pose: s.pose, spot: s }; } }
    return { x: this.x, y: 0, pose: 'sit' };
  }

  pet() {
    this.state = 'petted';
    this.petT = 4;
    this.pose = 'sit';
    audio.purr(true);
    this.game.save.cat.affection = (this.game.save.cat.affection || 0) + 1;
    this.game.save.stats.pets++;
    for (let i = 0; i < 4; i++) this.hearts.push({ x: this.x + (Math.random() - 0.5) * 8, y: -14 - Math.random() * 4, t: -i * 0.4 });
  }

  callOver() {
    const p = this.game.player;
    this.target = { x: p.x + (p.face > 0 ? 14 : -14), y: 0, pose: 'sit', follow: true };
    if (this.elev > 0) this.hop = { from: this.elev, to: 0, t: 0 };
    this.state = 'walk';
    audio.play('mrrp', { gain: 0.7 });
  }

  update(dt) {
    this.f += dt;
    this.meowCd -= dt;
    for (const h of this.hearts) h.t += dt;
    this.hearts = this.hearts.filter((h) => h.t < 1.6);
    if (this.hop) {
      this.hop.t += dt / 0.45;
      const k = Math.min(1, this.hop.t);
      this.elev = this.hop.from + (this.hop.to - this.hop.from) * k + Math.sin(Math.PI * k) * 10;
      this.pose = 'stretch';
      if (k >= 1) { this.elev = this.hop.to; this.hop = null; }
      return;
    }
    if (this.state === 'petted') {
      this.petT -= dt;
      if (this.petT <= 0) { audio.purr(false); this.state = 'rest'; this.timer = 15 + Math.random() * 20; }
      return;
    }
    if (this.state === 'rest') {
      this.timer -= dt;
      // piccole variazioni mentre riposa
      if (this.pose === 'sit' && Math.random() < dt * 0.05) this.pose = 'groom';
      else if (this.pose === 'groom' && Math.random() < dt * 0.15) this.pose = 'sit';
      if (this.timer <= 0) {
        this.target = this._chooseSpot();
        if (this.target.spot) this.spot = this.target.spot;
        this.state = 'walk';
        if (this.elev > 0) this.hop = { from: this.elev, to: 0, t: 0 };
        else this.pose = 'stretch', this.stretchT = 1.2;
      }
      return;
    }
    if (this.state === 'walk') {
      if (this.stretchT > 0) { this.stretchT -= dt; return; }
      const tr = this.game.train;
      const tx = Math.max(tr.minX + 6, Math.min(tr.maxX - 6, this.target.x));
      const d = tx - this.x;
      this.face = d > 0 ? 1 : -1;
      const sp = Math.abs(d) > 200 ? 48 : 24;
      if (Math.abs(d) < 1) {
        this.x = tx;
        this.state = 'rest';
        this.pose = this.target.pose === 'eat' ? 'groom' : this.target.pose;
        this.timer = this.target.follow ? 12 + Math.random() * 10 : 35 + Math.random() * 70;
        if (this.target.eat) { this.timer = 8; this.game.catFed = false; this.game.save.cat.fedAt = 0; }
        if (this.target.y < 0) this.hop = { from: 0, to: -this.target.y, t: 0 };
        if (this.pose === 'watch') this.face = 1;
        if (this.meowCd < 0 && Math.random() < 0.3) { audio.play('mrrp', { gain: 0.5, rate: 0.9 + Math.random() * 0.2 }); this.meowCd = 30; }
        return;
      }
      this.x += Math.sign(d) * Math.min(Math.abs(d), sp * dt);
      this.pose = 'walk';
    }
  }

  draw(ctx, camX, iy, t) {
    let pose = this.pose;
    let f = Math.floor(t * (pose === 'walk' ? 8 : pose === 'groom' ? 3 : 2));
    if (pose === 'watch') f = Math.floor(t * 1.2);
    const img = this.sprites.get(pose === 'eat' ? 'groom' : pose, f % 16);
    const x = Math.round(this.x - camX - 12);
    const y = Math.round(iy + FLOOR + 1 - 15 - this.elev);
    if (this.elev < 2) { ctx.fillStyle = 'rgba(30,20,20,0.16)'; ctx.fillRect(x + 5, iy + FLOOR, 12, 1); }
    if (this.face < 0) {
      ctx.save(); ctx.translate(x + 24, y); ctx.scale(-1, 1); ctx.drawImage(img, 0, 0); ctx.restore();
    } else ctx.drawImage(img, x, y);
    // cuoricini
    for (const h of this.hearts) {
      if (h.t < 0) continue;
      const hx = Math.round(h.x - camX + Math.sin(h.t * 4) * 2), hy = Math.round(iy + FLOOR + h.y - this.elev - h.t * 14);
      ctx.fillStyle = `rgba(255,120,140,${1 - h.t / 1.6})`;
      ctx.fillRect(hx, hy, 2, 1); ctx.fillRect(hx + 3, hy, 2, 1); ctx.fillRect(hx - 1, hy + 1, 7, 1); ctx.fillRect(hx, hy + 2, 5, 1); ctx.fillRect(hx + 1, hy + 3, 3, 1); ctx.fillRect(hx + 2, hy + 4, 1, 1);
    }
  }

  rect(camX, iy) { return { x: this.x - camX - 10, y: iy + FLOOR - 16 - this.elev, w: 20, h: 18 }; }
}
