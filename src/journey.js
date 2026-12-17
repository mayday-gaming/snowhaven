// Il viaggio: fermate nella neve, viaggiatori che salgono e scendono,
// desideri gentili, storie a capitoli e doni lasciati al treno.

import { audio } from './core/audio.js';
import { FLOOR } from './train/draw.js';
import { pixText } from './train/train.js';
import { Player } from './actors/player.js';
import { CharacterSprites } from './actors/sprites.js';
import { STATIONS, TRAVELERS, TRAVELER_BY_ID, LOCKED } from './data/travelers.js';
import { RECIPES } from './data/recipes.js';
import { mul, rgb, rgba, clamp, hash } from './core/util.js';

const STOP_GAP = 11500; // circa 5-6 minuti a velocità di crociera
const FIRST_STOP = 2200; // la prima fermata arriva presto
const BRAKE = 480; // frenata dolce, circa venti secondi
const ANNOUNCE = 1700;
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];

class Passenger extends Player {
  constructor(game, rec) {
    const def = TRAVELER_BY_ID[rec.id];
    super(game, new CharacterSprites(def.look));
    this.npc = true;
    this.def = def;
    this.rec = rec;
    this.stepGain = 0.6;
    this.stepRate = 0.92;
    this.calm = true;
    this.mode = 'seat';
    this.timer = rnd(40, 90);
    this.thinkT = rnd(8, 20);
  }
}

export class Journey {
  constructor(game) {
    this.game = game;
    this.T = game.save.travelers;
    if (!this.T.nextStopAt) this.T.nextStopAt = game.world.travel + FIRST_STOP;
    // riaperto durante una fermata: si riparte con calma verso la prossima
    if (this.T.nextStopAt - game.world.travel < ANNOUNCE + 200) this.T.nextStopAt = game.world.travel + ANNOUNCE + 600;
    this.phase = 'run';
    this.stopT = 0;
    this.passengers = [];
    this.left = []; // viaggiatori rimasti sul binario mentre il treno riparte
    this.stationG = null; // posizione della stazione sul terreno
    this.stationName = '';
    this.announced = false;
    this.syncUnlocks();
    // chi era a bordo all'ultima chiusura torna al suo posto
    for (const rec of this.T.aboard) {
      if (!TRAVELER_BY_ID[rec.id]) continue;
      const p = new Passenger(game, rec);
      const seat = this.seatOf(rec);
      p.x = seat.x;
      this.passengers.push(p);
      this.sitDown(p);
    }
    this.T.aboard = this.T.aboard.filter((r) => TRAVELER_BY_ID[r.id]);
  }

  // ---------- sblocchi ----------
  syncUnlocks() {
    const u = this.T.unlocked;
    this.lockedTracks = new Set(LOCKED.tracks.filter((t) => !u.tracks.includes(t)));
    audio.locked = this.lockedTracks;
  }
  recipeLocked(id) { return LOCKED.recipes.includes(id) && !this.T.unlocked.recipes.includes(id); }
  plantLocked(id) { return LOCKED.plants.includes(id) && !this.T.unlocked.plants.includes(id); }

  get car() { return this.game.train.car('ospiti'); }

  seatOf(rec) {
    const car = this.car;
    const benches = car.props.filter((p) => p.type === 'bench').sort((a, b) => a.x - b.x);
    const b = benches[rec.seat % benches.length];
    return { car, prop: b, x: car.x + b.x - 8, ax: b.x - 8, ay: FLOOR - 12 };
  }

  sitDown(p, pose) {
    const s = this.seatOf(p.rec);
    const night = this.game.world.isNight;
    const pz = pose || (Math.random() < 0.35 ? 'read' : night && Math.random() < 0.4 ? 'blanket' : 'sit');
    p.setActivity({ pose: pz, car: s.car, ax: s.ax, ay: s.ay, face: 1, fps: 1 });
    p.mode = 'seat';
  }

  stationAt(i) { return STATIONS[i % STATIONS.length]; }

  // ---------- capitoli ----------
  chapterReady(p) {
    const r = p.rec, def = p.def;
    if (p.leaving) return true;
    if (r.reunion) return (r.heard || 0) < 1;
    const h = r.heard || 0;
    if (h === 0) return true;
    if (h === 1) return (r.warmth || 0) >= 1 || (r.aboardSec || 0) > 150;
    if (h === 2) return !!r.wishDone;
    void def;
    return false;
  }

  event(type, data) {
    for (const p of this.passengers) {
      const r = p.rec, w = p.def.wish;
      if (r.reunion || r.wishDone || (r.heard || 0) < 2 || !w) continue;
      if (w.type !== type) continue;
      if (type === 'recipe' && data !== w.recipe) continue;
      this.fulfil(p);
    }
  }

  fulfil(p) {
    p.rec.wishDone = true;
    audio.play('chime', { gain: 0.5, rate: 1.2 });
    this.game.notify(`${p.def.name} sembra felice. Vorrebbe dirti qualcosa.`, 4000);
    this.game.think(`${p.def.name} sorride.`, 3000, p);
  }

  // ---------- conversazione ----------
  talk(p) {
    const g = this.game, pl = g.player, ui = g.ui;
    const r = p.rec, def = p.def;
    const to = this.stationAt(r.dest);
    let lines;
    if (p.leaving) lines = def.farewell;
    else if (r.reunion) lines = [def.again];
    else lines = def.chapters[r.heard || 0];
    lines = lines.map((l) => l.replace('{to}', to));
    const seat = this.seatOf(r);
    const sitBy = () => {
      if (!p.leaving && p.mode === 'seat') {
        const T = g.train;
        const bench = seat.prop;
        pl.setActivity({ pose: 'sit', car: seat.car, ax: bench.x + 10, ay: FLOOR - 12, face: -1, fps: 1 });
        void T;
      }
      ui.openDialogue(p, lines, () => {
        if (p.leaving) { this.sayGoodbye(p); return; }
        r.heard = (r.heard || 0) + 1;
        const met = this.T.met[r.id] || (this.T.met[r.id] = {});
        met.heard = Math.max(met.heard || 0, r.heard);
        g.persist();
      });
    };
    if (p.mode === 'seat') pl.walkTo(seat.car.x + seat.prop.x + 10, sitBy);
    else pl.walkTo(p.x + (pl.x < p.x ? -14 : 14), () => { pl.face = pl.x < p.x ? 1 : -1; sitBy(); });
  }

  chat(p) {
    const line = pick(p.def.smalltalk);
    this.game.think(line, 6000, p);
    audio.play('mrrp', { gain: 0.15, rate: 1.8 });
  }

  offer(p, recipeId) {
    const g = this.game;
    if (!g.save.pantry[recipeId]) return;
    g.save.pantry[recipeId]--;
    const r = p.rec;
    r.warmth = (r.warmth || 0) + 1;
    audio.play('pour', { gain: 0.3, rate: 1.3 });
    const fav = p.def.fav === recipeId;
    const name = RECIPES[recipeId].name.toLowerCase();
    // beve seduto, poi torna a fare quello che faceva
    const a = p.activity;
    if (a && ['sit', 'read', 'blanket', 'sitBlink'].includes(a.pose)) p.setActivity({ ...a, pose: 'drink', t: 0, duration: 9, onEnd: () => this.sitDown(p, 'sit') });
    g.think(fav ? `${name.charAt(0).toUpperCase() + name.slice(1)}! Il mio preferito. Come lo sapevi?` : pick(['Grazie, che pensiero gentile.', 'Mmm, scalda fino alle dita.', 'Che buono. Grazie davvero.']), 5500, p);
    this.event('recipe', recipeId);
    g.persist();
  }

  sayGoodbye(p) {
    p.saidGoodbye = true;
    this.alight(p);
  }

  actionsFor(p) {
    const out = [];
    const ready = this.chapterReady(p);
    if (p.leaving) out.push({ id: 'talk', label: `Saluta ${p.def.name}` });
    else if (ready) out.push({ id: 'talk', label: (p.rec.heard || 0) === 0 && !p.rec.reunion ? 'Siediti e presentati' : 'Siediti e ascolta' });
    if (!p.leaving) out.push({ id: 'chat', label: 'Due chiacchiere' });
    if (!p.leaving && this.game.hasPantry()) out.push({ id: 'offer', label: 'Offri qualcosa' });
    else if (!p.leaving && !this.game.hasPantry()) out.push({ id: 'hintKitchen', label: 'Prepara qualcosa da offrire' });
    return out;
  }

  // ---------- fermate ----------
  update(dt) {
    const g = this.game, w = g.world;
    if (g.mode === 'menu') return;
    const remaining = this.T.nextStopAt - w.travel;
    if (this.phase === 'run') {
      w.speedOverride = null;
      if (remaining < ANNOUNCE && !this.announced) {
        this.announced = true;
        this.stationName = this.stationAt(this.T.stops);
        this.stationG = this.T.nextStopAt + this.car.x - 46;
        g.notify(`Il treno rallenta: prossima fermata, ${this.stationName}.`, 4200);
        audio.play('whistle', { gain: 0.45, rate: 0.9 });
      }
      if (remaining < BRAKE) {
        this.phase = 'approach';
        this.stationName = this.stationAt(this.T.stops);
        this.stationG = this.T.nextStopAt + this.car.x - 46;
        this.cruise = Math.max(0.5, w.speed);
      }
    } else if (this.phase === 'approach') {
      const k = clamp(remaining / BRAKE, 0, 1);
      w.speedOverride = Math.max(0.1, this.cruise * Math.sqrt(k));
      if (remaining <= 1.5) {
        w.speedOverride = 0;
        w.travel = this.T.nextStopAt;
        this.phase = 'stopped';
        this.stopT = 0;
        this.onArrive();
      }
    } else if (this.phase === 'stopped') {
      w.speedOverride = 0;
      this.stopT += dt;
      const busy = this.passengers.some((p) => p.boarding || (p.leaving && !p.gone));
      if (this.stopT > 18 && !busy) this.depart();
    } else if (this.phase === 'leaving') {
      // riparte dolcemente
      this.accel = Math.min(1, (this.accel || 0) + dt / 10);
      w.speedOverride = this.cruise * this.accel;
      if (this.accel >= 1) { w.speedOverride = null; this.phase = 'run'; }
    }

    // vita a bordo
    for (const p of this.passengers) this._live(p, dt);
    for (const p of this.passengers) p.update(dt);
    this.passengers = this.passengers.filter((p) => !p.gone);
    // chi è sceso resta sul binario e si allontana col paesaggio
    this.left = this.left.filter((f) => f.G - w.travel - g.camX > -60);

    // desiderio dell'aurora: il cielo, di notte, si apre
    if (g.save.settings.weatherMode === 'auto' && w.isNight && w.weatherId !== 'aurora') {
      if (this.passengers.some((p) => p.def.wish && p.def.wish.type === 'aurora' && (p.rec.heard || 0) >= 2 && !p.rec.wishDone)) {
        w.weatherId = 'aurora';
        w.target = { ...w.target, aurora: 1, cloud: 0, snow: 0.05, fog: 0.02, wind: 0.05 };
      }
    }
    // controllo periodico dei desideri legati allo stato del mondo
    this._wishT = (this._wishT || 0) - dt;
    if (this._wishT <= 0) {
      this._wishT = 1;
      const au = w.w.aurora * w.night * (1 - w.w.cloud);
      if (au > 0.35) this.event('aurora');
      if (g.save.settings.musicOn) for (const p of this.passengers) if (p.def.wish && p.def.wish.type === 'music' && audio.trackIndex === p.def.wish.track) this.event('music');
    }
  }

  onArrive() {
    const g = this.game, T = this.T;
    // chi scende qui?
    for (const p of this.passengers) {
      const r = p.rec;
      const wishPending = !r.reunion && (r.heard || 0) >= 2 && !r.wishDone;
      const due = T.stops >= r.dest + (wishPending ? 2 : 0) || T.stops >= r.dest + 2;
      if (due) {
        p.leaving = true;
        p.rec.dest = T.stops;
        g.notify(`${p.def.name} scende a ${this.stationName}. Vai a salutarl${p.def.id === 'ada' || p.def.id === 'marisol' || p.def.id === 'noor' || p.def.id === 'lin' ? 'a' : 'o'}?`, 5000);
        // va verso la porta e aspetta il saluto (o se ne va da solo dopo un po')
        p.stopActivity();
        const door = this.car.x + 22;
        p.walkTo(door, () => { p.face = -1; p.setActivity({ pose: 'stand', car: this.car, ax: 22, ay: FLOOR + 1, face: -1, fps: 1, duration: 40, onEnd: () => { if (!p.saidGoodbye) this.alight(p); } }); });
      }
    }
    // qualcuno sale?
    const seatsFree = [0, 1].filter((s) => !this.passengers.some((p) => p.rec.seat === s && !p.leaving));
    let def = null, reunion = false;
    const unmet = TRAVELERS.filter((t) => !T.met[t.id] && !this.passengers.some((p) => p.def.id === t.id));
    if (seatsFree.length) {
      if (unmet.length && (this.passengers.length === 0 || Math.random() < 0.55)) def = unmet[0];
      else if (!unmet.length && Math.random() < 0.5) {
        const back = TRAVELERS.filter((t) => !this.passengers.some((p) => p.def.id === t.id));
        if (back.length) { def = pick(back); reunion = true; }
      }
    }
    if (def) {
      const rec = { id: def.id, seat: seatsFree[0], from: T.stops, dest: T.stops + (reunion ? 1 + Math.floor(Math.random() * 2) : def.ride), heard: 0, warmth: 0, aboardSec: 0, reunion };
      const p = new Passenger(g, rec);
      p.x = this.car.x - 58;
      p.boarding = true;
      this.passengers.push(p);
      T.aboard.push(rec);
      setTimeout(() => {
        p.walkTo(this.seatOf(rec).x, () => { p.boarding = false; this.sitDown(p, 'sit'); g.think(reunion ? 'Che bello rivedervi!' : 'Buonasera… posso?', 4500, p); }, true);
      }, 2500);
      g.notify(reunion ? `Alla stazione c'è una faccia nota: ${def.name} sale a bordo.` : `Alla stazione di ${this.stationName} sale ${def.name}, ${def.role.toLowerCase()}.`, 4500);
    } else if (!this.passengers.some((p) => p.leaving)) {
      g.notify(`${this.stationName}: nessuno sul binario. Solo neve e una lanterna accesa.`, 4000);
    }
    T.stops++;
    g.persist();
  }

  alight(p) {
    const g = this.game, T = this.T;
    if (p.alighting) return;
    p.alighting = true;
    p.stopActivity();
    const def = p.def, r = p.rec;
    // il dono resta sul treno
    if (!r.reunion && !(T.met[def.id] && T.met[def.id].gift)) this.giveGift(def);
    const met = T.met[def.id] || (T.met[def.id] = {});
    met.heard = Math.max(met.heard || 0, r.heard || 0);
    met.wishDone = met.wishDone || !!r.wishDone;
    met.from = this.stationAt(r.from);
    met.to = this.stationName;
    met.visits = (met.visits || 0) + 1;
    met.leftAt = Date.now();
    if (r.reunion) met.reunions = (met.reunions || 0) + 1;
    T.aboard = T.aboard.filter((x) => x !== r);
    p.walkTo(this.car.x - 54 + Math.random() * 10, () => {
      p.gone = true;
      this.left.push({ p, G: p.x + g.world.travel });
      p.setActivity({ pose: 'stand', car: this.car, ax: 0, ay: FLOOR + 1, face: 1, fps: 1 });
    }, true);
    g.persist();
  }

  giveGift(def) {
    const g = this.game, T = this.T, gift = def.gift;
    T.met[def.id] = { ...(T.met[def.id] || {}), gift: true };
    T.gifts.push({ by: def.id, kind: gift.kind, color: gift.color, label: gift.label });
    if (gift.track !== undefined && !T.unlocked.tracks.includes(gift.track)) T.unlocked.tracks.push(gift.track);
    if (gift.recipe && !T.unlocked.recipes.includes(gift.recipe)) T.unlocked.recipes.push(gift.recipe);
    if (gift.plant && !T.unlocked.plants.includes(gift.plant)) T.unlocked.plants.push(gift.plant);
    if (gift.book && !g.save.library.custom.some((c) => c.id === gift.book.id)) g.save.library.custom.push({ ...gift.book, cat: 'doni', by: def.name, createdAt: Date.now() });
    this.syncUnlocks();
    this.car.dirty = true;
    audio.play('chime', { gain: 0.6 });
    const what = { song: 'un nuovo brano per la radio', book: 'un volume per la biblioteca', recipe: 'una ricetta nuova', seed: 'dei semi per la serra' }[gift.kind] || 'un ricordo';
    setTimeout(() => g.notify(`${def.name} ha lasciato nella vetrina ${gift.label.toLowerCase()}: ${what}.`, 5200), 1500);
  }

  depart() {
    const g = this.game;
    this.phase = 'leaving';
    this.accel = 0;
    this.announced = false;
    this.T.nextStopAt = g.world.travel + STOP_GAP * (0.85 + Math.random() * 0.3);
    audio.play('whistle', { gain: 0.6 });
    for (const f of this.left) g.think(pick(['Buon viaggio!', 'Grazie di tutto!', 'Arrivederci!']), 4000, f.p);
    g.persist();
  }

  // ---------- vita autonoma dei passeggeri ----------
  _live(p, dt) {
    const g = this.game;
    if (p.boarding || p.leaving || p.alighting || p.gone) return;
    p.rec.aboardSec = (p.rec.aboardSec || 0) + dt;
    // pensieri
    p.thinkT -= dt;
    if (p.thinkT <= 0) {
      p.thinkT = rnd(25, 50);
      const car = g.player.car;
      if (car === p.car || Math.abs(g.player.x - p.x) < 300) g.think(pick(p.def.musings), 5500, p);
    }
    if (g.ui && g.ui.dialogueWith === p) return;
    p.timer -= dt;
    if (p.timer > 0) return;
    if (p.mode === 'seat') {
      // una passeggiata tranquilla
      const opts = this._outings(p);
      if (!opts.length) { p.timer = rnd(40, 80); return; }
      const o = pick(opts);
      p.mode = 'out';
      p.timer = rnd(35, 70);
      p.walkTo(o.x, () => { p.face = o.face || p.face; p.setActivity({ ...o.act, car: o.car }); });
    } else {
      p.mode = 'back';
      p.timer = rnd(60, 120);
      p.walkTo(this.seatOf(p.rec).x, () => this.sitDown(p));
    }
  }

  _outings(p) {
    const g = this.game, tr = g.train, pl = g.player;
    const busy = (car, ax) => pl.activity && pl.activity.car === car && Math.abs(pl.activity.ax - ax) < 12;
    const others = (car, ax) => this.passengers.some((q) => q !== p && q.activity && q.activity.car === car && Math.abs(q.activity.ax - ax) < 12);
    const out = [];
    const sal = tr.car('salotto'), loco = tr.car('locomotiva'), lib = tr.car('biblioteca'), osp = this.car;
    const stove = sal.props.find((q) => q.type === 'stove');
    if (stove) { const ax = stove.x + 22; if (!busy(sal, ax) && !others(sal, ax)) out.push({ car: sal, x: sal.x + ax, face: -1, act: { pose: 'warm', ax, ay: FLOOR + 1, face: -1, fps: 3 } }); }
    const arm = sal.props.find((q) => q.type === 'armchair');
    if (arm && !busy(sal, arm.x) && !others(sal, arm.x)) out.push({ car: sal, x: sal.x + arm.x, act: { pose: g.world.isNight ? 'blanket' : 'read', ax: arm.x, ay: FLOOR - 11, face: 1, fps: 1 } });
    const la = loco.props.find((q) => q.type === 'armchair');
    if (la && !busy(loco, la.x) && !others(loco, la.x)) out.push({ car: loco, x: loco.x + la.x, act: { pose: 'sit', ax: la.x, ay: FLOOR - 11, face: 1, fps: 1 } });
    const ra = lib.props.find((q) => q.type === 'armchair');
    if (ra && !busy(lib, ra.x) && !others(lib, ra.x)) out.push({ car: lib, x: lib.x + ra.x, act: { pose: 'read', ax: ra.x, ay: FLOOR - 11, face: 1, fps: 1 } });
    // guardare fuori dal finestrino della propria carrozza
    const win = osp.def.windows[2];
    if (win) { const ax = win.x + win.w / 2; if (!others(osp, ax)) out.push({ car: osp, x: osp.x + ax, act: { pose: 'blink', ax, ay: FLOOR + 1, face: 1, fps: 0.3 } }); }
    return out;
  }

  // ---------- disegno ----------
  drawStation(ctx, camX, railY, world) {
    if (this.stationG === null) return;
    const g = this.game;
    const sx = Math.round(this.stationG - world.travel - camX);
    if (sx < -260 || sx > g.W + 120) { if (this.phase === 'run' && sx < -260) this.stationG = null; return; }
    const amb = world.pal.amb;
    const c = (rgbv) => rgb(mul(rgbv, amb));
    const top = railY - 22;
    // pensilina di legno
    ctx.fillStyle = c([92, 62, 50]); ctx.fillRect(sx - 120, top - 42, 4, 42); ctx.fillRect(sx - 68, top - 42, 4, 42);
    ctx.fillStyle = c([120, 74, 58]); ctx.fillRect(sx - 126, top - 48, 64, 7);
    ctx.fillStyle = c([236, 242, 250]); ctx.fillRect(sx - 128, top - 52, 68, 4);
    ctx.fillStyle = c([70, 48, 40]); ctx.fillRect(sx - 116, top - 41, 48, 2);
    // panchina
    ctx.fillStyle = c([110, 70, 50]); ctx.fillRect(sx - 112, top - 10, 36, 3); ctx.fillRect(sx - 110, top - 7, 2, 7); ctx.fillRect(sx - 80, top - 7, 2, 7); ctx.fillRect(sx - 112, top - 18, 36, 2);
    ctx.fillStyle = c([236, 242, 250]); ctx.fillRect(sx - 112, top - 11, 36, 1);
    // banchina
    ctx.fillStyle = c([120, 116, 128]); ctx.fillRect(sx - 136, top, 150, railY + 2 - top);
    ctx.fillStyle = c([90, 86, 100]); for (let x = sx - 136; x < sx + 14; x += 9) ctx.fillRect(x, top + 2, 1, railY - top);
    ctx.fillStyle = c([236, 242, 250]); ctx.fillRect(sx - 138, top - 2, 154, 3);
    ctx.fillStyle = c([200, 210, 228]); ctx.fillRect(sx - 138, top + 1, 154, 1);
    // cartello con il nome
    const name = this.stationName.toUpperCase();
    const tw = name.length * 4 + 6;
    const bx = sx - 60 - tw / 2;
    ctx.fillStyle = c([60, 44, 40]); ctx.fillRect(bx + 4, top - 66, 2, 66); ctx.fillRect(bx + tw - 6, top - 66, 2, 66);
    ctx.fillStyle = c([40, 56, 96]); ctx.fillRect(bx, top - 76, tw, 11);
    ctx.fillStyle = c([236, 242, 250]); ctx.fillRect(bx - 1, top - 77, tw + 2, 2);
    pixText(ctx, name, bx + 3, top - 73, rgb(mul([245, 238, 220], amb)));
    // lampione con lanterna
    const lx = sx + 4;
    ctx.fillStyle = c([50, 46, 52]); ctx.fillRect(lx, top - 58, 2, 58); ctx.fillRect(lx - 3, top - 60, 8, 2);
    ctx.fillStyle = world.night > 0.3 ? '#ffd27a' : c([230, 220, 190]); ctx.fillRect(lx - 2, top - 58, 6, 6);
    ctx.fillStyle = c([236, 242, 250]); ctx.fillRect(lx - 3, top - 61, 8, 1);
    if (world.night > 0.2) {
      const spr = g.train._lightSprite([255, 200, 120]);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.6 * world.night;
      ctx.drawImage(spr, lx - 28, top - 82, 58, 58);
      ctx.globalAlpha = 0.25 * world.night;
      ctx.drawImage(spr, lx - 40, top - 8, 80, 16);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
  }

  drawLeftBehind(ctx, camX, iy, t) {
    const w = this.game.world;
    for (const f of this.left) {
      const p = f.p;
      p.x = f.G - w.travel;
      const a = p.activity;
      if (a) a.ax = p.x - a.car.x;
      // saluta con la mano mentre il treno si allontana
      if (a && this.phase !== 'stopped') a.pose = Math.floor(t * 2) % 2 ? 'reach' : 'stand';
      p.draw(ctx, camX, iy, t);
    }
  }

  drawPassengers(ctx, camX, iy, t) {
    for (const p of this.passengers) {
      p.draw(ctx, camX, iy, t);
      if (!p.boarding && !p.alighting && this.chapterReady(p) && this.game.mode === 'play') {
        // nuvoletta con i puntini: ha qualcosa da raccontare
        const hp = p.headPos(camX, iy);
        const x = Math.round(hp.x + 4), y = Math.round(hp.y - 6 + Math.sin(t * 3) * 1.2);
        ctx.fillStyle = 'rgba(40,30,40,0.9)'; ctx.fillRect(x - 1, y - 1, 13, 8); ctx.fillRect(x, y - 2, 11, 10);
        ctx.fillStyle = p.leaving ? '#ffd8a0' : '#fbf3e6'; ctx.fillRect(x, y - 1, 11, 8); ctx.fillRect(x + 1, y + 7, 2, 2);
        ctx.fillStyle = '#5a4a5a';
        for (let k = 0; k < 3; k++) if (Math.floor(t * 3) % 4 > k || k === 0) ctx.fillRect(x + 2 + k * 3, y + 3, 2, 2);
      }
    }
  }

  hit(bx, by, camX, iy) {
    for (const p of this.passengers) {
      if (p.boarding || p.alighting || p.gone) continue;
      const hp = p.headPos(camX, iy);
      if (bx > hp.x - 10 && bx < hp.x + 10 && by > hp.y - 6 && by < iy + FLOOR + 2) return p;
    }
    return null;
  }

  nextStopInfo() {
    const g = this.game;
    const rem = Math.max(0, this.T.nextStopAt - g.world.travel);
    const sp = Math.max(0.2, g.world.speedTarget) * 34;
    return { name: this.phase === 'stopped' ? this.stationName : this.stationAt(this.T.stops), minutes: Math.max(1, Math.round(rem / sp / 60)), stopped: this.phase === 'stopped' };
  }
}

void rgba; void hash;
