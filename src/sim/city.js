// Modello della città su rotaie. Dati puri e regole: niente disegno qui.
// Tutto vive in save.city ed è serializzabile.

import { ROOMS, RES, RES_ORDER, SLOTS, MAX_FLOORS, MAX_CARS, MAX_LEVEL, upgradeCost, carCost, floorCost, FIRST_NAMES, TRAITS, SKILLS } from './data.js';

const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

const HAIR = ['#2a1e1a', '#5a3a2a', '#8a5a3a', '#c88a4a', '#e8c890', '#8a3a2a', '#b8b4b0', '#3a2a22', '#1e1a1e'];
const SWEATER = ['#b5523b', '#3d6b8a', '#6a8a4a', '#c89a3a', '#8a4a6a', '#e8e0d0', '#4a4a5a', '#d87a5a', '#5a8a8a', '#7a5a9a'];
const SCARF = ['#e9c46a', '#c8504a', '#f2ede2', '#6a9ad8', '#8ac07a', '#c87ad8', '#3a3a4a', '#e8904a'];
const PANTS = ['#3d4a5c', '#5a4a3a', '#2a2a30', '#6a5a4a', '#4a5a4a'];
const SKIN = ['#f6d8c0', '#f1c7a5', '#e8b890', '#d8a07a', '#b07a54', '#8a5a3a', '#5a3a26'];
const HATS = ['beanie', 'cap', 'beret', 'brim'];

export function randomLook() {
  const look = {};
  const r = Math.random();
  if (r < 0.3) look.hat = { kind: pick(HATS), color: pick(SWEATER) };
  if (Math.random() < 0.25) look.hair = pick(['long', 'bun']);
  if (Math.random() < 0.18) look.glasses = true;
  if (Math.random() < 0.18) look.beard = pick(HAIR);
  if (Math.random() < 0.25) look.coat = pick(['#3f5a4a', '#5a4a3a', '#2a3a5a', '#3a3a4a', '#6a3a3a']);
  return { hair: pick(HAIR), sweater: pick(SWEATER), scarf: pick(SCARF), pants: pick(PANTS), skin: pick(SKIN), look };
}

export function newCity() {
  return {
    v: 1,
    nextId: 1,
    day: 1,
    lastTick: Date.now(),
    cars: [],
    res: { legna: 40, farina: 10, lana: 0, cera: 0, vetro: 10, pane: 4, candele: 0, maglioni: 0, libri: 0, mappe: 0 },
    residents: [],
    chronicle: [],
    stops: 0,
    nextStopAt: 0,
    station: null,
    festaUntil: 0,
    mealBuffUntil: 0,
    stats: { built: 0, collected: 0, trades: 0, requests: 0, arrivals: 0, festas: 0 },
    seenTips: {},
  };
}

export class City {
  constructor(save) {
    if (!save.city || !save.city.cars) save.city = newCity();
    this.save = save;
    this.c = save.city;
    this.listeners = [];
    if (!this.c.cars.length) this._seed();
  }

  emit(type, data) { for (const f of this.listeners) f(type, data); }
  on(f) { this.listeners.push(f); }

  // ---------- partenza: due vagoni e tre residenti ----------
  _seed() {
    const c = this.c;
    c.cars.push({ id: this._id(), floors: 1, rooms: [] });
    c.cars.push({ id: this._id(), floors: 1, rooms: [] });
    this._place(c.cars[0], 'cuccette', 0, 0);
    this._place(c.cars[0], 'mensa', 0, 1);
    this._place(c.cars[0], 'mensa', 0, 2);
    this._place(c.cars[1], 'legnaia', 0, 0);
    this._place(c.cars[1], 'serra', 0, 1);
    this._place(c.cars[1], 'forno', 0, 2);
    this.mergeAll();
    const names = ['Elsa', 'Nils', 'Rosa'];
    const skills = [{ natura: 6 }, { artigianato: 6 }, { cucina: 6 }];
    for (let i = 0; i < 3; i++) this.addResident({ name: names[i], skills: skills[i] });
    // ognuno al suo lavoro
    const rooms = this.rooms();
    this.assign(this.c.residents[0], rooms.find((r) => r.type === 'serra'));
    this.assign(this.c.residents[1], rooms.find((r) => r.type === 'legnaia'));
    this.assign(this.c.residents[2], rooms.find((r) => r.type === 'forno'));
    this.log('Il treno parte. A bordo ci sono Elsa, Nils e Rosa: una serra, un forno, un carro della legna e tanta neve davanti.');
  }

  _id() { return this.c.nextId++; }

  // ---------- consultazione ----------
  rooms() { const out = []; for (const car of this.c.cars) for (const r of car.rooms) out.push(r); return out; }
  room(id) { for (const car of this.c.cars) for (const r of car.rooms) if (r.id === id) return r; return null; }
  carOf(room) { return this.c.cars.find((car) => car.rooms.includes(room)); }
  resident(id) { return this.c.residents.find((r) => r.id === id); }
  get pop() { return this.c.residents.length; }

  housing() {
    let n = 0;
    for (const r of this.rooms()) if (ROOMS[r.type].housing) n += ROOMS[r.type].housing * r.size * r.level;
    return n;
  }
  capacity(res) {
    let n = RES[res].raw ? 80 : 40;
    for (const r of this.rooms()) if (r.type === 'magazzino') n += ROOMS.magazzino.storage * r.size * r.level;
    return n;
  }
  maxWorkers(room) { const T = ROOMS[room.type]; return T.skill ? 2 * room.size : 0; }
  stockCap(room) { const T = ROOMS[room.type]; return T.batch ? T.batch * room.size * room.level * 6 : 0; }
  unlocked(type) { return this.pop >= ROOMS[type].pop; }
  roomAt(car, floor, slot) { return car.rooms.find((r) => r.floor === floor && slot >= r.slot && slot < r.slot + r.size); }

  canAfford(cost) { return Object.entries(cost).every(([k, v]) => !v || (this.c.res[k] || 0) >= v); }
  pay(cost) { for (const [k, v] of Object.entries(cost)) if (v) this.c.res[k] -= v; }
  gain(res, n) {
    const cap = this.capacity(res);
    const before = this.c.res[res] || 0;
    this.c.res[res] = Math.min(cap, before + n);
    return this.c.res[res] - before;
  }

  // ---------- costruzione ----------
  _place(car, type, floor, slot) {
    const room = { id: this._id(), type, floor, slot, size: 1, level: 1, stock: 0, progress: 0, workers: [], built: Date.now() };
    car.rooms.push(room);
    return room;
  }

  build(carIdx, floor, slot, type) {
    const car = this.c.cars[carIdx];
    const T = ROOMS[type];
    if (!car || this.roomAt(car, floor, slot) || floor >= car.floors) return { ok: false, why: 'Lo spazio è occupato.' };
    if (!this.unlocked(type)) return { ok: false, why: `Servono almeno ${T.pop} residenti.` };
    if (!this.canAfford(T.cost)) return { ok: false, why: 'Mancano i materiali.' };
    this.pay(T.cost);
    const room = this._place(car, type, floor, slot);
    const merged = this.mergeAll();
    this.c.stats.built++;
    this.log(`Costruita una nuova stanza: ${T.label.toLowerCase()}.`);
    return { ok: true, room: merged.get(room.id) || room };
  }

  // fonde stanze uguali e vicine dello stesso livello, fino a 3 slot
  mergeAll() {
    const map = new Map();
    for (const car of this.c.cars) {
      let changed = true;
      while (changed) {
        changed = false;
        car.rooms.sort((a, b) => a.floor - b.floor || a.slot - b.slot);
        for (let i = 0; i < car.rooms.length - 1; i++) {
          const a = car.rooms[i], b = car.rooms[i + 1];
          if (a.floor === b.floor && a.type === b.type && a.level === b.level && a.slot + a.size === b.slot && a.size + b.size <= SLOTS && !ROOMS[a.type].single) {
            a.size += b.size;
            a.stock += b.stock;
            a.workers = [...new Set([...a.workers, ...b.workers])];
            for (const rid of b.workers) { const r = this.resident(rid); if (r) r.room = a.id; }
            for (const r of this.c.residents) if (r.bed === b.id) r.bed = a.id;
            map.set(b.id, a);
            car.rooms.splice(i + 1, 1);
            changed = true;
            break;
          }
        }
      }
    }
    return map;
  }

  upgrade(room) {
    if (room.level >= MAX_LEVEL) return { ok: false, why: 'È già al massimo.' };
    const cost = upgradeCost(room.type, room.level, room.size);
    if (!this.canAfford(cost)) return { ok: false, why: 'Mancano i materiali.' };
    this.pay(cost);
    room.level++;
    this.mergeAll();
    this.log(`${ROOMS[room.type].label} migliorata al livello ${room.level}.`);
    return { ok: true };
  }

  demolish(room) {
    const car = this.carOf(room);
    const T = ROOMS[room.type];
    if (T.housing && this.housing() - T.housing * room.size * room.level < this.pop) return { ok: false, why: 'Qualcuno resterebbe senza letto.' };
    for (const rid of room.workers) { const r = this.resident(rid); if (r) r.room = null; }
    for (const r of this.c.residents) if (r.bed === room.id) r.bed = null;
    car.rooms = car.rooms.filter((x) => x !== room);
    for (const [k, v] of Object.entries(T.cost)) this.gain(k, Math.floor((v * room.size) / 2));
    this.assignBeds();
    return { ok: true };
  }

  addCar() {
    if (this.c.cars.length >= MAX_CARS) return { ok: false, why: 'Il treno è già lunghissimo.' };
    const cost = carCost(this.c.cars.length);
    if (!this.canAfford(cost)) return { ok: false, why: 'Mancano i materiali.' };
    this.pay(cost);
    this.c.cars.unshift({ id: this._id(), floors: 1, rooms: [] });
    this.log(`Agganciato un nuovo vagone in coda. Il treno ora ne conta ${this.c.cars.length}, più la locomotiva.`);
    return { ok: true };
  }

  addFloor(car) {
    if (car.floors >= MAX_FLOORS) return { ok: false, why: 'Più in alto di così il treno non passerebbe sotto i ponti.' };
    const cost = floorCost(car.floors);
    if (!this.canAfford(cost)) return { ok: false, why: 'Mancano i materiali.' };
    this.pay(cost);
    car.floors++;
    this.log(`Un vagone cresce di un piano: ora ne ha ${car.floors}.`);
    return { ok: true };
  }

  // ---------- residenti ----------
  addResident(o = {}) {
    const skills = {};
    for (const k of Object.keys(SKILLS)) skills[k] = Math.round(rnd(1, 4));
    Object.assign(skills, o.skills || {});
    const best = Object.entries(skills).sort((a, b) => b[1] - a[1])[0][0];
    const r = {
      id: this._id(),
      name: o.name || pick(FIRST_NAMES.filter((n) => !this.c.residents.some((x) => x.name === n))) || pick(FIRST_NAMES),
      look: o.look || randomLook(),
      skills,
      trait: o.trait || pick(TRAITS).id,
      likes: o.likes || [best],
      mood: o.mood ?? 62,
      room: null,
      bed: null,
      friends: {},
      story: o.story || null,
      heard: 0,
      wishDone: false,
      joined: Date.now(),
      joinedDay: this.c.day,
      role: o.role || null,
    };
    this.c.residents.push(r);
    this.assignBeds();
    this.c.stats.arrivals++;
    return r;
  }

  assignBeds() {
    const beds = [];
    for (const room of this.rooms()) if (ROOMS[room.type].housing) for (let i = 0; i < ROOMS[room.type].housing * room.size * room.level; i++) beds.push(room.id);
    const used = {};
    for (const r of this.c.residents) {
      if (r.bed && beds.includes(r.bed)) { used[r.bed] = (used[r.bed] || 0) + 1; }
    }
    for (const r of this.c.residents) {
      const ok = r.bed && this.room(r.bed) && used[r.bed] <= beds.filter((b) => b === r.bed).length;
      if (ok) continue;
      r.bed = null;
      for (const b of new Set(beds)) {
        const cap = beds.filter((x) => x === b).length;
        if ((used[b] || 0) < cap) { r.bed = b; used[b] = (used[b] || 0) + 1; break; }
      }
    }
  }

  assign(res, room) {
    if (!res) return false;
    const old = res.room && this.room(res.room);
    if (old) old.workers = old.workers.filter((x) => x !== res.id);
    res.room = null;
    if (!room) return true;
    if (!ROOMS[room.type].skill) return false;
    if (room.workers.length >= this.maxWorkers(room)) return false;
    room.workers.push(res.id);
    res.room = room.id;
    return true;
  }

  efficiency(res, room) {
    const T = ROOMS[room.type];
    const sk = res.skills[T.skill] || 1;
    let e = 0.55 + sk * 0.075;
    e *= 0.75 + (res.mood / 100) * 0.5;
    if (res.likes.includes(T.skill)) e *= 1.1;
    return e;
  }

  // ---------- ciclo ----------
  tick(dt, hour, world) {
    const c = this.c;
    const night = hour < 6 || hour >= 20;
    const morning = hour >= 6 && hour < 12;
    for (const car of c.cars) for (const room of car.rooms) {
      const T = ROOMS[room.type];
      if (!T.out) continue;
      let rate = 0;
      for (const rid of room.workers) {
        const r = this.resident(rid);
        if (!r) continue;
        let e = this.efficiency(r, room);
        if (r.trait === 'mattiniero' && morning) e *= 1.2;
        if (r.trait === 'nottambulo' && night) e *= 1.25;
        rate += e;
        // si impara lavorando
        r.skills[T.skill] = Math.min(10, (r.skills[T.skill] || 1) + dt * (r.trait === 'paziente' ? 0.0009 : 0.0006));
      }
      if (T.night) rate *= night ? 1.6 : 0.5;
      rate *= [1, 1.6, 2.3][room.level - 1] * ((c.perks || {})[room.type] || 1);
      const cap = this.stockCap(room);
      if (room.stock >= cap) { room.full = true; continue; }
      room.full = false;
      room.progress += (dt * rate) / T.cycle;
      while (room.progress >= 1 && room.stock < cap) {
        if (T.in) {
          const need = Object.entries(T.in).map(([k, v]) => [k, v * room.size]);
          const missing = need.find(([k, v]) => (c.res[k] || 0) < v);
          if (missing) { room.blocked = missing[0]; room.progress = 1; break; }
          for (const [k, v] of need) c.res[k] -= v;
        }
        room.blocked = null;
        room.progress -= 1;
        room.stock = Math.min(cap, room.stock + T.batch * room.size);
      }
    }
    // amicizie: chi lavora nella stessa stanza si conosce meglio
    for (const room of this.rooms()) {
      if (room.workers.length < 2) continue;
      for (const a of room.workers) for (const b of room.workers) if (a !== b) {
        const r = this.resident(a);
        if (r) r.friends[b] = Math.min(100, (r.friends[b] || 0) + dt * 0.02);
      }
    }
    void world;
  }

  // umore: si muove piano verso un obiettivo
  moodTarget(r, ctx = {}) {
    const c = this.c;
    let m = 48;
    const why = [];
    if (r.bed) { m += 10; why.push(['Ha un letto tutto suo', 10]); } else why.push(['Dorme su una panca', 0]);
    const room = r.room && this.room(r.room);
    if (room) {
      const T = ROOMS[room.type];
      const fits = r.likes.includes(T.skill);
      m += fits ? 14 : 5;
      why.push([fits ? `Ama lavorare in ${T.label.toLowerCase()}` : 'Ha un lavoro', fits ? 14 : 5]);
    }
    let comfort = 0;
    for (const x of this.rooms()) if (ROOMS[x.type].comfort) comfort += ROOMS[x.type].comfort * x.size * (0.6 + 0.4 * x.level) * 0.35;
    comfort = Math.min(18, comfort);
    if (comfort > 0) { m += comfort; why.push(['Spazi di benessere a bordo', Math.round(comfort)]); }
    if (Date.now() < c.mealBuffUntil) { const v = r.trait === 'goloso' ? 14 : 8; m += v; why.push(['Pasti con pane caldo', v]); }
    if ((c.res.maglioni || 0) > 0) { const v = r.trait === 'freddoloso' ? 10 : 4; m += v; why.push(['Maglioni nel guardaroba comune', v]); }
    const friends = Object.values(r.friends).filter((v) => v > 40).length;
    if (friends) { const v = Math.min(12, friends * (r.trait === 'socievole' ? 4 : 2)); m += v; why.push([`${friends} ${friends === 1 ? 'amico' : 'amici'} a bordo`, v]); }
    if (ctx.aurora) { const v = r.trait === 'sognatore' ? 14 : 6; m += v; why.push(['L\'aurora di stanotte', v]); }
    if (Date.now() < c.festaUntil) { m += 18; why.push(['La festa!', 18]); }
    if (r.trait === 'solitario' && this.pop > 12) { m -= 6; why.push(['Un po\' troppa gente', -6]); }
    return { value: clamp(Math.round(m), 5, 100), why };
  }

  updateMoods(dt, ctx) {
    for (const r of this.c.residents) {
      const t = this.moodTarget(r, ctx).value;
      r.mood += (t - r.mood) * Math.min(1, dt / 90);
    }
  }

  get warmth() {
    if (!this.pop) return 0;
    const avg = this.c.residents.reduce((s, r) => s + r.mood, 0) / this.pop;
    return Math.round(avg);
  }

  // ---------- raccolta ----------
  collect(room) {
    if (!room.stock) return 0;
    const T = ROOMS[room.type];
    const got = this.gain(T.out, Math.floor(room.stock));
    room.stock -= got;
    this.c.stats.collected += got;
    const g = (this.c.stats.got = this.c.stats.got || {});
    g[T.out] = (g[T.out] || 0) + got;
    return got;
  }
  collectAll() {
    const totals = {};
    for (const r of this.rooms()) {
      if (!ROOMS[r.type].out || r.stock < 1) continue;
      const got = this.collect(r);
      if (got) totals[ROOMS[r.type].out] = (totals[ROOMS[r.type].out] || 0) + got;
    }
    return totals;
  }

  // pasti in mensa: col pane, tutti più contenti (mai una penalità senza)
  meal() {
    const c = this.c;
    if (!this.rooms().some((r) => r.type === 'mensa')) return false;
    const need = Math.max(1, Math.ceil(this.pop / 4));
    if ((c.res.pane || 0) < need) return false;
    c.res.pane -= need;
    c.mealBuffUntil = Date.now() + 8 * 60000;
    return true;
  }

  festa() {
    const c = this.c;
    const cost = { pane: 6, candele: 4 };
    if (!this.canAfford(cost)) return { ok: false, why: 'Per una festa servono 6 pane e 4 candele.' };
    this.pay(cost);
    c.festaUntil = Date.now() + 15 * 60000;
    c.stats.festas++;
    this.log('Festa in mensa! Candele su ogni tavolo, pane caldo, qualcuno ha tirato fuori un violino.');
    return { ok: true };
  }

  log(text) {
    this.c.chronicle.push({ day: this.c.day, ts: Date.now(), text });
    if (this.c.chronicle.length > 300) this.c.chronicle.splice(0, this.c.chronicle.length - 300);
    this.emit('log', text);
  }

  // ---------- recupero del tempo trascorso a gioco chiuso ----------
  catchUp(seconds, hourAt) {
    seconds = Math.min(seconds, 72 * 3600);
    const before = {};
    for (const r of this.rooms()) before[r.id] = r.stock;
    const step = 30;
    let h = hourAt(0);
    for (let t = 0; t < seconds; t += step) {
      h = hourAt(t);
      this.tick(Math.min(step, seconds - t), h);
    }
    const made = {};
    for (const r of this.rooms()) {
      const T = ROOMS[r.type];
      if (!T.out) continue;
      const d = r.stock - (before[r.id] || 0);
      if (d > 0) made[T.out] = (made[T.out] || 0) + d;
    }
    return made;
  }
}

export { RES_ORDER, SLOTS, MAX_FLOORS, MAX_LEVEL };
