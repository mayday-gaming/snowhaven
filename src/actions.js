// Interazioni: cosa succede quando si tocca un oggetto, il gatto o il pavimento.

import { audio } from './core/audio.js';
import { PROPS } from './train/props.js';
import { FLOOR, IH } from './train/draw.js';
import { RECIPES } from './data/recipes.js';
import { PLANTS, plantStage, HARVEST_LABELS } from './data/plants.js';
import { clamp } from './core/util.js';
import { thoughtFor } from './data/thoughts.js';

const SEAT_TYPES = ['sofa', 'armchair', 'knitChair', 'seat', 'diningTable'];

export class Actions {
  constructor(game) {
    this.game = game;
    this.sparks = [];
    this.cookTimer = null;
  }

  get ui() { return this.game.ui; }
  get player() { return this.game.player; }

  tapProp(car, p) {
    const T = PROPS[p.type];
    const acts = T.actions(p, this.game);
    if (!acts.length) return;
    const go = (id) => this.run(id, car, p);
    if (acts.length === 1) { go(acts[0].id); return; }
    // il personaggio si avvicina mentre si sceglie
    const sx = this.game.train.standX(car, p);
    if (Math.abs(sx - this.player.x) > 30 && !this.player.activity) this.player.walkTo(sx);
    this.ui.showBubble(car, p, T.label, acts, go);
  }

  tapPassenger(p) {
    const J = this.game.journey;
    const acts = J.actionsFor(p);
    this.ui.showActorBubble(p, `${p.def.name}, ${p.def.role.toLowerCase()}`, acts, (id) => {
      if (id === 'talk') J.talk(p);
      else if (id === 'chat') { this.player.walkTo(p.x + (this.player.x < p.x ? -16 : 16), () => { this.player.face = this.player.x < p.x ? 1 : -1; J.chat(p); }); }
      else if (id === 'offer') this.ui.openOffer(p);
      else if (id === 'hintKitchen') this.game.notify('In cucina puoi preparare un tè o qualcosa di caldo da offrire.');
    });
  }

  tapCat() {
    const cat = this.game.cat;
    this.ui.hideBubble();
    const p = this.player;
    const side = p.x < cat.x ? -1 : 1;
    p.walkTo(cat.x + side * 13, () => {
      p.face = -side;
      const car = p.car;
      const high = cat.elev > 6;
      p.setActivity({ pose: high ? 'reach' : 'pet', car, ax: p.x - car.x, ay: FLOOR + 1, face: -side, duration: 3.2, fps: 5 });
      cat.pet();
      g.think(thoughtFor('pet', g), 3500);
      if (Math.random() < 0.35) setTimeout(() => audio.play('mrrp', { gain: 0.5 }), 600);
    });
  }

  // camminare, poi agire
  approach(car, p, fn) {
    const sx = this.game.train.standX(car, p);
    this.player.walkTo(sx, () => {
      const T = PROPS[p.type];
      this.player.face = car.x + p.x >= this.player.x ? 1 : -1;
      if (T.seat && T.seat.face) this.player.face = T.seat.face;
      fn();
    });
  }

  seatActivity(car, p, pose, extra = {}) {
    const T = PROPS[p.type];
    const s = T.seat || { dx: 0, dy: -11 };
    return { pose, car, ax: p.x + s.dx, ay: FLOOR + s.dy, face: s.face || (p.flip ? -1 : 1), ...extra };
  }

  nearestSeat(car, x) {
    let best = null, bd = 90;
    for (const p of car.props) if (SEAT_TYPES.includes(p.type)) { const d = Math.abs(car.x + p.x - x); if (d < bd) { bd = d; best = p; } }
    return best;
  }

  run(id, car, p) {
    const g = this.game, pl = this.player, ui = this.ui, save = g.save;
    const TH = { blanket: 'blanket', warm: 'warm', stoke: 'warm', knit: 'knit', paint: 'paint', sit: 'sit', bathe: 'bath', nap: 'nap', sleep: 'nap', sleepNight: 'nap', stars: 'stars', potWater: 'garden', waterAll: 'garden', drive: 'drive', consume: 'drink' };
    if (TH[id]) setTimeout(() => { if (pl.activity) g.think(thoughtFor(TH[id], g)); }, 2500);
    const T = PROPS[p.type];
    switch (id) {
      case 'sit': return this.approach(car, p, () => { pl.setActivity(this.seatActivity(car, p, 'sit')); audio.play('cloth', { gain: 0.5 }); });
      case 'blanket': return this.approach(car, p, () => { pl.setActivity(this.seatActivity(car, p, 'blanket', { fps: 1 })); audio.play('cloth', { gain: 0.9 }); g.notify('Una coperta morbida sulle ginocchia. Fuori nevica.'); });
      case 'read': return this.approach(car, p, () => { pl.setActivity(this.seatActivity(car, p, 'read', { fps: 1 })); audio.play('page', { gain: 0.8 }); ui.openLibrary(); });
      case 'stoke': return this.approach(car, p, () => {
        pl.setActivity({ pose: 'warm', car, ax: pl.x - car.x, ay: FLOOR + 1, face: pl.face, duration: 1.6, fps: 5 });
        p.s.stoke = 7;
        g.journey.event('stove');
        audio.play('pop', { gain: 0.8, rate: 0.6 }); audio.play('match', { gain: 0.6, rate: 0.7 });
        for (let i = 0; i < 26; i++) this.sparks.push({ x: car.x + p.x + (Math.random() - 0.5) * 10, y: FLOOR - 20, vx: (Math.random() - 0.5) * 30, vy: -20 - Math.random() * 40, life: 1 + Math.random() });
      });
      case 'warm': return this.approach(car, p, () => { pl.setActivity({ pose: 'warm', car, ax: pl.x - car.x, ay: FLOOR + 1, face: pl.face, fps: 3 }); g.notify('Il calore della stufa sulle mani.'); });
      case 'radioNext': return this.approach(car, p, () => { audio.play('tune', { gain: 0.8 }); if (!save.settings.musicOn) { save.settings.musicOn = true; audio.setMusicOn(true); } audio.nextTrack(2); });
      case 'radioToggle': return this.approach(car, p, () => { save.settings.musicOn = !save.settings.musicOn; audio.play('tune', { gain: 0.6 }); audio.setMusicOn(save.settings.musicOn); g.notify(save.settings.musicOn ? 'La radio si accende.' : 'La radio tace. Restano il vento e le rotaie.'); });
      case 'mixer': return ui.openSettings('audio');
      case 'radioTimer': return ui.openRadioTimer();
      case 'library': return this.approach(car, p, () => { pl.setActivity({ pose: 'reach', car, ax: pl.x - car.x, ay: FLOOR + 1, face: pl.face, duration: 0.9 }); audio.play('page', { gain: 0.7 }); ui.openLibrary(); });
      case 'globe': return this.approach(car, p, () => { audio.play('tick', { gain: 0.5 }); ui.openLibrary('globe'); });
      case 'writeBook': return this.approach(car, p, () => { ui.openLibrary('write'); });
      case 'toggle': {
        p.on = p.on === false;
        if (p.type === 'candle') audio.play(p.on ? 'match' : 'cloth', { gain: 0.6 });
        else audio.play('tick', { gain: 0.9, rate: 0.7 });
        g.train.saveCar(car);
        return;
      }
      case 'time': {
        const h = g.world.hour; const hh = Math.floor(h), mm = Math.floor((h % 1) * 60);
        const part = h < 5 ? 'notte fonda' : h < 12 ? 'mattina' : h < 17 ? 'pomeriggio' : h < 21 ? 'sera' : 'notte';
        g.notify(`Sono le ${hh}:${String(mm).padStart(2, '0')}. È ${part}.`);
        audio.play('chime', { gain: 0.4, rate: 0.8 });
        return;
      }
      case 'look': {
        const pt = p.painting && g.paintingById(p.painting);
        g.notify(pt ? `«${pt.title || 'Senza titolo'}», dipinto a bordo il ${new Date(pt.createdAt).toLocaleDateString('it-IT')}.` : 'Un piccolo paesaggio d\'inverno, dipinto con pazienza.');
        return;
      }
      case 'water': return this.approach(car, p, () => { pl.setActivity({ pose: 'water', car, ax: pl.x - car.x, ay: FLOOR + 1, face: pl.face, duration: 2, fps: 4 }); audio.play('sprinkle', { gain: 0.8 }); });
      case 'sleep': case 'nap': case 'sleepNight': return this.approach(car, p, () => this.sleep(car, p, id));
      case 'diary': return this.approach(car, p, () => { audio.play('page', { gain: 0.7 }); ui.openDiary(); });
      case 'outfit': case 'mirror': return this.approach(car, p, () => ui.openOutfit());
      case 'cook': return this.approach(car, p, () => ui.openKitchen());
      case 'wash': return this.approach(car, p, () => { pl.setActivity({ pose: 'wash', car, ax: pl.x - car.x, ay: FLOOR + 1, face: pl.face, duration: 2.6, fps: 6 }); audio.play('water', { gain: 0.6 }); });
      case 'feedCat': return this.approach(car, p, () => {
        pl.setActivity({ pose: 'pet', car, ax: pl.x - car.x, ay: FLOOR + 1, face: pl.face, duration: 1.6, fps: 4 });
        audio.play('pop', { gain: 0.6 }); audio.play('mrrp', { gain: 0.6, when: 0.8 });
        g.catFed = true; save.cat.fedAt = Date.now();
        const cat = g.cat;
        cat.target = { x: car.x + p.x - 8, y: 0, pose: 'eat', eat: true };
        if (cat.elev > 0) cat.hop = { from: cat.elev, to: 0, t: 0 };
        cat.state = 'walk';
        g.notify(`${save.cat.name} arriva trotterellando.`);
      });
      case 'grow': g.growOn = !g.growOn; audio.play('tick', { gain: 0.8, rate: 0.7 }); return;
      case 'waterAll': return this.approach(car, p, () => {
        pl.setActivity({ pose: 'water', car, ax: pl.x - car.x, ay: FLOOR + 1, face: -1, duration: 2.4, fps: 4 });
        audio.play('sprinkle', { gain: 0.9 });
        let n = 0;
        for (const pot of save.greenhouse.pots) if (pot && pot.plant) { this._waterPot(pot); n++; }
        g.journey.event('garden');
        g.notify(n ? 'Tutte le piante bevono felici.' : 'Non ci sono ancora piante: prova a seminare in un vaso.');
      });
      case 'potPlant': return this.approach(car, p, () => ui.openSeeds(p.slot));
      case 'potWater': return this.approach(car, p, () => {
        pl.setActivity({ pose: 'water', car, ax: pl.x - car.x, ay: FLOOR + 1, face: pl.face, duration: 2, fps: 4 });
        audio.play('sprinkle', { gain: 0.8 });
        this._waterPot(save.greenhouse.pots[p.slot]);
        g.journey.event('garden');
      });
      case 'potLook': {
        const pot = save.greenhouse.pots[p.slot];
        const def = PLANTS[pot.plant];
        const st = plantStage(pot);
        const left = Math.ceil((1 - st) * def.minutes * 60000 / 60000 - (pot.bonus || 0) / 60000 * 0);
        const msg = st >= 1 ? `${def.name}: è nel pieno della sua bellezza.` : st > 0.6 ? `${def.name}: manca poco, ancora circa ${Math.max(1, left)} minuti.` : `${def.name}: cresce piano piano. ${def.note}`;
        g.notify(msg, 4500);
        return;
      }
      case 'potHarvest': return this.approach(car, p, () => {
        const pot = save.greenhouse.pots[p.slot];
        const def = PLANTS[pot.plant];
        pl.setActivity({ pose: 'crouch', car, ax: pl.x - car.x, ay: FLOOR + 1, face: pl.face, duration: 1.4, fps: 4 });
        audio.play('pop', { gain: 0.8 }); audio.play('pop', { gain: 0.6, when: 0.25, rate: 1.2 });
        save.harvest[def.harvest] = (save.harvest[def.harvest] || 0) + def.yield;
        save.stats.harvests++;
        if (def.perennial) { pot.plantedAt = Date.now() - def.minutes * 60000 * 0.55; pot.bonus = 0; }
        else save.greenhouse.pots[p.slot] = null;
        g.notify(`Raccolto: ${def.yield} ${HARVEST_LABELS[def.harvest] || def.harvest}. Li trovi in cucina.`);
      });
      case 'potRemove': {
        save.greenhouse.pots[p.slot] = null;
        audio.play('cloth', { gain: 0.6 });
        return;
      }
      case 'stars': return this.approach(car, p, () => { if (g.world.isNight && g.world.w.cloud < 0.6) g.journey.event('stars'); pl.setActivity({ pose: 'reach', car, ax: pl.x - car.x, ay: FLOOR + 1, face: 1, fps: 2 }); ui.openTelescope(); });
      case 'takeBlanket': return this.approach(car, p, () => {
        audio.play('cloth', { gain: 0.9 });
        const seat = this.nearestSeat(car, car.x + p.x);
        if (seat) this.run('blanket', car, seat);
      });
      case 'fill': return this.approach(car, p, () => {
        pl.setActivity({ pose: 'wash', car, ax: pl.x - car.x, ay: FLOOR + 1, face: -1, duration: 2.5, fps: 5 });
        g.bath.filling = true; g.bath.draining = false;
        audio.play('water', { gain: 0.8 }); audio.play('water', { gain: 0.6, when: 2.8 });
        g.notify('L\'acqua calda riempie la vasca. Il vapore appanna lo specchio.');
      });
      case 'bathe': return this.approach(car, p, () => {
        g.fade = 0.6;
        setTimeout(() => { g.fade = 0; }, 250);
        pl.setActivity({ pose: 'bathe', car, ax: p.x - 4, ay: FLOOR - 13, face: -1, fps: 1, onStop: () => audio.play('water', { gain: 0.4 }) });
        audio.play('bubble', { gain: 0.8 });
        this.bubbleTimer = 0;
      });
      case 'drain': g.bath.draining = true; g.bath.filling = false; audio.play('water', { gain: 0.5, rate: 0.8 }); return;
      case 'paint': return this.approach(car, p, () => { pl.setActivity({ pose: 'paint', car, ax: pl.x - car.x, ay: FLOOR + 1, face: -1, fps: 3 }); ui.openPaint(); });
      case 'knit': return this.approach(car, p, () => { pl.setActivity(this.seatActivity(car, p, 'knit', { fps: 4 })); ui.openKnit(); });
      case 'craft': return this.approach(car, p, () => { if (PROPS[p.type].seat) pl.setActivity(this.seatActivity(car, p, 'knit', { fps: 4 })); else pl.setActivity({ pose: 'cook', car, ax: pl.x - car.x, ay: FLOOR + 1, face: 1, fps: 4 }); ui.openCraft(); });
      case 'memories': return this.approach(car, p, () => ui.openAlbum());
      case 'drive': return this.approach(car, p, () => { const seat = car.props.find((q) => q.type === 'seat'); if (seat) pl.setActivity(this.seatActivity(car, seat, 'drive', { fps: 1 })); ui.openLoco(); });
      case 'whistle': return this.whistle(car, p);
      case 'serve': return ui.openServe(car, p);
      case 'consume': return this.consume(car, p);
      case 'emptyTable': g.notify('Prepara qualcosa in cucina: potrai servirlo qui.'); return;
      default: return;
    }
  }

  whistle(car, p) {
    const g = this.game;
    audio.play('whistle', { gain: 0.9 });
    g.save.world.whistleCount = (g.save.world.whistleCount || 0) + 1;
    // sbuffo di vapore
    const tr = g.train;
    for (let i = 0; i < 14; i++) tr.smoke.push({ x: tr.cars[tr.cars.length - 1].x + tr.cars[tr.cars.length - 1].w + 114 - g.camX + (Math.random() - 0.5) * 6, y: tr.iy + 14, r: 2 + Math.random() * 3, life: 1, vx: -30 - Math.random() * 40, vy: -20 - Math.random() * 20 });
    if (p && p.type === 'bellRope') this.approach(car, p, () => this.player.setActivity({ pose: 'reach', car, ax: this.player.x - car.x, ay: FLOOR + 1, face: 1, duration: 1.2 }));
  }

  _waterPot(pot) {
    if (!pot || !pot.plant) return;
    const def = PLANTS[pot.plant];
    const now = Date.now();
    if (!pot.wateredAt || now - pot.wateredAt > 60000) pot.bonus = (pot.bonus || 0) + def.minutes * 60000 * 0.15;
    pot.wateredAt = now;
  }

  potActions(slot) {
    const pot = this.game.save.greenhouse.pots[slot];
    if (!pot || !pot.plant) return [{ id: 'potPlant', label: 'Pianta un seme' }];
    const def = PLANTS[pot.plant];
    const st = plantStage(pot);
    const out = [];
    if (st >= 1 && def.harvest) out.push({ id: 'potHarvest', label: 'Raccogli' });
    out.push({ id: 'potWater', label: 'Annaffia' }, { id: 'potLook', label: 'Osserva' }, { id: 'potRemove', label: 'Libera il vaso' });
    return out;
  }

  sleep(car, p, kind) {
    const g = this.game, pl = this.player;
    audio.play('cloth', { gain: 0.9 });
    pl.setActivity({ pose: 'sleep', car, ax: p.x - 37 + 16, ay: FLOOR - 22, face: 1, fps: 1 });
    const target = kind === 'sleep' ? 7.5 : kind === 'sleepNight' ? 19 : (g.world.hour + 1.5) % 24;
    const s = g.save.settings;
    g.fadeTo(1, 1.4, () => {
      if (s.clockMode === 'cycle') g.world.hour = target;
      else if (s.clockMode === 'fixed') s.fixedHour = target, g.world.hour = target;
      g.world.palKey = -1;
      if (kind === 'sleep') g.save.stats.nights++;
      g.fadeTo(0, 2.2);
      const msg = s.clockMode === 'real' ? 'Un sonno profondo, cullato dalle rotaie.' : kind === 'sleep' ? 'Buongiorno. La neve ha disegnato nuove forme sul vetro.' : kind === 'sleepNight' ? 'Ti svegli che fuori è già sera. Le lucine sono accese.' : 'Un pisolino breve e dolcissimo.';
      setTimeout(() => g.notify(msg), 1200);
    });
  }

  consume(car, p) {
    const g = this.game, pl = this.player;
    const it = p.served;
    if (!it) return;
    const def = RECIPES[it.id];
    const seat = p.type === 'diningTable' ? p : this.nearestSeat(car, car.x + p.x);
    const done = () => {
      p.served = null;
      g.train.saveCar(car);
      if (def.art === 'cup') g.save.stats.teas++; else g.save.stats.meals++;
      const lines = ['Che buono. Il calore arriva fino alle dita.', 'Un sorso lento, lo sguardo alla neve.', 'Sa di casa.', 'Il gatto annusa l\'aria, incuriosito.'];
      g.notify(lines[Math.floor(Math.random() * lines.length)]);
    };
    if (seat) {
      this.approach(car, seat, () => {
        const a = this.seatActivity(car, seat, 'drink', { duration: 6, fps: 1, onEnd: () => { done(); pl.setActivity(this.seatActivity(car, seat, 'sit')); } });
        pl.setActivity(a);
        audio.play('pour', { gain: 0.3, rate: 1.4 });
      });
    } else {
      this.approach(car, p, () => {
        pl.setActivity({ pose: 'cook', car, ax: pl.x - car.x, ay: FLOOR + 1, face: pl.face, duration: 3, fps: 2, onEnd: done });
      });
    }
  }

  serve(car, p, id) {
    const g = this.game;
    if (!g.save.pantry[id]) return;
    g.save.pantry[id]--;
    if (p.served) g.save.pantry[p.served.id] = (g.save.pantry[p.served.id] || 0) + 1;
    p.served = { id, at: Date.now() };
    g.train.saveCar(car);
    audio.play('pop', { gain: 0.4, rate: 0.8 });
    this.approach(car, p, () => this.player.setActivity({ pose: 'cook', car, ax: this.player.x - car.x, ay: FLOOR + 1, face: this.player.face, duration: 1, fps: 4 }));
  }

  // ---------------- cucina ----------------
  cookStep(recipeId, i, onDone) {
    const g = this.game, k = g.kitchen, pl = this.player;
    const r = RECIPES[recipeId];
    const st = r.steps[i];
    const car = g.train.car('cucina');
    k.active = true;
    if (st.anim === 'kettle' || st.anim === 'water') k.kettle = true;
    if (st.anim === 'pot' || st.anim === 'stir') k.pot = true;
    if (st.anim === 'oven') k.oven = true;
    const counterX = car.x + 58, rangeX = car.x + 114;
    const at = st.anim === 'chop' || st.anim === 'knead' ? counterX : rangeX;
    pl.walkTo(at, () => {
      pl.setActivity({ pose: 'cook', car, ax: pl.x - car.x, ay: FLOOR + 1, face: 1, fps: st.anim === 'knead' ? 6 : 4 });
      audio.play(st.sfx, { gain: st.sfx === 'kettle' ? 0.55 : 0.7 });
      clearTimeout(this.cookTimer);
      this.cookTimer = setTimeout(() => {
        if (st.anim === 'oven') audio.play('ding', { gain: 0.8 });
        k.kettle = st.anim === 'steep' || st.anim === 'stir' ? k.kettle : false;
        if (st.anim !== 'stir' && st.anim !== 'steep') k.pot = false;
        k.oven = false;
        onDone();
      }, st.dur * 1000);
    });
  }

  finishRecipe(recipeId) {
    const g = this.game;
    const r = RECIPES[recipeId];
    g.kitchen = { active: false, kettle: false, pot: false, oven: false };
    g.save.pantry[recipeId] = (g.save.pantry[recipeId] || 0) + 1;
    let bonus = '';
    if (r.bonus && g.save.harvest[r.bonus] > 0) { g.save.harvest[r.bonus]--; bonus = ' Con un ingrediente della tua serra!'; }
    this.player.stopActivity();
    audio.play('chime', { gain: 0.6 });
    return bonus;
  }

  // ---------------- modalità arredamento ----------------
  startEdit(car) {
    const g = this.game;
    g.edit = { car, sel: null, drag: null };
    this.player.stopActivity();
    this.ui.showEditBar(car);
  }
  endEdit() {
    const g = this.game;
    if (!g.edit) return;
    g.train.saveCar(g.edit.car);
    g.edit = null;
    this.ui.hideEditBar();
    g.persist();
  }
  _movable(car) { return car.props.filter((p) => PROPS[p.type] && PROPS[p.type].movable); }
  editDown(d) {
    const g = this.game, e = g.edit;
    const wx = d.x + g.camX, ly = d.y - g.train.iy;
    const car = e.car;
    const lx = wx - car.x;
    let best = null, ba = 1e9;
    for (const p of this._movable(car)) {
      const r = g.train.propRect(p);
      const pad = 4;
      if (lx >= r.x - pad && lx <= r.x + r.w + pad && ly >= r.y - pad && ly <= r.y + Math.max(r.h, 6) + pad) {
        const a = r.w * Math.max(r.h, 4);
        if (a < ba) { ba = a; best = p; }
      }
    }
    e.sel = best;
    e.drag = best ? { x0: best.x, y0: best.y, lx, ly } : null;
    this.ui.updateEditBar();
    if (best) audio.play('tick', { gain: 0.6 });
  }
  editMove(p, d) {
    const g = this.game, e = g.edit;
    if (!e.drag || !e.sel) return;
    const wx = p.x + g.camX, ly = p.y - g.train.iy;
    const lx = wx - e.car.x;
    const T = PROPS[e.sel.type];
    const r = g.train.propRect(e.sel);
    const half = r.w / 2;
    e.sel.x = Math.round(clamp(e.drag.x0 + (lx - e.drag.lx), 8 + half, e.car.w - 8 - half));
    if (T.wall && e.sel.y !== undefined) e.sel.y = Math.round(clamp(e.drag.y0 + (ly - e.drag.ly), 6, 62));
    e.car.dirty = true;
  }
  editUp() {
    const g = this.game, e = g.edit;
    if (e && e.drag && e.sel) { g.train.saveCar(e.car); audio.play('cloth', { gain: 0.4 }); }
    if (e) e.drag = null;
  }

  addDecor(car, item) {
    const g = this.game;
    const center = Math.round(clamp(g.camX + g.W / 2 - car.x, 30, car.w - 30));
    const p = { ...item, x: center };
    p.s = {};
    p._i = car.props.length;
    car.props.push(p);
    g.train.saveCar(car);
    if (g.edit) { g.edit.sel = p; this.ui.updateEditBar(); }
    audio.play('pop', { gain: 0.6 });
    return p;
  }
  removeDecor(car, p) {
    const g = this.game;
    car.props = car.props.filter((q) => q !== p);
    // restituisce all'inventario ciò che era stato creato
    if (p.craft) g.save.crafts[p.craft] = (g.save.crafts[p.craft] || 0) + 1;
    if (p.knitId) { const k = g.save.knits.find((x) => x.id === p.knitId); if (k) k.placed = false; }
    g.train.saveCar(car);
    if (g.edit) { g.edit.sel = null; this.ui.updateEditBar(); }
    audio.play('cloth', { gain: 0.5 });
  }

  // ---------------- aggiornamento e disegno nel mondo ----------------
  update(dt) {
    for (const s of this.sparks) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 30 * dt; s.life -= dt; }
    this.sparks = this.sparks.filter((s) => s.life > 0);
    const pl = this.player;
    if (pl.activity && pl.activity.pose === 'bathe') {
      this.bubbleTimer = (this.bubbleTimer || 0) - dt;
      if (this.bubbleTimer < 0) { audio.play('bubble', { gain: 0.35, rate: 0.8 + Math.random() * 0.4 }); this.bubbleTimer = 3 + Math.random() * 4; }
    }
    if (pl.activity && pl.activity.pose === 'knit' && Math.random() < dt * 3) audio.play('knit', { gain: 0.4, rate: 0.9 + Math.random() * 0.3 });
    if (pl.activity && pl.activity.pose === 'paint' && Math.random() < dt * 1.2) audio.play('brush', { gain: 0.4 });
    if (pl.activity && pl.activity.pose === 'read' && Math.random() < dt * 0.08) audio.play('page', { gain: 0.5 });
  }

  drawWorld(ctx, camX, iy) {
    const g = this.game;
    for (const s of this.sparks) {
      ctx.fillStyle = `rgba(255,${150 + Math.random() * 80 | 0},80,${Math.min(1, s.life)})`;
      ctx.fillRect(Math.round(s.x - camX), Math.round(iy + s.y), 1, 1);
    }
    const e = g.edit;
    if (e) {
      const car = e.car;
      for (const p of this._movable(car)) {
        const r = g.train.propRect(p);
        const x = Math.round(car.x + r.x - camX), y = Math.round(iy + r.y), w = Math.round(r.w), h = Math.max(4, Math.round(r.h));
        const sel = p === e.sel;
        ctx.fillStyle = sel ? 'rgba(255,214,140,0.95)' : 'rgba(255,255,255,0.55)';
        const dash = (x0, y0, len, horiz) => { for (let i = 0; i < len; i += 3) ctx.fillRect(horiz ? x0 + i : x0, horiz ? y0 : y0 + i, horiz ? Math.min(2, len - i) : 1, horiz ? 1 : Math.min(2, len - i)); };
        dash(x - 2, y - 2, w + 4, true); dash(x - 2, y + h + 1, w + 4, true); dash(x - 2, y - 2, h + 4, false); dash(x + w + 1, y - 2, h + 4, false);
        if (sel) { ctx.fillStyle = 'rgba(255,214,140,0.18)'; ctx.fillRect(x - 1, y - 1, w + 2, h + 2); }
      }
    }
    // evidenzia l'oggetto sotto il mouse
    if (g.hover && !e && g.mode === 'play') {
      const car = g.player.car;
      const p = g.hover;
      if (car.props.includes(p)) {
        const r = g.train.propRect(p);
        ctx.fillStyle = 'rgba(255,240,200,0.10)';
        ctx.fillRect(Math.round(car.x + r.x - camX) - 1, Math.round(iy + r.y) - 1, Math.round(r.w) + 2, Math.max(4, Math.round(r.h)) + 2);
      }
    }
    void IH;
  }
}
