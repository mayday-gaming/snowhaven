// Il personaggio: cammina fluido verso un punto, poi svolge un'attività.

import { audio } from '../core/audio.js';
import { FLOOR } from '../train/draw.js';

export class Player {
  constructor(game, sprites) {
    this.game = game;
    this.sprites = sprites;
    this.x = game.save.player.x || game.train.car('salotto').x + 260;
    this.target = null;
    this.face = 1;
    this.walkT = 0;
    this.speed = 0;
    this.activity = null;
    this.onArrive = null;
    this.idleT = 0;
    this.blinkT = 3;
    this.stepPhase = 0;
    this.hidden = false;
  }

  get car() { return this.game.train.carAt(this.x); }

  walkTo(x, onArrive = null, free = false) {
    const tr = this.game.train;
    if (!free) x = Math.max(tr.minX, Math.min(tr.maxX, x));
    this.stopActivity();
    this.target = x;
    this.onArrive = onArrive;
    if (Math.abs(x - this.x) < 1.5) this._arrive();
  }

  _arrive() {
    this.target = null;
    this.speed = 0;
    const cb = this.onArrive;
    this.onArrive = null;
    if (cb) cb();
  }

  // attività: { pose, ax, ay (coordinate locali del vagone, ancora dello sprite), car, face, duration, onEnd, fps, loop }
  setActivity(a) {
    this.activity = { fps: 6, t: 0, ...a };
    if (a.face) this.face = a.face;
  }

  stopActivity() {
    const a = this.activity;
    if (!a) return;
    this.activity = null;
    if (a.onStop) a.onStop();
  }

  update(dt) {
    const a = this.activity;
    if (a) {
      a.t += dt;
      if (a.duration && a.t >= a.duration) {
        this.activity = null;
        if (a.onEnd) a.onEnd();
        if (a.onStop) a.onStop();
      }
      return;
    }
    if (this.target !== null) {
      const d = this.target - this.x;
      const dist = Math.abs(d);
      const maxSp = this.calm ? 38 : dist > 260 ? 95 : 46;
      this.speed = Math.min(maxSp, this.speed + dt * 160);
      if (dist < 24) this.speed = Math.max(14, Math.min(this.speed, dist * 2.2));
      const step = Math.sign(d) * Math.min(dist, this.speed * dt);
      this.x += step;
      this.face = d > 0 ? 1 : -1;
      this.walkT += dt * (this.speed / 46) * 9;
      const ph = Math.floor(this.walkT) % 4;
      if (ph !== this.stepPhase && (ph === 0 || ph === 2)) audio.play('step', { gain: (0.35 + Math.random() * 0.15) * (this.stepGain ?? 1), rate: (0.9 + Math.random() * 0.2) * (this.stepRate || 1) });
      this.stepPhase = ph;
      if (dist < 0.6) { this.x = this.target; this._arrive(); }
      this.idleT = 0;
    } else {
      this.idleT += dt;
      this.blinkT -= dt;
      if (this.blinkT < -0.15) this.blinkT = 2 + Math.random() * 4;
    }
    if (!this.npc) this.game.save.player.x = this.x;
  }

  draw(ctx, camX, iy, t) {
    if (this.hidden) return;
    const tr = this.game.train;
    const a = this.activity;
    let img, dx, dy, face = this.face;
    if (a) {
      const f = a.frames ? Math.floor(a.t * a.fps) % a.frames : Math.floor(a.t * a.fps) % 8;
      img = this.sprites.get(a.pose, f);
      const car = a.car;
      const ax = car.x + a.ax - camX;
      // ancore differenti per pose sedute, sdraiate e in piedi
      const anchor = { sit: [12, 25], read: [12, 25], knit: [12, 25], drink: [12, 25], drive: [12, 25], blanket: [12, 25], sitBlink: [12, 25], sleep: [10, 32], bathe: [12, 33] }[a.pose] || [12, 37];
      dx = ax - (face > 0 ? anchor[0] : 25 - anchor[0]);
      dy = iy + a.ay - anchor[1];
    } else {
      let pose = 'stand', f = 0;
      if (this.target !== null) { pose = this.speed > 70 ? 'run' : 'walk'; f = Math.floor(this.walkT) % 8; }
      else { f = Math.floor(t * 1.5) % 8; if (this.blinkT < 0) pose = 'blink'; }
      img = this.sprites.get(pose, f);
      dx = this.x - camX - (face > 0 ? 12 : 13);
      dy = iy + FLOOR + 1 - 37;
    }
    dx = Math.round(dx); dy = Math.round(dy);
    // ombra morbida
    if (!a || !['sleep', 'bathe'].includes(a.pose)) {
      ctx.fillStyle = 'rgba(30,20,20,0.18)';
      const sx = a ? dx + 7 : this.x - camX - 5;
      ctx.fillRect(Math.round(sx), iy + FLOOR, 11, 1);
    }
    if (face < 0) {
      ctx.save();
      ctx.translate(dx + img.width, dy);
      ctx.scale(-1, 1);
      ctx.drawImage(img, 0, 0);
      ctx.restore();
    } else ctx.drawImage(img, dx, dy);
    // zeta del sonno
    if (a && a.pose === 'sleep') {
      for (let i = 0; i < 3; i++) {
        const ph = (t * 0.35 + i / 3) % 1;
        const zx = dx + 14 + ph * 10 + Math.sin(ph * 6) * 2, zy = dy + 24 - ph * 22;
        ctx.fillStyle = `rgba(240,240,255,${Math.sin(Math.PI * ph) * 0.9})`;
        const s = ph > 0.5 ? 2 : 1;
        ctx.fillRect(Math.round(zx), Math.round(zy), 3 * s, 1);
        ctx.fillRect(Math.round(zx + 2 * s - 1), Math.round(zy + 1), 1, 1);
        ctx.fillRect(Math.round(zx + s - 1), Math.round(zy + 2), 1, 1);
        ctx.fillRect(Math.round(zx), Math.round(zy + 3 * s - 1), 3 * s, 1);
      }
    }
    // vapore della tazza
    if (a && a.pose === 'drink') {
      for (let i = 0; i < 3; i++) {
        const ph = (t * 0.6 + i / 3) % 1;
        ctx.fillStyle = `rgba(255,255,255,${0.5 * Math.sin(Math.PI * ph)})`;
        ctx.fillRect(Math.round(dx + (face > 0 ? 17 : 8) + Math.sin(ph * 6 + i) * 1.5), Math.round(dy + 12 - ph * 10), 1, 1);
      }
    }
    void tr;
  }

  // posizione dell'interfaccia sopra la testa (coordinate buffer)
  headPos(camX, iy) {
    const a = this.activity;
    if (a) return { x: a.car.x + a.ax - camX, y: iy + a.ay - 30 };
    return { x: this.x - camX, y: iy + FLOOR - 36 };
  }
}
