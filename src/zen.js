// Modalità Zen: il personaggio vive da solo nel treno, senza interfaccia.
// Sceglie con calma cosa fare (leggere, scaldarsi, sferruzzare, cucinare,
// annaffiare, fare un bagno, sonnecchiare) e la telecamera lo segue.

import { audio } from './core/audio.js';
import { FLOOR } from './train/draw.js';
import { PROPS } from './train/props.js';
import { thoughtFor } from './data/thoughts.js';

const rnd = (a, b) => a + Math.random() * (b - a);

export class ZenDirector {
  constructor(game) {
    this.game = game;
    this.busy = false;
    this.timer = 0;
    this.lastCar = null;
    this.lastKind = null;
  }

  start() {
    this.busy = false;
    this.timer = 1.5;
    this.game.player.calm = true;
  }

  stop() {
    const g = this.game;
    g.player.calm = false;
    g.kitchen = { active: false, kettle: false, pot: false, oven: false };
    if (g.bath.level > 0 && !g.bath.filling) g.bath.draining = true;
  }

  // tutte le cose che si possono fare, pesate per ora del giorno
  _options() {
    const g = this.game, tr = g.train, night = g.world.isNight;
    const out = [];
    const add = (kind, car, p, w) => out.push({ kind, car, p, w });
    for (const car of tr.cars) {
      for (const p of car.props) {
        switch (p.type) {
          case 'sofa': add('blanket', car, p, night ? 3 : 2); add('drink', car, p, 2); break;
          case 'armchair': add(p.read ? 'read' : 'sit', car, p, p.read ? 3 : 1.5); if (car.id === 'locomotiva') add('watch', car, p, 3); break;
          case 'knitChair': add('knit', car, p, 2.5); break;
          case 'stove': case 'firebox': add('warm', car, p, night ? 2.5 : 1.2); break;
          case 'easel': add('paint', car, p, 2); break;
          case 'counter': add('cook', car, p, 2); break;
          case 'planter': if (p.slot === 2) add('garden', car, p, 2); break;
          case 'bed': add('nap', car, p, night ? 3 : 0.7); break;
          case 'bathtub': add('bath', car, p, night ? 1.8 : 1); break;
          case 'telescope': if (night) add('stars', car, p, 2); break;
          case 'bookcaseTall': if (p.seed === 2) add('browse', car, p, 1.5); break;
          case 'diningTable': add('meal', car, p, 1.2); break;
          case 'seat': add('drive', car, p, 1.5); break;
          case 'radio': add('radio', car, p, 0.4); break;
          default: break;
        }
      }
    }
    add('pet', null, null, 1.8);
    // compagnia ai viaggiatori seduti
    for (const q of g.journey.passengers) {
      if (q.mode !== 'seat' || q.boarding || q.leaving) continue;
      const st = g.journey.seatOf(q.rec);
      out.push({ kind: 'company', car: st.car, p: st.prop, w: 3.5, q });
    }
    // un po' di varietà: meno probabile ripetere la stessa cosa o lo stesso vagone
    for (const o of out) {
      if (o.kind === this.lastKind) o.w *= 0.15;
      if (o.car && o.car === this.lastCar) o.w *= 0.5;
    }
    return out;
  }

  _pick() {
    const opts = this._options();
    let tot = opts.reduce((s, o) => s + o.w, 0);
    let r = Math.random() * tot;
    for (const o of opts) { r -= o.w; if (r <= 0) return o; }
    return opts[0];
  }

  _next() {
    const o = this._pick();
    this.lastKind = o.kind;
    this.lastCar = o.car;
    this.busy = true;
    this.thinkT = 0;
    this._do(o);
  }

  _done(delay = rnd(2, 5)) {
    this.busy = false;
    this.timer = delay;
  }

  _do(o) {
    const g = this.game, pl = g.player, A = g.actions;
    const { car, p } = o;
    const dur = rnd(28, 70);
    const stand = (pose, extra = {}) => pl.setActivity({ pose, car, ax: pl.x - car.x, ay: FLOOR + 1, face: pl.face, duration: dur, onEnd: () => this._done(), ...extra });
    const seat = (pose, extra = {}) => pl.setActivity(A.seatActivity(car, p, pose, { duration: dur, onEnd: () => this._done(), ...extra }));
    switch (o.kind) {
      case 'blanket': return A.approach(car, p, () => { seat('blanket', { fps: 1 }); audio.play('cloth', { gain: 0.6 }); });
      case 'drink': return A.approach(car, p, () => { seat('drink', { fps: 1, duration: 14, onEnd: () => { seat('sit', { duration: rnd(15, 30) }); } }); audio.play('pour', { gain: 0.25, rate: 1.3 }); });
      case 'sit': case 'watch': return A.approach(car, p, () => seat('sit', { fps: 1 }));
      case 'read': return A.approach(car, p, () => { seat('read', { fps: 1 }); audio.play('page', { gain: 0.5 }); });
      case 'knit': return A.approach(car, p, () => seat('knit', { fps: 4 }));
      case 'drive': return A.approach(car, p, () => seat('drive', { fps: 1 }));
      case 'meal': return A.approach(car, p, () => { seat('drink', { fps: 1, duration: 12, onEnd: () => seat('sit', { duration: rnd(10, 20) }) }); });
      case 'warm': return A.approach(car, p, () => {
        if (Math.random() < 0.5) { p.s.stoke = 7; audio.play('pop', { gain: 0.6, rate: 0.6 }); }
        stand('warm', { fps: 3, duration: rnd(20, 40) });
      });
      case 'paint': return A.approach(car, p, () => stand('paint', { fps: 3, face: -1 }));
      case 'cook': return A.approach(car, p, () => {
        g.kitchen = { active: true, kettle: true, pot: Math.random() < 0.6, oven: Math.random() < 0.4 };
        audio.play('kettle', { gain: 0.35 });
        stand('cook', { fps: 4, face: 1, duration: rnd(20, 35), onEnd: () => { g.kitchen = { active: false, kettle: false, pot: false, oven: false }; this._done(); } });
      });
      case 'garden': {
        // passa di vaso in vaso con l'annaffiatoio
        const pots = car.props.filter((q) => q.type === 'planter');
        let i = 0;
        const step = () => {
          if (i >= pots.length || g.mode !== 'zen') return this._done();
          const q = pots[i++];
          A.approach(car, q, () => {
            const pot = g.save.greenhouse.pots[q.slot];
            if (pot && pot.plant) A._waterPot(pot);
            audio.play('sprinkle', { gain: 0.4 });
            pl.setActivity({ pose: 'water', car, ax: pl.x - car.x, ay: FLOOR + 1, face: 1, fps: 4, duration: 3.5, onEnd: step });
          });
        };
        return step();
      }
      case 'nap': return A.approach(car, p, () => {
        audio.play('cloth', { gain: 0.7 });
        pl.setActivity({ pose: 'sleep', car, ax: p.x - 37 + 16, ay: FLOOR - 22, face: 1, fps: 1, duration: rnd(60, 120), onEnd: () => this._done() });
      });
      case 'bath': return A.approach(car, p, () => {
        g.bath.filling = true; g.bath.draining = false;
        audio.play('water', { gain: 0.6 });
        pl.setActivity({ pose: 'wash', car, ax: pl.x - car.x, ay: FLOOR + 1, face: -1, fps: 5, duration: 3.2, onEnd: () => {
          pl.setActivity({ pose: 'bathe', car, ax: p.x - 4, ay: FLOOR - 13, face: -1, fps: 1, duration: rnd(45, 80), onEnd: () => { g.bath.draining = true; this._done(); } });
        } });
      });
      case 'stars': return A.approach(car, p, () => stand('reach', { fps: 1, face: 1, duration: rnd(20, 35) }));
      case 'browse': return A.approach(car, p, () => { audio.play('page', { gain: 0.5 }); stand('reach', { fps: 1, duration: rnd(8, 14) }); });
      case 'radio': return A.approach(car, p, () => { audio.play('tune', { gain: 0.4 }); if (g.save.settings.musicOn) audio.nextTrack(3); stand('reach', { duration: 2 }); });
      case 'company': return A.approach(car, p, () => {
        seat('sit', { fps: 1, face: -1, duration: rnd(40, 80) });
        setTimeout(() => { if (o.q && !o.q.gone) g.think(o.q.def.smalltalk[Math.floor(Math.random() * o.q.def.smalltalk.length)], 6000, o.q); }, 3000);
      });
      case 'pet': {
        const cat = g.cat;
        const side = pl.x < cat.x ? -1 : 1;
        return pl.walkTo(cat.x + side * 13, () => {
          const c = pl.car;
          pl.setActivity({ pose: cat.elev > 6 ? 'reach' : 'pet', car: c, ax: pl.x - c.x, ay: FLOOR + 1, face: -side, fps: 5, duration: 4, onEnd: () => this._done() });
          cat.pet();
        });
      }
      default: return this._done(0.5);
    }
  }

  update(dt) {
    const g = this.game;
    if (g.mode !== 'zen') return;
    const pl = g.player;
    if (this.busy) {
      // un nuovo pensiero ogni tanto, mentre fa quello che sta facendo
      if (pl.activity) {
        this.thinkT -= dt;
        if (this.thinkT <= 0) { g.think(thoughtFor(this.lastKind, g)); this.thinkT = rnd(14, 24); }
      }
      // sicurezza: se resta fermo senza attività né meta, si riparte
      if (!pl.activity && pl.target === null) { this._stuck = (this._stuck || 0) + dt; if (this._stuck > 6) { this._stuck = 0; this._done(1); } }
      else this._stuck = 0;
      return;
    }
    this.timer -= dt;
    if (this.timer <= 0) this._next();
  }
}

void PROPS;
