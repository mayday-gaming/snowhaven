// Residenti in movimento: routine quotidiana, percorsi tra piani e vagoni,
// posti nelle stanze, pose e disegno.

import { CharacterSprites, CatSprites } from '../actors/sprites.js';
import { ROOMS } from '../sim/data.js';
import { G } from './view.js';
import { audio } from '../core/audio.js';

const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const SEATED = ['sit', 'read', 'knit', 'drink', 'blanket', 'sitBlink'];
const ANCHOR = { sit: [12, 25], read: [12, 25], knit: [12, 25], drink: [12, 25], blanket: [12, 25], sitBlink: [12, 25], sleep: [10, 32], bathe: [12, 33] };

class Agent {
  constructor(sys, res) {
    this.sys = sys;
    this.res = res;
    this.sprites = new CharacterSprites(res.look);
    this.car = 0; this.floor = 0; this.x = 0; this.y = 0;
    this.path = [];
    this.pose = 'stand';
    this.face = 1;
    this.walkT = 0;
    this.target = null; // { room, spot, kind }
    this.nextThink = rnd(1, 6);
    this.wait = 0;
  }
}

export class Agents {
  constructor(game) {
    this.game = game;
    this.list = [];
    this.taken = new Map(); // roomId -> Set(spot index)
    this.cat = { x: 0, floor: 0, car: 0, path: [], pose: 'sleep', face: 1, t: 0, sprites: new CatSprites(game.save.cat.color || 'ginger'), wait: 5 };
    this.sync(true);
  }

  get city() { return this.game.city; }
  get view() { return this.game.view; }

  sync(placeRandom) {
    const ids = new Set(this.city.c.residents.map((r) => r.id));
    this.list = this.list.filter((a) => ids.has(a.res.id));
    for (const r of this.city.c.residents) {
      let a = this.list.find((x) => x.res.id === r.id);
      if (!a) {
        a = new Agent(this, r);
        // i nuovi arrivano dalla porta in coda; all'avvio sono già al loro posto
        const room = placeRandom && (this.city.room(r.room) || this.city.room(r.bed));
        if (room) {
          const rr = this.view.roomRect(room);
          a.car = rr.car; a.floor = room.floor; a.x = rr.x + rr.w / 2;
        } else { a.car = 0; a.floor = 0; a.x = this.view.carX(0) + 10; }
        this.list.push(a);
      }
      a.res = r;
    }
  }

  restyle(res) { const a = this.list.find((x) => x.res.id === res.id); if (a) a.sprites = new CharacterSprites(res.look); }

  // ---------- routine ----------
  phase(hour) {
    if (hour >= 22.5 || hour < 6.5) return 'sleep';
    if ((hour >= 7 && hour < 7.8) || (hour >= 12.3 && hour < 13) || (hour >= 19.5 && hour < 20.3)) return 'meal';
    if ((hour >= 8 && hour < 12.3) || (hour >= 13 && hour < 18.5)) return 'work';
    return 'free';
  }

  _choose(a, hour) {
    const city = this.city, r = a.res;
    const ph = this.phase(hour);
    const rooms = city.rooms();
    let room = null, kind = ph;
    if (ph === 'sleep') room = city.room(r.bed);
    else if (ph === 'meal') room = pick(rooms.filter((x) => x.type === 'mensa')) || null;
    else if (ph === 'work') room = city.room(r.room);
    if (!room) {
      kind = 'free';
      const comfy = rooms.filter((x) => ROOMS[x.type].comfort);
      const opts = [...comfy, ...comfy, city.room(r.room), city.room(r.bed)].filter(Boolean);
      room = opts.length ? pick(opts) : null;
    }
    return { room, kind };
  }

  _spot(room, a) {
    const art = this.view.roomArt(room);
    const set = this.taken.get(room.id) || new Set();
    this.taken.set(room.id, set);
    let spots = art.spots.map((s, i) => ({ ...s, i }));
    if (ROOMS[room.type].housing) spots = spots.filter((s) => s.pose === 'sleep');
    const free = spots.filter((s) => !set.has(s.i));
    if (!free.length) return { i: -1, x: 12 + Math.random() * (art.W - 24), pose: 'blink' };
    const s = pick(free);
    set.add(s.i);
    return s;
  }

  _release(a) {
    if (a.target && a.target.spot && a.target.spot.i >= 0) {
      const set = this.taken.get(a.target.room.id);
      if (set) set.delete(a.target.spot.i);
    }
  }

  goTo(a, room, kind) {
    this._release(a);
    a.target = null;
    if (!room) { a.path = []; a.pose = 'stand'; return; }
    const spot = this._spot(room, a);
    const rr = this.view.roomRect(room);
    a.target = { room, spot, kind };
    a.path = this._path(a, rr.car, room.floor, rr.x + spot.x);
  }

  _path(a, car, floor, x) {
    const v = this.view;
    const pts = [];
    if (a.car === car && a.floor === floor) { pts.push({ x }); return pts; }
    if (a.floor > 0) { pts.push({ x: v.stairX(a.car) }); pts.push({ climb: 0, car: a.car }); }
    if (floor > 0) { pts.push({ x: v.stairX(car), car }); pts.push({ climb: floor, car }); }
    pts.push({ x, car });
    return pts;
  }

  // ---------- aggiornamento ----------
  update(dt, hour) {
    const city = this.city;
    // le stanze demolite liberano chi c'era
    const alive = new Set(city.rooms().map((r) => r.id));
    for (const id of this.taken.keys()) if (!alive.has(id)) this.taken.delete(id);
    for (const a of this.list) {
      if (a.target && !alive.has(a.target.room.id)) { a.target = null; a.path = []; a.nextThink = 0; }
      a.nextThink -= dt;
      const ph = this.phase(hour);
      if (a.nextThink <= 0 || a.lastPh !== ph) {
        a.lastPh = ph;
        const { room, kind } = this._choose(a, hour);
        if (!a.target || a.target.room !== room || a.target.kind !== kind) this.goTo(a, room, kind);
        a.nextThink = kind === 'free' ? rnd(40, 90) : rnd(90, 160);
      }
      this._move(a, dt);
    }
    this._cat(dt);
  }

  _move(a, dt) {
    const v = this.view;
    if (!a.path.length) {
      if (a.target) {
        a.pose = a.target.spot.pose || 'stand';
        if (a.target.spot.face) a.face = a.target.spot.face;
      }
      return;
    }
    const p = a.path[0];
    if (p.climb !== undefined) {
      const ty = v.floorLine(p.climb);
      const y0 = v.floorLine(a.floor);
      a.y = (a.y || 0);
      const dir = Math.sign(ty - (y0 + a.y));
      a.y += dir * 26 * dt;
      a.pose = 'climb';
      if ((dir > 0 && y0 + a.y >= ty) || (dir < 0 && y0 + a.y <= ty) || dir === 0) { a.floor = p.climb; a.y = 0; a.path.shift(); }
      return;
    }
    const d = p.x - a.x;
    const sp = 30;
    if (Math.abs(d) < 1) {
      a.x = p.x;
      if (p.car !== undefined) a.car = p.car;
      a.path.shift();
      return;
    }
    a.x += Math.sign(d) * Math.min(Math.abs(d), sp * dt);
    a.face = d > 0 ? 1 : -1;
    a.pose = 'walk';
    a.walkT += dt * 9;
    // aggiorna il vagone in cui si trova mentre attraversa i soffietti
    const ci = Math.floor(a.x / (G.CW + G.GAP));
    if (ci >= 0 && ci < this.city.c.cars.length) a.car = ci;
  }

  // il gatto gironzola al piano terra e dorme nei posti caldi
  _cat(dt) {
    const c = this.cat, v = this.view;
    c.t += dt;
    c.wait -= dt;
    if (c.wait <= 0 && !c.path.length) {
      const rooms = this.city.rooms().filter((r) => r.floor === 0);
      const warm = rooms.filter((r) => ['mensa', 'cuccette', 'terme', 'biblioteca', 'giardino', 'forno'].includes(r.type));
      const room = pick(warm.length && Math.random() < 0.7 ? warm : rooms);
      if (room) { const rr = v.roomRect(room); c.path = [{ x: rr.x + 10 + Math.random() * (rr.w - 20) }]; }
      c.wait = rnd(30, 80);
    }
    if (c.path.length) {
      const d = c.path[0].x - c.x;
      if (Math.abs(d) < 1) { c.path.shift(); c.pose = Math.random() < 0.6 ? 'sleep' : Math.random() < 0.5 ? 'sit' : 'groom'; }
      else { c.x += Math.sign(d) * Math.min(Math.abs(d), 22 * dt); c.face = d > 0 ? 1 : -1; c.pose = 'walk'; }
    }
  }

  // ---------- disegno ----------
  draw(ctx, S, Y, t) {
    const v = this.view;
    // gatto
    const c = this.cat;
    const cimg = c.sprites.get(c.pose, Math.floor(t * (c.pose === 'walk' ? 8 : 2)) % 16);
    const cx = S(c.x) - 12, cy = Y(v.floorLine(0)) + 1 - 15;
    if (c.face < 0) { ctx.save(); ctx.translate(cx + 24, cy); ctx.scale(-1, 1); ctx.drawImage(cimg, 0, 0); ctx.restore(); } else ctx.drawImage(cimg, cx, cy);
    for (const a of this.list) {
      let pose = a.pose, f;
      const fl = Y(v.floorLine(a.floor) + (a.y || 0));
      let dx, dy;
      if (pose === 'walk') { f = Math.floor(a.walkT) % 8; }
      else if (pose === 'climb') { pose = Math.floor(t * 4) % 2 ? 'reach' : 'stand'; f = 0; }
      else f = Math.floor(t * (pose === 'knit' || pose === 'cook' ? 4 : 1.2)) % 8;
      if (pose === 'stand' && Math.floor(t * 0.7 + a.res.id) % 7 === 0) pose = 'blink';
      const img = a.sprites.get(pose, f);
      const spotDy = (a.target && !a.path.length && a.target.spot.dy) || 0;
      const anc = ANCHOR[pose];
      const sx = S(a.x);
      if (anc) { dx = sx - (a.face > 0 ? anc[0] : 25 - anc[0]); dy = fl + spotDy - anc[1]; }
      else { dx = sx - (a.face > 0 ? 12 : 13); dy = fl + 1 - 37; }
      if (pose === 'sleep') { dx = sx - 10 - 8; }
      if (a.face < 0) { ctx.save(); ctx.translate(Math.round(dx) + img.width, Math.round(dy)); ctx.scale(-1, 1); ctx.drawImage(img, 0, 0); ctx.restore(); }
      else ctx.drawImage(img, Math.round(dx), Math.round(dy));
      // segnale: ha una storia da raccontare
      if (a.res.story && this.game.story && this.game.story.ready(a.res)) {
        const x = sx + 2, y = Math.round(dy - 8 + Math.sin(t * 3) * 1.2);
        ctx.fillStyle = 'rgba(40,30,40,0.9)'; ctx.fillRect(x - 1, y - 1, 13, 8); ctx.fillRect(x, y - 2, 11, 10);
        ctx.fillStyle = '#fbf3e6'; ctx.fillRect(x, y - 1, 11, 8); ctx.fillRect(x + 1, y + 7, 2, 2);
        ctx.fillStyle = '#5a4a5a'; for (let k = 0; k < 3; k++) if (Math.floor(t * 3) % 4 > k || k === 0) ctx.fillRect(x + 2 + k * 3, y + 3, 2, 2);
      }
    }
  }

  headPos(res) {
    const a = this.list.find((x) => x.res.id === res.id);
    if (!a) return null;
    const v = this.view;
    const seated = SEATED.includes(a.pose) || a.pose === 'sleep' || a.pose === 'bathe';
    return { x: a.x, y: v.floorLine(a.floor) + (a.y || 0) - (seated ? 26 : 36) + ((a.target && !a.path.length && a.target.spot.dy) || 0) };
  }

  hit(wx, wy) {
    const v = this.view;
    let best = null, bd = 1e9;
    for (const a of this.list) {
      const fl = v.floorLine(a.floor) + (a.y || 0);
      if (wy < fl - 36 || wy > fl + 2) continue;
      const d = Math.abs(a.x - wx);
      if (d < 9 && d < bd) { bd = d; best = a; }
    }
    return best;
  }

  footsteps(camX, W) {
    // un passo ogni tanto, solo per chi è in vista
    for (const a of this.list) if (a.pose === 'walk' && a.x > camX && a.x < camX + W && Math.random() < 0.02) audio.play('step', { gain: 0.15, rate: 0.95 + Math.random() * 0.1 });
  }
}
