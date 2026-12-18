// Snowhaven, città su rotaie: ciclo, telecamera con zoom e trascinamento,
// input, recupero del tempo trascorso a gioco chiuso, rendering.

import { load, persist } from './core/save.js';
import { audio } from './core/audio.js';
import { World } from './core/world.js';
import { makeCanvas, clamp, approach, mul, rgb } from './core/util.js';
import { Sky } from './render/sky.js';
import { Landscape } from './render/landscape.js';
import { Precip } from './render/snow.js';
import { City } from './sim/city.js';
import { ROOMS, RES } from './sim/data.js';
import { CityView, G } from './city/view.js';
import { Agents } from './city/agents.js';
import { Stations } from './city/stations.js';
import { Goals } from './sim/goals.js';
import { pixText } from './train/train.js';
import { closePanel, panelOpen, modalOpen, toast } from './ui/dom.js';

export class Game {
  constructor() {
    this.save = load();
    this.canvas = document.getElementById('game');
    this.screen = this.canvas.getContext('2d', { alpha: false });
    this.mode = 'menu';
    this.t = 0;
    this.last = performance.now();
    this.fade = 0;
    this.build = false;
    this.selected = null;
    this.keys = {};
    this.zoomIdx = null;
    this.panY = 0;
    this.camX = 0;
    this.camTargetX = null;
    this.saveTimer = 0;
    this.fpsAvg = 60;
    this.sky = new Sky();
    this.land = new Landscape();
    this.precip = new Precip();
    this._init();
    this.resize();
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('orientationchange', () => setTimeout(() => this.resize(), 200));
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.persist(); else this.resumeFromBackground(); });
    window.addEventListener('pagehide', () => this.persist());
    this._input();
  }

  _init() {
    this.world = new World(this.save);
    this.city = new City(this.save);
    this.view = new CityView(this);
    this.stations = new Stations(this);
    this.story = this.stations;
    this.agents = new Agents(this);
    this.goals = new Goals(this.city);
    this.lastHour = this.world.hour;
    this.lastJoint = Math.floor(this.world.travel / 54);
    this._catchUp();
    this.city.on((type, text) => { if (type === 'log' && this.ui) this.ui.onLog(text); });
  }

  resetWith(save) {
    this.save = save;
    persist(save);
    this._init();
    this.resize();
  }

  persist() {
    if (this.city) this.city.c.lastTick = Date.now();
    persist(this.save);
  }

  // ---------- tempo trascorso a gioco chiuso ----------
  _catchUp() {
    const c = this.city.c;
    const away = Math.max(0, (Date.now() - (c.lastTick || Date.now())) / 1000);
    c.lastTick = Date.now();
    if (away < 20) { this.away = null; return; }
    const s = this.save.settings;
    const h0 = this.world.hour;
    const dayLen = s.dayMinutes * 60;
    const capped = Math.min(away, 72 * 3600);
    const hourAt = (t) => (s.clockMode === 'cycle' ? (h0 + (t * 24) / dayLen) % 24 : h0);
    const made = this.city.catchUp(capped, hourAt);
    if (s.clockMode === 'cycle') this.world.hour = hourAt(capped);
    this.world.travel += capped * 34 * Math.max(0.2, this.world.speedTarget);
    const stops = this.stations.offline();
    this.city.c.day += Math.floor(capped / dayLen);
    this.away = { seconds: away, made, stops };
  }

  resumeFromBackground() {
    if (!this.city || this.mode === 'menu') return;
    if (Date.now() - this.city.c.lastTick > 60000) { this._catchUp(); if (this.away && this.ui) this.ui.showAway(this.away); }
  }

  // ---------- scala e zoom ----------
  zoomLevels() {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const devH = Math.round(window.innerHeight * dpr), devW = Math.round(window.innerWidth * dpr);
    const close = Math.max(1, Math.min(Math.round(devH / 200), Math.floor(devW / 300)));
    const far = Math.max(1, Math.round(devH / 620));
    const out = [];
    for (let s = far; s <= close; s++) out.push(s);
    return { list: out, dpr, devW, devH };
  }

  resize(focus) {
    const { list, dpr, devW, devH } = this.zoomLevels();
    this.zoomList = list;
    if (this.zoomIdx === null || this.zoomIdx >= list.length) {
      const i = list.findIndex((s) => devH / s <= 360);
      this.zoomIdx = i === -1 ? list.length - 1 : i;
    }
    const oldW = this.W;
    this.scale = list[this.zoomIdx];
    this.W = Math.ceil(devW / this.scale);
    this.H = Math.ceil(devH / this.scale);
    this.canvas.width = devW; this.canvas.height = devH;
    this.canvas.style.width = window.innerWidth + 'px'; this.canvas.style.height = window.innerHeight + 'px';
    [this.buf, this.bctx] = makeCanvas(this.W, this.H);
    this.screen.imageSmoothingEnabled = false;
    let safeB = 0;
    try { const p = document.getElementById('safeprobe'); if (p) safeB = parseFloat(getComputedStyle(p).paddingBottom) || 0; } catch (e) { /* niente */ }
    this.railBase = this.H - Math.max(14, Math.round(((safeB + 42) * dpr) / this.scale));
    this.land.setLayout(this.W, this.H, this.railBase);
    this._buildVignette();
    if (focus && oldW) {
      // il punto sotto le dita resta fermo
      const fx = focus.cx / window.innerWidth;
      const worldX = this.camX + fx * oldW;
      this.camX = worldX - fx * this.W;
    }
    this._clampCam();
  }

  setZoom(idx, focus) {
    idx = clamp(idx, 0, this.zoomList.length - 1);
    if (idx === this.zoomIdx) return;
    this.zoomIdx = idx;
    this.resize(focus || { cx: window.innerWidth / 2 });
    if (this.ui) this.ui.zoomChanged();
  }

  maxPan() { return Math.max(0, this.view.height() + 26 - this.railBase); }
  _clampCam() {
    if (!this.view) return;
    const minX = -160, maxX = Math.max(minX, this.view.length - this.W + 20);
    this.camX = clamp(this.camX, minX, maxX);
    this.panY = clamp(this.panY, 0, this.maxPan());
  }

  _buildVignette() {
    const [c, x] = makeCanvas(this.W, this.H);
    const g = x.createRadialGradient(this.W / 2, this.H * 0.55, this.H * 0.45, this.W / 2, this.H * 0.55, this.W * 0.75);
    g.addColorStop(0, 'rgba(10,8,20,0)'); g.addColorStop(1, 'rgba(10,8,20,0.32)');
    x.fillStyle = g; x.fillRect(0, 0, this.W, this.H);
    this.vignette = c;
  }

  // ---------- input ----------
  _input() {
    const cv = this.canvas;
    const pts = new Map();
    let drag = null, pinch = null;
    const toBuf = (e) => { const r = cv.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * this.W, y: ((e.clientY - r.top) / r.height) * this.H }; };
    const unlock = () => audio.unlock(this.save.settings.volumes, this.save.music.track, this.save.settings.musicOn);
    // niente zoom della pagina su iOS: lo zoom è quello del gioco
    for (const ev of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(ev, (e) => e.preventDefault(), { passive: false });
    cv.addEventListener('pointerdown', (e) => {
      unlock();
      try { cv.setPointerCapture(e.pointerId); } catch (err) { /* niente */ }
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      this.vel = { x: 0, y: 0 };
      this._dragging = true;
      this.camTargetX = null;
      if (pts.size === 1) drag = { x: e.clientX, y: e.clientY, camX: this.camX, panY: this.panY, moved: false, t0: performance.now(), lx: e.clientX, ly: e.clientY, lt: performance.now() };
      if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), idx: this.zoomIdx }; drag = null; }
    });
    cv.addEventListener('pointermove', (e) => {
      if (!pts.has(e.pointerId)) { if (e.pointerType === 'mouse' && this.mode === 'play') this._hover(toBuf(e)); return; }
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && pts.size >= 2) {
        const [a, b] = [...pts.values()];
        const steps = Math.round(Math.log(Math.hypot(a.x - b.x, a.y - b.y) / pinch.d) / Math.log(1.3));
        this.setZoom(pinch.idx + steps, { cx: (a.x + b.x) / 2 });
        return;
      }
      if (drag) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (!drag.moved && Math.hypot(dx, dy) > 12) { drag.moved = true; drag.x = e.clientX; drag.y = e.clientY; drag.camX = this.camX; drag.panY = this.panY; }
        if (drag.moved && this.mode === 'play') {
          document.body.classList.add('dragging');
          const k = this.W / window.innerWidth;
          const now = performance.now(), dt = Math.max(1, now - drag.lt);
          // velocità per l'inerzia, in pixel del gioco al secondo
          this.vel = { x: -((e.clientX - drag.lx) * k) / dt * 1000 * 0.6 + this.vel.x * 0.4, y: ((e.clientY - drag.ly) * k) / dt * 1000 * 0.6 + this.vel.y * 0.4 };
          drag.lx = e.clientX; drag.ly = e.clientY; drag.lt = now;
          this.camX = drag.camX - (e.clientX - drag.x) * k;
          this.panY = drag.panY + (e.clientY - drag.y) * k;
          this._clampCam();
        }
      }
    });
    const up = (e) => {
      const had = pts.delete(e.pointerId);
      if (pts.size < 2) pinch = null;
      if (!had) return;
      if (drag && !drag.moved && pts.size === 0 && performance.now() - drag.t0 < 600) {
        if (this.mode === 'zen') this.ui.zenTap();
        else if (this.mode === 'play') this.tap(toBuf(e));
      }
      if (drag && drag.moved && performance.now() - drag.lt > 80) this.vel = { x: 0, y: 0 };
      if (pts.size === 0) { drag = null; this._dragging = false; document.body.classList.remove('dragging'); }
    };
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', (e) => { pts.delete(e.pointerId); drag = null; pinch = null; this._dragging = false; });
    cv.addEventListener('wheel', (e) => {
      if (this.mode !== 'play') return;
      e.preventDefault();
      if (e.ctrlKey || Math.abs(e.deltaY) > Math.abs(e.deltaX) * 1.5) {
        this._wheelAcc = (this._wheelAcc || 0) + e.deltaY;
        if (Math.abs(this._wheelAcc) > 60) { this.setZoom(this.zoomIdx + (this._wheelAcc < 0 ? 1 : -1), { cx: e.clientX }); this._wheelAcc = 0; }
      } else { this.camX += e.deltaX * (this.W / window.innerWidth); this.camTargetX = null; this._clampCam(); }
    }, { passive: false });
    window.addEventListener('keydown', (e) => {
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      unlock();
      const k = e.key.toLowerCase();
      this.keys[k] = true;
      if (k === 'escape') {
        if (panelOpen()) { closePanel(); return; }
        if (this.build) { this.ui.toggleBuild(false); return; }
        if (this.mode === 'zen') { this.ui.exitZen(); return; }
        if (this.mode === 'play') { this.ui.openPause(); return; }
      }
      if (this.mode === 'zen') { this.ui.zenTap(); return; }
      if (this.mode !== 'play' || modalOpen()) return;
      if (k === '+' || k === '=') this.setZoom(this.zoomIdx + 1);
      if (k === '-' || k === '_') this.setZoom(this.zoomIdx - 1);
      if (k === 'b') this.ui.toggleBuild();
      if (k === 'z') this.ui.enterZen();
      if (k === 'r') this.ui.openResidents();
      if (k === 'c') this.ui.collectAll();
      if (k === 's' && this.city.c.station) this.ui.openStation();
    });
    window.addEventListener('keyup', (e) => { this.keys[e.key.toLowerCase()] = false; });
  }

  _hover(p) {
    const wx = p.x + this.camX, wy = p.y - this.rail;
    const a = this.agents.hit(wx, wy);
    const h = this.view.hit(wx, wy);
    this.canvas.style.cursor = a || (h && (h.kind === 'room' || h.kind === 'empty' || h.kind === 'loco' || this.build)) ? 'pointer' : 'grab';
  }

  get rail() { return this.railBase + Math.round(this.panY); }

  tap(p) {
    const wx = p.x + this.camX, wy = p.y - this.rail;
    const ui = this.ui;
    const h = this.view.hit(wx, wy);
    const stocked = h && h.kind === 'room' && ROOMS[h.room.type].out && h.room.stock >= 1;
    if (!this.build && !stocked && this.zoomIdx === this.zoomList.length - 1) {
      const a = this.agents.hit(wx, wy);
      if (a) { ui.openResident(a.res); return; }
    }
    if (!h) { this.selected = null; return; }
    if (h.kind === 'room') {
      const room = h.room;
      const T = ROOMS[room.type];
      if (!this.build && T.out && room.stock >= 1) {
        const got = this.city.collect(room);
        const rr = this.view.roomRect(room);
        if (got) {
          this.view.floatText(rr.x + rr.w / 2, rr.y + 10, `+${got} ${RES[T.out].label.toUpperCase()}`, '#fff0c8');
          audio.play('pop', { gain: 0.7, rate: 0.9 + Math.random() * 0.2 });
        } else toast(`Il magazzino è pieno di ${RES[T.out].label.toLowerCase()}: costruisci o migliora un magazzino.`);
        this.selected = room;
        return;
      }
      this.selected = room;
      ui.openRoom(room);
      this.focusRoom(room);
      return;
    }
    if (h.kind === 'empty') { ui.openBuild(h.car, h.floor, h.slot); this.camTargetX = this.view.slotX(h.car, h.slot) + 40 - this.W * 0.24; return; }
    if (h.kind === 'roof' && this.build) { ui.confirmFloor(h.car); return; }
    if (h.kind === 'rear' && this.build) { ui.confirmCar(); return; }
    if (h.kind === 'loco') { ui.openLoco(); return; }
  }

  focusRoom(room) {
    const rr = this.view.roomRect(room);
    const visW = document.body.classList.contains('side-open') || this._sideSoon ? this.W * (1 - Math.min(400, window.innerWidth * 0.52) / window.innerWidth) : this.W;
    this.camTargetX = rr.x + rr.w / 2 - visW / 2;
    this.selected = room;
  }

  // ---------- ciclo ----------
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
    const q = this.save.settings.quality;
    this.world.quality = q === 'low' || (q === 'auto' && this.fpsAvg < 40 && this.t > 5) ? 'low' : 'high';
    this.world.update(dt);
    const hour = this.world.hour;
    if (hour < this.lastHour - 12) this.city.c.day++;
    const crossed = (h) => this.lastHour < h && hour >= h;
    if (crossed(12.3) || crossed(19.5)) { if (this.city.meal() && this.ui) this.ui.onMeal(); }
    this.lastHour = hour;
    this.city.tick(dt, hour, this.world);
    if (this.mode !== 'menu') this.save.playSeconds += dt;
    this._moodT = (this._moodT || 0) + dt;
    if (this._moodT > 2) {
      const au = this.world.w.aurora * this.world.night * (1 - this.world.w.cloud) > 0.35;
      this.city.updateMoods(this._moodT, { aurora: au });
      this._moodT = 0;
    }
    this.agents.update(dt, hour);
    this.stations.update(dt);
    this.precip.update(dt, this.W, this.H, this.world);
    const joint = Math.floor(this.world.travel / 54);
    if (joint !== this.lastJoint) {
      this.lastJoint = joint;
      if (this.world.speed > 0.05) {
        audio.play('clack', { ch: 'rails', gain: 0.45, rate: 0.9 + Math.random() * 0.15 });
        setTimeout(() => audio.play('clack', { ch: 'rails', gain: 0.34, rate: 0.88 + Math.random() * 0.1 }), 110 / Math.max(0.4, this.world.speed));
      }
    }
    audio.updateAmbience({ ...this.world.env(), fire: 0.3 }, dt);
    if (this.mode === 'play') this.agents.footsteps(this.camX, this.W);
    const rt = this.radioTimer;
    if (rt) {
      const left = rt.endsAt - Date.now();
      if (rt.kind === 'sleep' && left < 120000) audio.setMusicDuck(Math.max(0, left / 120000));
      if (left <= 0) {
        this.radioTimer = null;
        if (rt.kind === 'study') { audio.play('ding', { gain: 0.7 }); this.notify(`${rt.min} minuti di concentrazione. Una pausa?`, 6000); }
        else { this.save.settings.musicOn = false; audio.setMusicOn(false); audio.setMusicDuck(1); }
      }
    }
    if (this._fade) {
      const f = this._fade; f.t += dt;
      const k = Math.min(1, f.t / f.dur);
      this.fade = f.from + (f.to - f.from) * k * k * (3 - 2 * k);
      if (k >= 1) { this._fade = null; if (f.cb) f.cb(); }
    }
    this._camera(dt);
    this.saveTimer += dt;
    if (this.saveTimer > 8) { this.saveTimer = 0; if (this.mode !== 'menu') this.persist(); }
  }

  _camera(dt) {
    if (this.mode === 'menu' || this.mode === 'zen') {
      this.zenCam = (this.zenCam || 0) + dt * 8;
      const span = Math.max(1, this.view.length - this.W + 150);
      const k = this.zenCam % (span * 2);
      const target = (k < span ? k : span * 2 - k) - 140;
      this.camX = approach(this.camX, target, 1, dt);
      this.panY = approach(this.panY, this.maxPan() * 0.5, 1, dt);
      return;
    }
    if (this.vel && (Math.abs(this.vel.x) > 2 || Math.abs(this.vel.y) > 2) && !this._dragging) {
      this.camX += this.vel.x * dt; this.panY += this.vel.y * dt;
      const k = Math.exp(-dt * 4.5);
      this.vel.x *= k; this.vel.y *= k;
    }
    if (this.camTargetX !== null) {
      this.camX = approach(this.camX, this.camTargetX, 5, dt);
      if (Math.abs(this.camX - this.camTargetX) < 0.5) this.camTargetX = null;
    }
    const k = this.keys;
    if (k.arrowleft || k.a) this.camX -= dt * 260;
    if (k.arrowright || k.d) this.camX += dt * 260;
    if (k.arrowup || k.w) this.panY += dt * 200;
    if (k.arrowdown) this.panY -= dt * 200;
    this._clampCam();
  }

  dynState() {
    return {
      t: this.t, hour: this.world.hour, sway: 0.4 + this.world.speed * 0.5, speed: this.world.speed,
      musicOn: this.save.settings.musicOn, track: audio.trackIndex, pots: [], recipes: {},
      fairy: { on: true, colors: ['#ffd27a', '#ffc060', '#ffe0a0'] }, lightsOn: true, catFed: false,
    };
  }

  // banchina della stazione, davanti alla locomotiva
  drawPlatform(ctx, sx, rail, world, name) {
    const amb = world.pal.amb;
    const c = (v) => rgb(mul(v, amb));
    const top = rail - 22;
    ctx.fillStyle = c([92, 62, 50]); ctx.fillRect(sx - 120, top - 42, 4, 42); ctx.fillRect(sx - 68, top - 42, 4, 42);
    ctx.fillStyle = c([120, 74, 58]); ctx.fillRect(sx - 126, top - 48, 64, 7);
    ctx.fillStyle = c([236, 242, 250]); ctx.fillRect(sx - 128, top - 52, 68, 4);
    ctx.fillStyle = c([110, 70, 50]); ctx.fillRect(sx - 112, top - 10, 36, 3); ctx.fillRect(sx - 110, top - 7, 2, 7); ctx.fillRect(sx - 80, top - 7, 2, 7);
    ctx.fillStyle = c([120, 116, 128]); ctx.fillRect(sx - 136, top, 150, rail + 2 - top);
    ctx.fillStyle = c([236, 242, 250]); ctx.fillRect(sx - 138, top - 2, 154, 3);
    const label = (name || '').toUpperCase();
    const tw = label.length * 4 + 6, bx = sx - 60 - tw / 2;
    ctx.fillStyle = c([60, 44, 40]); ctx.fillRect(bx + 4, top - 66, 2, 66); ctx.fillRect(bx + tw - 6, top - 66, 2, 66);
    ctx.fillStyle = c([40, 56, 96]); ctx.fillRect(bx, top - 76, tw, 11);
    ctx.fillStyle = c([236, 242, 250]); ctx.fillRect(bx - 1, top - 77, tw + 2, 2);
    pixText(ctx, label, bx + 3, top - 73, rgb(mul([245, 238, 220], amb)));
    const lx = sx + 4;
    ctx.fillStyle = c([50, 46, 52]); ctx.fillRect(lx, top - 58, 2, 58); ctx.fillRect(lx - 3, top - 60, 8, 2);
    ctx.fillStyle = world.night > 0.3 ? '#ffd27a' : c([230, 220, 190]); ctx.fillRect(lx - 2, top - 58, 6, 6);
    if (world.night > 0.2) {
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6 * world.night;
      ctx.drawImage(this.view.lightSprite([255, 200, 120]), lx - 28, top - 82, 58, 58);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
  }

  // ---------- rendering ----------
  render(dt) {
    const ctx = this.bctx, W = this.W, H = this.H;
    const camX = Math.round(this.camX);
    const world = this.world;
    const panY = Math.round(this.panY);
    const rail = this.railBase + panY;
    this.sky.draw(ctx, W, H, world, camX, dt);
    ctx.save();
    ctx.translate(0, panY);
    this.land.drawBack(ctx, world, camX, dt);
    this.precip.drawFar(ctx, world);
    this.land.drawGround(ctx, world, camX, this.railBase, H);
    ctx.restore();
    this.stations.drawStation(ctx, camX, rail, world);
    this.view.draw(ctx, {
      W, H, camX, rail, world, t: this.t, dt,
      build: this.build, selected: this.selected,
      drawAgents: (c, S, Y) => this.agents.draw(c, S, Y, this.t),
    });
    // neve vicina solo fuori dai vagoni
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, W, H);
    for (let i = 0; i < this.city.c.cars.length; i++) {
      const car = this.city.c.cars[i];
      const x = Math.round(this.view.carX(i) - camX);
      if (x > W || x + G.CW < 0) continue;
      const y0 = rail + this.view.floorTop(car.floors - 1);
      ctx.rect(x + G.CW, y0, -G.CW, rail - G.UNDER - y0);
    }
    ctx.clip('evenodd');
    this.precip.drawNear(ctx, world);
    ctx.restore();
    ctx.save(); ctx.translate(0, panY); this.land.drawFront(ctx, world, camX, this.railBase, H); ctx.restore();
    if (world.w.fog > 0.25) { ctx.fillStyle = `rgba(220,228,240,${(world.w.fog - 0.25) * 0.2})`; ctx.fillRect(0, 0, W, H); }
    ctx.drawImage(this.vignette, 0, 0);
    if (this.fade > 0) { ctx.fillStyle = `rgba(8,10,22,${this.fade})`; ctx.fillRect(0, 0, W, H); }
    this.screen.drawImage(this.buf, 0, 0, W * this.scale, H * this.scale);
    if (this.ui) this.ui.frame(dt);
  }

  toScreen(bx, by) {
    const r = this.canvas.getBoundingClientRect();
    return { x: r.left + (bx / this.W) * r.width, y: r.top + (by / this.H) * r.height };
  }
  worldToScreen(wx, wy) { return this.toScreen(wx - this.camX, wy + this.rail); }

  notify(text, ms) { toast(text, ms); }
  think(text, ms, res) { if (this.ui) this.ui.think(text, ms, res); }
  fadeTo(target, dur, cb) { this._fade = { from: this.fade || 0, to: target, t: 0, dur, cb }; }
}
