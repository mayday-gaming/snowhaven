// Il cuore del gioco: ciclo di aggiornamento, rendering, telecamera, input.

import { load, persist } from './core/save.js';
import { audio } from './core/audio.js';
import { World } from './core/world.js';
import { makeCanvas, clamp, approach } from './core/util.js';
import { Sky } from './render/sky.js';
import { Landscape } from './render/landscape.js';
import { Precip } from './render/snow.js';
import { Train } from './train/train.js';
import { PROPS } from './train/props.js';
import { IH, FLOOR } from './train/draw.js';
import { Player } from './actors/player.js';
import { Cat } from './actors/cat.js';
import { CharacterSprites, CatSprites } from './actors/sprites.js';
import { RECIPES } from './data/recipes.js';
import { PLANTS, plantStage } from './data/plants.js';
import { Actions } from './actions.js';
import { ZenDirector } from './zen.js';
import { Journey } from './journey.js';
import { closePanel, panelOpen, toast } from './ui/dom.js';

export class Game {
  constructor() {
    this.save = load();
    this.canvas = document.getElementById('game');
    this.screen = this.canvas.getContext('2d', { alpha: false });
    this.world = new World(this.save);
    this.sky = new Sky();
    this.land = new Landscape();
    this.precip = new Precip();
    this.train = new Train(this);
    this.charSprites = new CharacterSprites(this.save.settings.character);
    this.catSprites = new CatSprites(this.save.cat.color);
    this.player = new Player(this, this.charSprites);
    this.cat = new Cat(this, this.catSprites);
    this.actions = new Actions(this);
    this.zen = new ZenDirector(this);
    this.journey = new Journey(this);
    this.mode = 'menu'; // menu | play | zen
    this.camX = this.player.x - 200;
    this.menuCam = 0;
    this.exteriorAlpha = 1;
    this.t = 0;
    this.last = performance.now();
    this.kitchen = { active: false, kettle: false, pot: false, oven: false };
    this.bath = { level: 0, filling: false };
    this.catFed = this.save.cat.fedAt > 0;
    this.growOn = true;
    this.currentPainting = null;
    this.paintCache = new Map();
    this.keys = {};
    this.lastJoint = Math.floor(this.world.travel / 54);
    this.fpsAvg = 60;
    this.fade = 0;
    this.lowQuality = this.save.settings.quality === 'low';
    this.vignette = null;
    this.saveTimer = 0;
    this.hover = null;
    this.edit = null; // modalità arredamento
    this.listeners = [];
    this.resize();
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('orientationchange', () => setTimeout(() => this.resize(), 200));
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.persist(); });
    window.addEventListener('pagehide', () => this.persist());
    this._input();
    this._offlineCatchUp();
  }

  resetWith(save) {
    this.save = save;
    persist(save);
    this.world = new World(save);
    this.train = new Train(this);
    this.charSprites.setColors(save.settings.character);
    this.catSprites.setColor(save.cat.color);
    this.player = new Player(this, this.charSprites);
    this.cat = new Cat(this, this.catSprites);
    this.catFed = false;
    this.bath = { level: 0, filling: false };
    this.kitchen = { active: false, kettle: false, pot: false, oven: false };
    this.paintCache.clear();
    this.journey = new Journey(this);
    this.lastJoint = Math.floor(this.world.travel / 54);
    audio.volumes = save.settings.volumes;
    if (this.ui) this.ui.lastCar = null;
  }

  persist() { this.save.playSeconds += 0; persist(this.save); }

  // ritorno dopo un'assenza: le piante sono cresciute, il gatto ti aspetta
  _offlineCatchUp() {
    const away = Date.now() - (this.save.lastSeen || Date.now());
    this.awayMs = away;
  }

  // ---------------- dimensioni e scala pixel ----------------
  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const cw = window.innerWidth, ch = window.innerHeight;
    const devW = Math.round(cw * dpr), devH = Math.round(ch * dpr);
    // telecamera vicina: circa 200 pixel logici in altezza
    let scale = Math.max(1, Math.round(devH / 205));
    scale = Math.max(1, Math.min(scale, Math.floor(devW / 330)));
    this.scale = scale;
    this.W = Math.ceil(devW / scale);
    this.H = Math.ceil(devH / scale);
    this.canvas.width = devW;
    this.canvas.height = devH;
    this.canvas.style.width = cw + 'px';
    this.canvas.style.height = ch + 'px';
    [this.buf, this.bctx] = makeCanvas(this.W, this.H);
    this.screen.imageSmoothingEnabled = false;
    // spazio riservato all'interfaccia in basso: il pavimento resta sempre sopra
    let safeB = 0;
    try {
      const probe = document.getElementById('safeprobe');
      if (probe) safeB = parseFloat(getComputedStyle(probe).paddingBottom) || 0;
    } catch (e) { /* niente */ }
    const reserve = ((safeB + 30) * dpr) / scale;
    this.railY = this.H - Math.max(22, Math.round(this.H * 0.085), Math.round(reserve - 6));
    this.land.setLayout(this.W, this.H, this.railY);
    this._buildVignette();
  }

  _buildVignette() {
    const [c, x] = makeCanvas(this.W, this.H);
    const g = x.createRadialGradient(this.W / 2, this.H * 0.55, this.H * 0.45, this.W / 2, this.H * 0.55, this.W * 0.75);
    g.addColorStop(0, 'rgba(10,8,20,0)');
    g.addColorStop(1, 'rgba(10,8,20,0.38)');
    x.fillStyle = g;
    x.fillRect(0, 0, this.W, this.H);
    this.vignette = c;
  }

  // ---------------- input ----------------
  _input() {
    const cv = this.canvas;
    let down = null;
    const toBuf = (e) => {
      const r = cv.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * this.W, y: ((e.clientY - r.top) / r.height) * this.H };
    };
    cv.addEventListener('pointerdown', (e) => {
      audio.unlock(this.save.settings.volumes, this.save.music.track, this.save.settings.musicOn);
      down = { ...toBuf(e), cx: e.clientX, cy: e.clientY, t: performance.now(), id: e.pointerId };
      if (this.edit) this.actions.editDown(down);
    });
    cv.addEventListener('pointermove', (e) => {
      const p = toBuf(e);
      if (down && this.edit) this.actions.editMove(p, down);
      if (!down && e.pointerType === 'mouse' && this.mode === 'play') this._hover(p);
    });
    const up = (e) => {
      if (!down) return;
      const p = toBuf(e);
      const dx = e.clientX - down.cx, dy = e.clientY - down.cy;
      const dt = performance.now() - down.t;
      const d = down;
      down = null;
      if (this.edit) { this.actions.editUp(p, d); return; }
      if (this.mode === 'zen') { if (Math.hypot(dx, dy) < 12) this.ui.zenTap(); return; }
      if (this.mode !== 'play') return;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4 && dt < 900) {
        this.goCar(dx < 0 ? 1 : -1);
        return;
      }
      if (Math.hypot(dx, dy) < 14) this.tap(p.x, p.y);
    };
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', () => { down = null; });
    window.addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT')) return;
      audio.unlock(this.save.settings.volumes, this.save.music.track, this.save.settings.musicOn);
      this.keys[e.key.toLowerCase()] = true;
      this._key(e);
    });
    window.addEventListener('keyup', (e) => { this.keys[e.key.toLowerCase()] = false; });
  }

  _key(e) {
    const k = e.key.toLowerCase();
    if (k === 'escape') {
      if (this.edit) { this.actions.endEdit(); return; }
      if (panelOpen()) { closePanel(); return; }
      if (this.ui.bubbleOpen()) { this.ui.hideBubble(); return; }
      if (this.mode === 'zen') { this.ui.exitZen(); return; }
      if (this.mode === 'play') { this.ui.openPause(); return; }
    }
    if (this.mode === 'zen') { this.ui.zenTap(); return; }
    if (this.mode !== 'play' || panelOpen()) return;
    if (k === 'e' || k === ' ' || k === 'enter') { e.preventDefault(); this.interactNearest(); }
    if (k === 'z') this.ui.enterZen();
    if (k === 'q' || k === 'pageup') this.goCar(-1);
    if (k === 'pagedown' || k === 'tab') { e.preventDefault(); this.goCar(1); }
    if (k === 'm') this.ui.openSettings('audio');
    if (/^[1-9]$/.test(k)) this.goCarIndex(parseInt(k, 10) - 1);
  }

  _hover(p) {
    const wx = p.x + this.camX;
    const hit = this.train.hitTest(wx, p.y);
    const catHit = this._catHit(p);
    const any = catHit || hit;
    this.canvas.style.cursor = any ? 'pointer' : 'default';
    this.hover = hit ? hit.prop : null;
  }

  _catHit(p) {
    const r = this.cat.rect(this.camX, this.train.iy || 0);
    return p.x >= r.x - 3 && p.x <= r.x + r.w + 3 && p.y >= r.y - 3 && p.y <= r.y + r.h + 3;
  }

  tap(bx, by) {
    this.ui.hideBubble();
    const wx = bx + this.camX;
    const pas = this.journey.hit(bx, by, this.camX, this.train.iy || 0);
    if (pas) { this.actions.tapPassenger(pas); return; }
    if (this._catHit({ x: bx, y: by })) { this.actions.tapCat(); return; }
    const hit = this.train.hitTest(wx, by);
    if (hit) { this.actions.tapProp(hit.car, hit.prop); return; }
    // tocco sul pavimento o sulla parete: cammina lì
    const iy = this.train.iy;
    if (by > iy - 10 && by < iy + IH + 20) {
      this.player.walkTo(wx);
      this.ui.ripple(bx, Math.min(by, iy + FLOOR));
    }
  }

  interactNearest() {
    const car = this.player.car;
    let best = null, bd = 40;
    for (const p of car.props) {
      const T = PROPS[p.type];
      if (!T || !T.actions) continue;
      const d = Math.abs(car.x + p.x - this.player.x);
      if (d < bd) { bd = d; best = p; }
    }
    if (Math.abs(this.cat.x - this.player.x) < 22 && Math.abs(this.cat.x - this.player.x) < bd) { this.actions.tapCat(); return; }
    if (best) this.actions.tapProp(car, best);
  }

  carIndex() { return this.train.cars.indexOf(this.player.car); }
  goCar(dir) { this.goCarIndex(clamp(this.carIndex() + dir, 0, this.train.cars.length - 1)); }
  goCarIndex(i) {
    const car = this.train.cars[i];
    if (!car) return;
    this.ui.hideBubble();
    const cur = this.player.car;
    const spot = car.id === 'locomotiva' ? car.x + 92 : car.x + car.w / 2 + (car.x > cur.x ? -20 : 20);
    this.player.walkTo(spot);
  }

  // ---------------- dati per gli arredi animati ----------------
  paintingById(id) { return this.save.paintings.find((p) => p.id === id); }
  paintingCanvas(p) {
    let c = this.paintCache.get(p.id);
    if (c) return c;
    const [cv, x] = makeCanvas(p.w, p.h);
    const pal = p.palette;
    for (let i = 0; i < p.data.length; i++) {
      const ci = parseInt(p.data[i], 36);
      x.fillStyle = pal[ci] || '#f2ece0';
      x.fillRect(i % p.w, Math.floor(i / p.w), 1, 1);
    }
    this.paintCache.set(p.id, cv);
    return cv;
  }
  recipeVerb(id) { return (RECIPES[id] && RECIPES[id].verb) || 'Gusta'; }
  hasPantry() { return Object.values(this.save.pantry).some((n) => n > 0); }
  potActions(slot) { return this.actions.potActions(slot); }

  pots() {
    const out = [];
    const now = Date.now();
    for (let i = 0; i < 7; i++) {
      const pot = this.save.greenhouse.pots[i];
      if (!pot || !pot.plant) { out.push(null); continue; }
      out.push({ ...pot, plantDef: PLANTS[pot.plant], stage: plantStage(pot, now) });
    }
    return out;
  }

  // ---------------- ciclo ----------------
  start() {
    const loop = (now) => {
      const dt = Math.min(0.05, (now - this.last) / 1000);
      this.last = now;
      this.update(dt);
      this.render(dt);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  update(dt) {
    this.t += dt;
    this.fpsAvg = this.fpsAvg * 0.97 + (1 / Math.max(dt, 0.001)) * 0.03;
    if (this.save.settings.quality === 'auto') {
      if (this.fpsAvg < 40 && this.t > 5) this.lowQuality = true;
      else if (this.fpsAvg > 57) this.lowQuality = false;
    } else this.lowQuality = this.save.settings.quality === 'low';
    this.world.quality = this.lowQuality ? 'low' : 'high';
    this.world.update(dt);
    if (this.mode !== 'menu') this.save.playSeconds += dt;

    // tastiera: camminare tenendo premuto
    if (this.mode === 'play' && !panelOpen() && !this.edit) {
      const l = this.keys.a || this.keys.arrowleft, r = this.keys.d || this.keys.arrowright;
      if (l || r) { this.player.walkTo(this.player.x + (r ? 30 : -30)); }
    }
    this.zen.update(dt);
    this.journey.update(dt);
    this.player.update(dt);
    this.cat.update(dt);
    this.precip.update(dt, this.W, this.H, this.world);

    // giunti delle rotaie: colpo ritmico + sobbalzo
    const joint = Math.floor(this.world.travel / 54);
    if (joint !== this.lastJoint) {
      this.lastJoint = joint;
      if (this.world.speed > 0.05) {
        audio.play('clack', { ch: 'rails', gain: 0.5, rate: 0.9 + Math.random() * 0.15 });
        setTimeout(() => audio.play('clack', { ch: 'rails', gain: 0.38, rate: 0.88 + Math.random() * 0.1 }), 110 / Math.max(0.4, this.world.speed));
        this.bobT = 0.12;
      }
    }
    this.bobT = Math.max(0, (this.bobT || 0) - dt);
    this.train.bob = this.bobT > 0 ? 1 : 0;

    // stufa: il volume del fuoco dipende dalla vicinanza
    let fire = 0;
    for (const id of ['salotto', 'locomotiva']) {
      const car = this.train.car(id);
      const p = car.props.find((q) => PROPS[q.type] && PROPS[q.type].fire);
      if (!p) continue;
      const d = Math.abs(car.x + p.x - (this.mode === 'menu' ? this.camX + this.W / 2 : this.player.x));
      fire = Math.max(fire, clamp(1 - d / 260, 0, 1));
      if (p.s && p.s.stoke > 0) p.s.stoke -= dt;
    }
    const pano = this.player.car.id === 'locomotiva' ? 1.25 : 1;
    const env = this.world.env();
    audio.updateAmbience({ ...env, wind: env.wind * pano, fire: fire * 0.9 }, dt);

    // vasca
    if (this.bath.filling) { this.bath.level = Math.min(1, this.bath.level + dt / 3); if (this.bath.level >= 1) this.bath.filling = false; }
    if (this.bath.draining) { this.bath.level = Math.max(0, this.bath.level - dt / 3); if (this.bath.level <= 0) this.bath.draining = false; }

    // dissolvenze
    if (this._fade) {
      const f = this._fade;
      f.t += dt;
      const k = Math.min(1, f.t / f.dur);
      this.fade = f.from + (f.to - f.from) * k * k * (3 - 2 * k);
      if (k >= 1) { this._fade = null; if (f.cb) f.cb(); }
    }
    // rivelazione "casa delle bambole"
    if (this.mode !== 'menu') this.exteriorAlpha = Math.max(0, this.exteriorAlpha - dt / 1.6);
    else this.exteriorAlpha = Math.min(1, this.exteriorAlpha + dt / 1.2);

    // telecamera
    this._camera(dt);
    this.actions.update(dt);

    // timer della radio
    const rt = this.radioTimer;
    if (rt) {
      const left = rt.endsAt - Date.now();
      if (rt.kind === 'sleep' && left < 120000) audio.setMusicDuck(Math.max(0, left / 120000));
      if (left <= 0) {
        this.radioTimer = null;
        if (rt.kind === 'study') { audio.play('ding', { gain: 0.7 }); audio.play('chime', { gain: 0.5, when: 0.6 }); this.notify(`${rt.min} minuti di concentrazione. Che ne dici di una pausa, e di un tè?`, 6000); }
        else { this.save.settings.musicOn = false; audio.setMusicOn(false); audio.setMusicDuck(1); }
      }
    }
    this.saveTimer += dt;
    if (this.saveTimer > 8) { this.saveTimer = 0; if (this.mode !== 'menu') this.persist(); }
  }

  _camera(dt) {
    let target;
    const W = this.W;
    if (this.mode === 'menu') {
      // carrellata lenta lungo il treno, dalla locomotiva alla coda
      this.menuCam += dt * 9;
      const span = this.train.length + 120 - W * 0.2;
      const x = this.train.length + 150 - W - (this.menuCam % span);
      target = x;
      this.camX = approach(this.camX, target, 2, dt);
      return;
    }
    const p = this.player;
    const car = p.activity ? p.activity.car : p.car;
    // durante la fermata la telecamera mostra la stazione
    if (this.journey && (this.journey.phase === 'stopped' || this.journey.phase === 'approach') && car.id === 'ospiti' && !this.edit) {
      target = car.x - 150;
      this.camX = approach(this.camX, target, 1.6, dt);
      return;
    }
    const extra = car.def.loco ? 150 : 0;
    const cw = car.w + extra;
    if (cw + 40 <= W) target = car.x + cw / 2 - W / 2;
    else {
      const px = p.activity ? car.x + p.activity.ax : p.x;
      target = clamp(px - W / 2, car.x - 20, car.x + cw + 20 - W);
    }
    this.camX = approach(this.camX, target, this.mode === 'zen' ? 1.4 : this.camFast ? 6 : 3.2, dt);
  }

  // ---------------- rendering ----------------
  render(dt) {
    const ctx = this.bctx, W = this.W, H = this.H;
    const camX = Math.round(this.camX);
    const world = this.world;
    this.sky.draw(ctx, W, H, world, camX, dt);
    this.land.drawBack(ctx, world, camX, dt);
    this.precip.drawFar(ctx, world);
    this.land.drawGround(ctx, world, camX, this.railY, H);
    this.journey.drawStation(ctx, camX, this.railY, world);
    const g = this._dynState();
    this.train.draw(ctx, {
      W, H, camX, railY: this.railY, world, t: this.t, g, dt,
      exteriorAlpha: this.exteriorAlpha,
      drawActors: (c, iy) => {
        if (this.mode !== 'menu' || this.exteriorAlpha < 1) {
          this.journey.drawLeftBehind(c, camX, iy, this.t);
          this.cat.draw(c, camX, iy, this.t);
          this.journey.drawPassengers(c, camX, iy, this.t);
          this.player.draw(c, camX, iy, this.t);
          this.actions.drawWorld(c, camX, iy);
        }
      },
    });
    // neve vicina: solo fuori dagli interni
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    if (this.exteriorAlpha < 0.5) {
      const iy = this.train.iy;
      for (const car of this.train.cars) {
        const sx = Math.round(car.x - camX);
        if (sx > W || sx + car.w < 0) continue;
        ctx.rect(sx + car.w + 12, iy, -(car.w + 24), IH);
      }
    }
    ctx.clip('evenodd');
    this.precip.drawNear(ctx, world);
    ctx.restore();
    this.land.drawFront(ctx, world, camX, this.railY, H);
    // tormenta: velo bianco
    if (world.w.fog > 0.25) { ctx.fillStyle = `rgba(220,228,240,${(world.w.fog - 0.25) * 0.25})`; ctx.fillRect(0, 0, W, H); }
    ctx.drawImage(this.vignette, 0, 0);
    // dissolvenza di transizione
    if (this.fade > 0) { ctx.fillStyle = `rgba(8,10,22,${this.fade})`; ctx.fillRect(0, 0, W, H); }
    this.screen.drawImage(this.buf, 0, 0, W * this.scale, H * this.scale);
    this.ui.frame(dt);
  }

  _dynState() {
    return {
      t: this.t,
      hour: this.world.hour,
      sway: 0.4 + this.world.speed * 0.5,
      speed: this.world.speed,
      musicOn: this.save.settings.musicOn,
      track: audio.trackIndex,
      kitchen: this.kitchen,
      bath: this.bath,
      pots: this.pots(),
      growOn: this.growOn && this.save.world.lights !== false,
      catFed: this.catFed,
      currentPainting: this.currentPainting,
      recipes: RECIPES,
      lightsOn: this.save.world.lights !== false,
    };
  }

  // coordinate schermo (CSS) di un punto del buffer
  toScreen(bx, by) {
    const r = this.canvas.getBoundingClientRect();
    return { x: r.left + (bx / this.W) * r.width, y: r.top + (by / this.H) * r.height };
  }

  propScreenPos(car, p) {
    const r = this.train.propRect(p);
    return this.toScreen(car.x + r.x + r.w / 2 - this.camX, (this.train.iy || 0) + r.y);
  }

  notify(text, ms) { toast(text, ms); }

  think(text, ms = 6500, actor = null) { if (this.ui) this.ui.think(text, ms, actor || this.player); }

  fadeTo(target, dur, cb) { this._fade = { from: this.fade || 0, to: target, t: 0, dur, cb }; }
}
