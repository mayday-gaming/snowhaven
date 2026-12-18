// Interfaccia della città su rotaie: barra delle risorse, comandi, costruzione,
// fumetti, dialoghi, menu iniziale, Zen.

import { h, icon, btn, toast, closePanel, panelOpen, modalOpen } from './dom.js';
import { audio } from '../core/audio.js';
import { hasSave, wipe, defaults } from '../core/save.js';
import { WEATHERS } from '../core/world.js';
import { RES, RES_ORDER, ROOMS } from '../sim/data.js';
import * as P from './panels.js';
import * as C from './citypanels.js';

export class UI {
  constructor(game) {
    this.game = game;
    this.hud = document.getElementById('hud');
    this.thoughts = new Map();
    this._build();
    audio.onTrackChange = (t) => { if (this.menuReady) this._nowPlaying(t); };
  }

  _build() {
    const g = this.game;
    this.info = h('div.cityinfo', {}, h('div.l1'), h('div.l2'));
    this.info.addEventListener('click', (e) => { e.stopPropagation(); this.openResidents(); });
    this.topLeft = h('div.hud-left.clickable', {}, this.info);
    this.stationBtn = btn('Stazione', () => this.openStation(), { cls: 'btn.primary.stationbtn', icon: 'train' });
    this.collectBtn = btn('Raccogli tutto', () => this.collectAll(), { cls: 'btn.soft.collectbtn', icon: 'check' });
    const top = h('div.hud-top', {},
      this.topLeft,
      h('div.hud-mid', {}, this.stationBtn, this.collectBtn),
      h('div.hud-right', {},
        btn('', () => this.openResidents(), { cls: 'iconbtn', icon: 'heart', title: 'Residenti' }),
        btn('', () => C.openChronicle(g), { cls: 'iconbtn', icon: 'pen', title: 'Cronaca di bordo' }),
        btn('', () => this.enterZen(), { cls: 'iconbtn', icon: 'leaf', title: 'Modalità Zen' }),
        btn('', () => this.openSettings('audio'), { cls: 'iconbtn', icon: 'sound', title: 'Audio' }),
        btn('', () => this.openPause(), { cls: 'iconbtn', icon: 'menu', title: 'Menu' })));
    this.resBar = h('div.resbar');
    this.resEls = {};
    for (const k of RES_ORDER) {
      const el = h('button.reschip', { type: 'button', title: RES[k].label, onclick: (e) => { e.stopPropagation(); C.openResources(g); } }, h('i', { style: { background: RES[k].color } }), h('b', {}, RES[k].label), h('span'));
      this.resEls[k] = el;
      this.resBar.append(el);
    }
    this.buildBtn = btn('Costruisci', () => this.toggleBuild(), { cls: 'btn.primary.buildbtn', icon: 'brush' });
    this.zoomBox = h('div.zoombox', {},
      btn('', () => g.setZoom(g.zoomIdx - 1), { cls: 'iconbtn', icon: 'expand', title: 'Allontana' }),
      btn('', () => g.setZoom(g.zoomIdx + 1), { cls: 'iconbtn', icon: 'search', title: 'Avvicina' }));
    this.nowPlayingEl = h('div.nowplaying');
    this.goalEl = h('button.goal', { type: 'button', onclick: (e) => { e.stopPropagation(); this.goalTap(); } }, h('span.gico', {}, '★'), h('span.gtxt', {}, h('b'), h('small'), h('span.gbar', {}, h('i'))));
    this.hud.replaceChildren(top, this.goalEl, h('div.hud-bottom2', {}, this.buildBtn, this.resBar, this.zoomBox), this.nowPlayingEl);
    this.zenExit = document.getElementById('zenexit');
    this.zenExit.replaceChildren(btn('Esci dalla modalità Zen', () => this.exitZen(), { cls: 'btn.soft', icon: 'leaf' }));
  }

  _nowPlaying(t) {
    this.nowPlayingEl.replaceChildren(icon('sound', 14), h('span', {}, t.title));
    this.nowPlayingEl.classList.add('show');
    clearTimeout(this._npT);
    this._npT = setTimeout(() => this.nowPlayingEl.classList.remove('show'), 4200);
  }

  frame() {
    const g = this.game, city = g.city, c = city.c;
    this._acc = (this._acc || 0) + 1;
    if (this._acc % 10 === 0) {
      const hr = g.world.hour;
      const time = `${Math.floor(hr)}:${String(Math.floor((hr % 1) * 60)).padStart(2, '0')}`;
      const rt = g.radioTimer;
      const left = rt ? Math.max(0, Math.ceil((rt.endsAt - Date.now()) / 60000)) : 0;
      this.info.firstChild.textContent = `Giorno ${c.day} · ${time} · ${(WEATHERS[g.world.weatherId] || {}).label || ''}${rt ? ` · ${rt.kind === 'study' ? 'studio' : 'buonanotte'} ${left}′` : ''}`;
      this.info.lastChild.textContent = `Calore ${city.warmth} · ${city.pop}/${city.housing()} residenti`;
      for (const k of RES_ORDER) {
        const v = Math.floor(c.res[k] || 0), cap = city.capacity(k);
        const el = this.resEls[k];
        el.lastChild.textContent = v;
        el.classList.toggle('full', v >= cap);
        el.classList.toggle('zero', v === 0 && !city.rooms().some((r) => ROOMS[r.type].out === k));
      }
      this._goal();
      const anyStock = city.rooms().some((r) => ROOMS[r.type].out && r.stock >= 1);
      this.collectBtn.classList.toggle('show', anyStock && g.mode === 'play');
      this.stationBtn.classList.toggle('show', !!c.station && g.mode === 'play');
    }
    this._placeThoughts();
    // pensieri casuali dei residenti, solo se abbastanza vicini da leggerli
    this._thinkT = (this._thinkT || 8) - 1 / 60;
    if (this._thinkT <= 0 && g.mode !== 'menu' && !panelOpen()) {
      this._thinkT = 20 + Math.random() * 15;
      const vis = g.agents.list.filter((a) => a.x > g.camX + 20 && a.x < g.camX + g.W - 20);
      if (vis.length && g.scale >= 3) {
        const a = vis[Math.floor(Math.random() * vis.length)];
        g.think(C.musing(g, a), 5500, a.res);
      }
    }
  }

  onLog() { /* la cronaca tiene tutto: niente avvisi che coprono il gioco */ }
  onMeal() { /* si vede dai residenti che vanno in mensa */ }

  // ---------- obiettivi ----------
  _goal() {
    const g = this.game, goals = g.goals;
    if (this._goalDone) return;
    const res = g.mode === 'play' ? goals.check() : null;
    if (res) {
      this._goalDone = true;
      const parts = Object.entries(res.won).filter(([, n]) => n > 0).map(([k, n]) => `+${n} ${RES[k].label.toLowerCase()}`);
      this.goalEl.classList.add('done');
      this.goalEl.querySelector('b').textContent = 'Fatto! ' + res.goal.text;
      this.goalEl.querySelector('small').textContent = parts.join(' · ') || 'Ben fatto';
      this.goalEl.querySelector('.gbar i').style.width = '100%';
      audio.play('chime', { gain: 0.8 }); audio.play('ding', { gain: 0.5, when: 0.2 });
      setTimeout(() => { this.goalEl.classList.remove('done'); this._goalDone = false; }, 3200);
      return;
    }
    const cur = goals.current;
    const [a, b] = goals.progress();
    const n = g.city.c.goal + 1;
    if (this._gText !== cur.text + a) {
      this._gText = cur.text + a;
      this.goalEl.querySelector('.gico').textContent = n;
      this.goalEl.querySelector('b').textContent = cur.text;
      this.goalEl.querySelector('small').textContent = b > 1 ? `${a} / ${b} · tocca per andarci` : 'Tocca per andarci';
      this.goalEl.querySelector('.gbar i').style.width = `${(a / b) * 100}%`;
    }
  }

  goalTap() {
    const g = this.game, go = g.goals.current.go || {};
    if (go.room) {
      const room = g.city.rooms().find((r) => r.type === go.room);
      if (room) { g.focusRoom(room); if (!(ROOMS[room.type].out && room.stock >= 1)) this.openRoom(room); else toast('Tocca la stanza per raccogliere.', 2500); return; }
    }
    if (go.build) { if (!g.build) this.toggleBuild(true); else toast('Tocca un «+» libero, «+ piano» sul tetto o «+ vagone» in coda.', 3500); return; }
    if (go.station) {
      if (g.city.c.station) { this.openStation(); return; }
      const inf = g.stations.nextInfo();
      toast(`Prossima fermata: ${inf.name}, tra circa ${inf.minutes} min. Il treno si fermerà da solo.`, 3500);
      return;
    }
    if (go.residents) { this.openResidents(); return; }
  }
  zoomChanged() { /* spazio per suggerimenti futuri */ }

  collectAll() {
    const g = this.game;
    const got = g.city.collectAll();
    const parts = Object.entries(got).map(([k, n]) => `${n} ${RES[k].label.toLowerCase()}`);
    if (parts.length) { audio.play('pop', { gain: 0.8 }); audio.play('chime', { gain: 0.4, when: 0.15 }); toast('Raccolto: ' + parts.join(', ') + '.', 3500); }
    else toast('I magazzini sono pieni: costruisci o migliora un magazzino.', 3500);
  }

  // ---------- costruzione ----------
  toggleBuild(on) {
    const g = this.game;
    g.build = on === undefined ? !g.build : on;
    document.body.classList.toggle('building', g.build);
    this.buildBtn.querySelector('span').textContent = g.build ? 'Fatto' : 'Costruisci';
    if (g.build) toast('Tocca un «+» libero per costruire, «+ piano» sul tetto o «+ vagone» in coda.', 3500);
  }
  openBuild(car, floor, slot) { C.openBuild(this.game, car, floor, slot); }
  confirmFloor(car) { C.confirmFloor(this.game, car); }
  confirmCar() { C.confirmCar(this.game); }

  // ---------- pannelli ----------
  openRoom(room) { C.openRoom(this.game, room); }
  openResident(res) { C.openResident(this.game, res); }
  openResidents() { C.openResidents(this.game); }
  openStation() { C.openStation(this.game); }
  openLoco() { C.openLoco(this.game); }
  openPause() { C.openPause(this.game); }
  openSettings(tab) { P.openSettings(this.game, tab); }
  openLibrary(tab) { import('./library.js').then((m) => m.openLibrary(this.game, tab)); }
  openRadioTimer() { P.openRadioTimer(this.game); }
  showAway(a) { C.openAway(this.game, a); }
  stationArrived() { audio.play('chime', { gain: 0.5 }); if (this.game.mode === 'play' && !panelOpen()) setTimeout(() => { if (!panelOpen() && this.game.city.c.station) this.openStation(); }, 1200); }
  stationLeft() { if (this.stationOpen) closePanel(true); }

  // ---------- fumetti ----------
  think(text, ms, res) {
    if (!res) return;
    let t = this.thoughts.get(res.id);
    if (!t) {
      const el = h('div.thought.npc');
      document.body.append(el);
      t = { el, until: 0 };
      this.thoughts.set(res.id, t);
    }
    t.el.replaceChildren(h('b', {}, res.name + ' '), text);
    t.el.classList.add('show');
    t.until = performance.now() + ms;
    t.res = res;
    this._placeThoughts();
  }
  _placeThoughts() {
    const g = this.game, now = performance.now();
    for (const [, t] of this.thoughts) {
      const el = t.el;
      if (!el.classList.contains('show')) continue;
      const hp = g.agents.headPos(t.res);
      if (!hp || now > t.until || g.mode === 'menu' || panelOpen()) { el.classList.remove('show'); continue; }
      const p = g.worldToScreen(hp.x, hp.y);
      const r = el.getBoundingClientRect();
      if (p.x < -40 || p.x > window.innerWidth + 40) { el.classList.remove('show'); continue; }
      const x = Math.max(8, Math.min(window.innerWidth - r.width - 8, p.x - r.width * 0.25));
      const y = Math.max(8, p.y - r.height - 14);
      el.style.transform = `translate(${x}px, ${y}px)`;
      el.style.setProperty('--tail', `${Math.max(14, Math.min(r.width - 14, p.x - x))}px`);
    }
  }

  // ---------- dialogo ----------
  openDialogue(p, lines, onDone) {
    closePanel(true);
    const box = document.getElementById('dialogue');
    const portrait = h('canvas.portrait', { width: 16, height: 16 });
    const px = portrait.getContext('2d');
    px.imageSmoothingEnabled = false;
    px.drawImage(p.sprites.get('stand', 0), 4, 0, 18, 18, -1, -1, 18, 18);
    const nameEl = h('div.dname', {}, h('strong', {}, p.name), h('span', {}, p.role || ''));
    const text = h('p.dtext');
    const next = h('span.dnext', {}, 'tocca per continuare');
    box.replaceChildren(portrait, h('div.dbody', {}, nameEl, text, next));
    box.classList.add('show');
    let i = 0, typing = null;
    const show = () => {
      const raw = lines[i];
      const mine = raw.startsWith('>');
      const str = mine ? raw.slice(1).trim() : raw;
      text.classList.toggle('mine', mine);
      nameEl.style.opacity = mine ? 0.45 : 1;
      let k = 0;
      clearInterval(typing);
      typing = setInterval(() => { k += 2; text.textContent = (mine ? 'Tu: ' : '') + str.slice(0, k); if (k >= str.length) { clearInterval(typing); typing = null; } }, 28);
      next.textContent = i < lines.length - 1 ? 'tocca per continuare' : 'tocca per chiudere';
      if (!mine) audio.play('mrrp', { gain: 0.12, rate: 1.6 + Math.random() * 0.4 });
    };
    const advance = (e) => {
      e && e.stopPropagation();
      if (typing) { clearInterval(typing); typing = null; const raw = lines[i]; text.textContent = raw.startsWith('>') ? 'Tu: ' + raw.slice(1).trim() : raw; return; }
      i++;
      if (i >= lines.length) { close(); return; }
      audio.play('page', { gain: 0.25, rate: 1.3 });
      show();
    };
    const close = () => {
      box.classList.remove('show');
      box.removeEventListener('click', advance);
      document.removeEventListener('keydown', key, true);
      if (onDone) onDone();
    };
    const key = (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); advance(); } if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    box.addEventListener('click', advance);
    document.addEventListener('keydown', key, true);
    show();
  }

  // ---------- Zen ----------
  enterZen() {
    const g = this.game;
    closePanel(true);
    if (g.build) this.toggleBuild(false);
    g.mode = 'zen';
    g.zenCam = Math.max(0, g.camX + 140);
    document.body.classList.add('zen');
    toast('Modalità Zen: la città vive da sola. Tocca lo schermo per uscire.', 3000);
  }
  zenTap() {
    if (this.zenExit.classList.contains('show')) return;
    this.zenExit.classList.add('show');
    clearTimeout(this._zt);
    this._zt = setTimeout(() => this.zenExit.classList.remove('show'), 4000);
  }
  exitZen() {
    const g = this.game;
    this.zenExit.classList.remove('show');
    document.body.classList.remove('zen');
    if (g.zenFromMenu) { g.zenFromMenu = false; this.backToMenu(); return; }
    g.mode = 'play';
  }

  // ---------- menu iniziale ----------
  showSplash() {
    const sp = document.getElementById('splash');
    sp.classList.add('show');
    let done = false;
    const go = (e) => {
      if (done) return;
      done = true;
      e && e.preventDefault && e.preventDefault();
      audio.unlock(this.game.save.settings.volumes, this.game.save.music.track, this.game.save.settings.musicOn);
      sp.classList.remove('show');
      setTimeout(() => this.showMenu(), 500);
    };
    sp.addEventListener('click', go);
    sp.addEventListener('touchend', go);
    window.addEventListener('keydown', go, { once: true });
  }

  showMenu() {
    const g = this.game;
    g.mode = 'menu';
    this.menuReady = true;
    document.body.classList.add('inmenu');
    const m = document.getElementById('menu');
    const canContinue = hasSave();
    m.replaceChildren(h('div.menu-inner', {},
      h('h1.title', {}, 'Snowhaven'),
      h('p.subtitle', {}, 'An endless winter. A home forever.'),
      h('nav.menu-items', {},
        btn('Sali a bordo', () => this.newGame(), { cls: 'mbtn' }),
        btn('Continua il viaggio', () => this.startGame(), { cls: 'mbtn', disabled: !canContinue }),
        btn('Modalità Zen', () => this.menuZen(), { cls: 'mbtn' }),
        btn('Impostazioni', () => P.openSettings(g), { cls: 'mbtn' }),
        btn('Crediti', () => P.openCredits(g), { cls: 'mbtn' })),
      h('p.menu-foot', {}, canContinue ? `Giorno ${g.city.c.day} · ${g.city.pop} residenti · ${g.city.c.cars.length} vagoni` : 'Una città su rotaie, nell\'inverno senza fine.')));
    m.classList.add('show');
  }

  hideMenu() {
    document.getElementById('menu').classList.remove('show');
    document.body.classList.remove('inmenu');
    closePanel(true);
  }

  newGame() {
    const g = this.game;
    const go = () => {
      if (g.save.started) {
        wipe();
        const fresh = defaults();
        fresh.settings = g.save.settings;
        g.resetWith(fresh);
      }
      g.save.started = true;
      this.startGame(true);
    };
    if (g.save.started) P.confirm(g, 'Un nuovo viaggio', 'La città attuale, con i residenti, le stanze e la cronaca, verrà sostituita da un treno nuovo con tre residenti. Le impostazioni restano. Vuoi davvero ricominciare?', 'Ricomincia', go);
    else go();
  }

  startGame(first = false) {
    const g = this.game;
    g.save.started = true;
    this.hideMenu();
    g.mode = 'play';
    document.body.classList.add('playing');
    // la telecamera si porta sulla città
    g.camX = Math.max(-40, g.view.length / 2 - g.W / 2 - 100);
    g.panY = 0;
    g.persist();
    setTimeout(() => {
      if (first) this.showIntro(() => {});
      else if (g.away) { this.showAway(g.away); g.away = null; }
      else toast('Bentornato a bordo.', 2500);
    }, 900);
  }

  showIntro(done) {
    const lines = [
      'Snowhaven è un treno che attraversa un inverno senza fine. Ed è anche una piccola città.',
      'Sei il suo custode. Costruisci stanze, accogli chi sale nelle stazioni, dai a ognuno un lavoro che ama.',
      'Il forno, la serra, la sartoria lavorano anche quando non ci sei. Quando torni, qualcosa ti aspetta.',
      'Nessuno qui soffre la fame, nessuno si perde nella tormenta. C\'è solo da rendere la casa più calda.',
    ];
    const el = h('div', { id: 'intro', role: 'dialog', 'aria-label': 'Introduzione' }, h('div.intro-inner', {}, ...lines.map((l, i) => h('p', { style: { animationDelay: (0.4 + i * 1.5) + 's' } }, l)), h('span.tap', { style: { animationDelay: (0.4 + lines.length * 1.5) + 's' } }, 'Tocca per cominciare')));
    document.body.append(el);
    const close = () => { el.classList.add('out'); setTimeout(() => { el.remove(); done && done(); }, 900); el.removeEventListener('click', close); };
    setTimeout(() => el.addEventListener('click', close), 1000);
  }

  menuZen() {
    const g = this.game;
    this.hideMenu();
    g.zenFromMenu = true;
    g.mode = 'zen';
    document.body.classList.add('zen');
    toast('Modalità Zen. Tocca lo schermo per tornare al menu.', 2600);
  }

  backToMenu() {
    const g = this.game;
    closePanel(true);
    if (g.build) this.toggleBuild(false);
    document.body.classList.remove('playing', 'zen');
    g.persist();
    this.showMenu();
  }
}
