// Interfaccia di gioco: HUD minimale, fumetto delle azioni, Zen, menu.

import { h, icon, btn, toast, closePanel, panelOpen } from './dom.js';
import { audio, TRACKS } from '../core/audio.js';
import { hasSave, wipe, defaults } from '../core/save.js';
import { WEATHERS } from '../core/world.js';
import { PROPS } from '../train/props.js';
import * as P from './panels.js';
import { openLibrary } from './library.js';
import { openPaint, openKnit, openCraft } from './atelier.js';

export class UI {
  constructor(game) {
    this.game = game;
    this.hud = document.getElementById('hud');
    this.bubble = null;
    this.carLabel = null;
    this.zenHintT = 0;
    this._build();
    this.lastCar = null;
    this.tipsShown = false;
    audio.onTrackChange = (t) => { if (this.game.mode !== 'menu' || this.menuReady) this._nowPlaying(t); };
  }

  _build() {
    const g = this.game;
    // in alto a sinistra: nome del vagone, ora e meteo in un'unica targhetta
    this.carName = h('button.carname', { type: 'button', title: 'Scegli un vagone', onclick: (e) => { e.stopPropagation(); this.openCarList(); } });
    this.clock = h('div.clock', {}, h('span.time'), h('span.weather'));
    this.topLeft = h('div.hud-left', {}, this.carName, this.clock);
    this.topRight = h('div.hud-right', {},
        btn('', () => P.openCustomize(g, g.player.car), { cls: 'iconbtn', icon: 'brush', title: 'Arreda il vagone' }),
        btn('', () => this.enterZen(), { cls: 'iconbtn', icon: 'leaf', title: 'Modalità Zen' }),
        btn('', () => this.openSettings('audio'), { cls: 'iconbtn', icon: 'sound', title: 'Audio' }),
        btn('', () => this.openPause(), { cls: 'iconbtn', icon: 'menu', title: 'Menu' }));
    const top = h('div.hud-top', {}, this.topLeft, this.topRight);
    this.dots = h('div.dots');
    g.train.cars.forEach((c, i) => this.dots.append(h('button.dot', { type: 'button', title: c.name, 'aria-label': c.name, onclick: (e) => { e.stopPropagation(); g.goCarIndex(i); } })));
    // in basso: solo pallini al centro e frecce agli angoli, fuori dal pavimento
    this.prevBtn = btn('', () => g.goCar(-1), { cls: 'iconbtn.ghost.navl', icon: 'left', title: 'Vagone precedente' });
    this.nextBtn = btn('', () => g.goCar(1), { cls: 'iconbtn.ghost.navr', icon: 'right', title: 'Vagone successivo' });
    const nav = h('div.hud-bottom', {}, this.dots);
    this.nowPlaying = h('div.nowplaying');
    this.hud.replaceChildren(top, nav, this.prevBtn, this.nextBtn, this.nowPlaying);
    this.dimTargets = [this.topLeft, this.topRight, this.dots, this.prevBtn, this.nextBtn, this.nowPlaying];
    this.editBar = document.getElementById('editbar');
    this.zenExit = document.getElementById('zenexit');
    this.zenExit.replaceChildren(btn('Esci dalla modalità Zen', () => this.exitZen(), { cls: 'btn.soft', icon: 'leaf' }));
  }

  _nowPlaying(t) {
    this.nowPlaying.replaceChildren(icon('sound', 14), h('span', {}, t.title));
    this.nowPlaying.classList.add('show');
    clearTimeout(this._npT);
    this._npT = setTimeout(() => this.nowPlaying.classList.remove('show'), 4200);
  }

  frame() {
    const g = this.game;
    // orologio e meteo
    const hr = g.world.hour;
    const tstr = `${Math.floor(hr)}:${String(Math.floor((hr % 1) * 60)).padStart(2, '0')}`;
    if (this._t !== tstr) {
      this._t = tstr;
      this.clock.firstChild.textContent = tstr;
      const rt = g.radioTimer;
      const left = rt ? Math.max(0, Math.ceil((rt.endsAt - Date.now()) / 60000)) : 0;
      this.clock.lastChild.textContent = ((WEATHERS[g.world.weatherId] || {}).label || '') + (rt ? ` · ${rt.kind === 'study' ? 'studio' : 'buonanotte'} ${left} min` : '');
    }
    const car = g.player.car;
    if (car !== this.lastCar) {
      this.lastCar = car;
      this.carName.textContent = car.name;
      const idx = g.train.cars.indexOf(car);
      this.dots.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('on', i === idx));
      g.save.player.car = car.id;
    }
    // i controlli si fanno da parte quando personaggio o gatto ci passano sotto
    if (g.mode === 'play' && (this._dimT = (this._dimT || 0) + 1) % 6 === 0) {
      const iy = g.train.iy || 0;
      const rects = [];
      const pp = g.player.headPos(g.camX, iy);
      const a = g.toScreen(pp.x - 12, pp.y - 4), b = g.toScreen(pp.x + 12, iy + 100);
      rects.push([a.x, a.y, b.x, b.y]);
      const cr = g.cat.rect(g.camX, iy);
      const c1 = g.toScreen(cr.x, cr.y), c2 = g.toScreen(cr.x + cr.w, cr.y + cr.h);
      rects.push([c1.x, c1.y, c2.x, c2.y]);
      for (const el of this.dimTargets) {
        const r = el.getBoundingClientRect();
        const hit = r.width > 0 && rects.some(([x0, y0, x1, y1]) => r.left < x1 + 6 && r.right > x0 - 6 && r.top < y1 + 6 && r.bottom > y0 - 6);
        el.classList.toggle('dim', hit);
      }
    }
    this._placeThoughts();
    // il fumetto segue l'oggetto
    if (this.bubble) {
      const { car: bc, prop, actor } = this.bubble;
      let pos;
      if (actor) { const hp = actor.headPos(g.camX, g.train.iy || 0); pos = g.toScreen(hp.x, hp.y - 2); }
      else pos = g.propScreenPos(bc, prop);
      const el = this.bubble.el;
      const r = el.getBoundingClientRect();
      const x = Math.max(8 + r.width / 2, Math.min(window.innerWidth - 8 - r.width / 2, pos.x));
      const y = Math.max(8, pos.y - r.height - 10);
      el.style.transform = `translate(${x - r.width / 2}px, ${y}px)`;
    }
    if (g.mode === 'zen' && this.zenHintT > 0) {
      this.zenHintT -= 1 / 60;
      if (this.zenHintT <= 0) this.zenExit.classList.remove('show');
    }
  }

  // ---------------- fumetti dei pensieri (personaggio e viaggiatori) ----------------
  think(text, ms, actor) {
    this.thoughts = this.thoughts || new Map();
    let t = this.thoughts.get(actor);
    if (!t) {
      const el = h('div.thought' + (actor && actor.npc ? '.npc' : ''), { 'aria-live': 'polite' });
      document.body.append(el);
      t = { el, until: 0 };
      this.thoughts.set(actor, t);
    }
    t.el.textContent = (actor && actor.npc ? '' : '') + text;
    if (actor && actor.npc) t.el.prepend(h('b', {}, actor.def.name + ' '));
    t.el.classList.add('show');
    t.until = performance.now() + ms;
    this._placeThoughts();
  }
  _placeThoughts() {
    if (!this.thoughts) return;
    const g = this.game, now = performance.now();
    const iy = g.train.iy || 0;
    for (const [actor, t] of this.thoughts) {
      const el = t.el;
      if (!el.classList.contains('show')) continue;
      const gone = actor.gone && !g.journey.left.some((f) => f.p === actor);
      const playerIdle = actor === g.player && !g.player.activity && g.mode !== 'zen' && now > t.until - 1500;
      if (now > t.until || gone || playerIdle || this.dialogueWith === actor || g.mode === 'menu') { el.classList.remove('show'); continue; }
      const hp = actor.headPos(g.camX, iy);
      const p = g.toScreen(hp.x, hp.y);
      const r = el.getBoundingClientRect();
      const x = Math.max(8, Math.min(window.innerWidth - r.width - 8, p.x - r.width * 0.25));
      const y = Math.max(8, p.y - r.height - 18);
      el.style.transform = `translate(${x}px, ${y}px)`;
      el.style.setProperty('--tail', `${Math.max(14, Math.min(r.width - 14, p.x - x))}px`);
    }
  }

  // ---------------- dialogo con un viaggiatore ----------------
  openDialogue(p, lines, onDone) {
    const g = this.game;
    this.hideBubble();
    const box = document.getElementById('dialogue');
    const portrait = h('canvas.portrait', { width: 16, height: 16 });
    const px = portrait.getContext('2d');
    px.imageSmoothingEnabled = false;
    px.drawImage(p.sprites.get('stand', 0), 4, 0, 18, 18, -1, -1, 18, 18);
    const nameEl = h('div.dname', {}, h('strong', {}, p.def.name), h('span', {}, p.def.role));
    const text = h('p.dtext');
    const next = h('span.dnext', {}, 'tocca per continuare');
    box.replaceChildren(portrait, h('div.dbody', {}, nameEl, text, next));
    box.classList.add('show');
    this.dialogueWith = p;
    let i = 0, typing = null;
    const show = () => {
      const raw = lines[i];
      const mine = raw.startsWith('>');
      const str = mine ? raw.slice(1).trim() : raw;
      text.classList.toggle('mine', mine);
      nameEl.style.opacity = mine ? 0.45 : 1;
      text.textContent = '';
      let k = 0;
      clearInterval(typing);
      typing = setInterval(() => {
        k += 2;
        text.textContent = (mine ? 'Tu: ' : '') + str.slice(0, k);
        if (k >= str.length) { clearInterval(typing); typing = null; }
      }, 28);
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
      this.dialogueWith = null;
      if (onDone) onDone();
    };
    const key = (e) => { if (e.key === ' ' || e.key === 'Enter' || e.key.toLowerCase() === 'e') { e.preventDefault(); e.stopPropagation(); advance(); } if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    box.addEventListener('click', advance);
    document.addEventListener('keydown', key, true);
    void g;
    show();
  }

  openOffer(p) { P.openOffer(this.game, p); }
  openRadioTimer() { P.openRadioTimer(this.game); }
  openAlbum() { P.openAlbum(this.game); }

  // ---------------- fumetto delle azioni ----------------
  showBubble(car, prop, title, acts, onPick) {
    this.hideBubble();
    const el = h('div.bubble', { role: 'menu', onpointerdown: (e) => e.stopPropagation() },
      h('div.btitle', {}, title),
      ...acts.map((a) => h('button', { type: 'button', role: 'menuitem', onclick: (e) => { e.stopPropagation(); audio.play('tick', { gain: 0.7 }); this.hideBubble(); onPick(a.id); } }, a.label)));
    document.body.append(el);
    this.bubble = { el, car, prop };
    requestAnimationFrame(() => el.classList.add('show'));
    audio.play('tick', { gain: 0.5, rate: 1.3 });
  }
  showActorBubble(actor, title, acts, onPick) {
    this.showBubble(null, null, title, acts, onPick);
    this.bubble.actor = actor;
  }
  hideBubble() { if (this.bubble) { this.bubble.el.remove(); this.bubble = null; } }
  bubbleOpen() { return !!this.bubble; }

  ripple(bx, by) {
    const p = this.game.toScreen(bx, by);
    const r = h('div.ripple', { style: { left: p.x + 'px', top: p.y + 'px' } });
    document.body.append(r);
    setTimeout(() => r.remove(), 700);
  }

  // ---------------- barra arredamento ----------------
  showEditBar(car) {
    document.body.classList.add('editing');
    this.updateEditBar();
    this.editBar.classList.add('show');
    toast('Trascina gli arredi per spostarli. Tocca «Fatto» quando hai finito.', 4000);
  }
  updateEditBar() {
    const g = this.game, e = g.edit;
    if (!e) return;
    const sel = e.sel;
    const T = sel && PROPS[sel.type];
    this.editBar.replaceChildren(...[
      h('span.elab', {}, sel ? `${T.label}: trascina per spostare` : `${e.car.name}: tocca un oggetto`),
      sel && T.decor ? btn('Rimuovi', () => g.actions.removeDecor(e.car, sel), { cls: 'btn.soft', icon: 'trash' }) : null,
      sel && sel.type === 'frame' ? btn('Cambia quadro', () => P.openHangPainting(g, e.car, sel), { cls: 'btn.soft', icon: 'brush' }) : null,
      btn('Aggiungi', () => P.openAddDecor(g, e.car), { cls: 'btn.soft', icon: 'plus' }),
      btn('Fatto', () => g.actions.endEdit(), { cls: 'btn.primary', icon: 'check' })].filter(Boolean));
  }
  hideEditBar() { document.body.classList.remove('editing'); this.editBar.classList.remove('show'); }

  // ---------------- Zen ----------------
  enterZen() {
    const g = this.game;
    this.hideBubble();
    closePanel(true);
    if (g.edit) g.actions.endEdit();
    g.mode = 'zen';
    g.player.stopActivity();
    g.zen.start();
    document.body.classList.add('zen');
    toast('Modalità Zen: goditi il viaggio. Tocca lo schermo per uscire.', 3000);
  }
  zenTap() {
    if (this.zenExit.classList.contains('show')) return;
    this.zenExit.classList.add('show');
    this.zenHintT = 4;
  }
  exitZen() {
    const g = this.game;
    this.zenExit.classList.remove('show');
    document.body.classList.remove('zen');
    g.zen.stop();
    if (g.zenFromMenu) { g.zenFromMenu = false; this.backToMenu(); return; }
    g.mode = 'play';
  }

  // ---------------- pannelli ----------------
  openPause() { P.openPause(this.game); }
  openSettings(tab) { P.openSettings(this.game, tab); }
  openCarList() { P.openCarList(this.game); }
  openDiary() { P.openDiary(this.game); }
  openOutfit() { P.openOutfit(this.game); }
  openKitchen() { P.openKitchen(this.game); }
  openSeeds(slot) { P.openSeeds(this.game, slot); }
  openTelescope() { P.openTelescope(this.game); }
  openLoco() { P.openLoco(this.game); }
  openServe(car, p) { P.openServe(this.game, car, p); }
  openLibrary(tab) { openLibrary(this.game, tab); }
  openPaint() { openPaint(this.game); }
  openKnit() { openKnit(this.game); }
  openCraft() { openCraft(this.game); }

  // ---------------- menu iniziale ----------------
  showSplash() {
    const sp = document.getElementById('splash');
    sp.classList.add('show');
    let done = false;
    const go = (e) => {
      if (done) return;
      done = true;
      e && e.preventDefault && e.preventDefault();
      sp.removeEventListener('click', go);
      sp.removeEventListener('touchend', go);
      window.removeEventListener('keydown', go);
      audio.unlock(this.game.save.settings.volumes, this.game.save.music.track, this.game.save.settings.musicOn);
      sp.classList.remove('show');
      setTimeout(() => this.showMenu(), 500);
    };
    // click/touchend contano come gesto valido anche su iOS Safari
    sp.addEventListener('click', go);
    sp.addEventListener('touchend', go);
    window.addEventListener('keydown', go);
  }

  showMenu() {
    const g = this.game;
    g.mode = 'menu';
    this.menuReady = true;
    document.body.classList.add('inmenu');
    const m = document.getElementById('menu');
    const canContinue = hasSave();
    const items = [
      btn('Sali a bordo', () => this.newGame(), { cls: 'mbtn' }),
      btn('Continua il viaggio', () => this.startGame(), { cls: 'mbtn', disabled: !canContinue }),
      btn('Modalità Zen', () => this.menuZen(), { cls: 'mbtn' }),
      btn('Impostazioni', () => P.openSettings(g), { cls: 'mbtn' }),
      btn('Crediti', () => P.openCredits(g), { cls: 'mbtn' }),
    ];
    m.replaceChildren(h('div.menu-inner', {},
      h('h1.title', {}, 'Snowhaven'),
      h('p.subtitle', {}, 'An endless winter. A home forever.'),
      h('nav.menu-items', {}, ...items),
      h('p.menu-foot', {}, canContinue ? `In viaggio da ${P.formatDuration(g.save.playSeconds)}` : 'Un treno-rifugio nella tormenta. Nessuna fretta.')));
    m.classList.add('show');
    setTimeout(() => { const f = m.querySelector('button:not([disabled])'); if (f && matchMedia('(pointer: fine)').matches) f.focus({ preventScroll: true }); }, 400);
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
        fresh.settings = g.save.settings; // le preferenze restano
        g.resetWith(fresh);
      }
      g.save.started = true;
      g.save.createdAt = Date.now();
      this.startGame(true);
    };
    if (g.save.started) P.confirm(g, 'Un nuovo viaggio', 'Il treno attuale, con il diario, le piante e i quadri, verrà sostituito da uno nuovo. Le impostazioni restano. Vuoi davvero ricominciare?', 'Ricomincia', go);
    else go();
  }

  startGame(first = false) {
    const g = this.game;
    audio.unlock(g.save.settings.volumes, g.save.music.track, g.save.settings.musicOn);
    g.save.started = true;
    this.hideMenu();
    g.mode = 'play';
    g.camFast = false;
    document.body.classList.add('playing');
    g.persist();
    const away = g.awayMs || 0;
    g.awayMs = 0;
    setTimeout(() => {
      if (first) {
        this.showIntro(() => toast('Tocca un oggetto per usarlo, scorri per cambiare vagone.', 5200));
      } else if (away > 6 * 3600 * 1000) {
        toast(`Bentornato. ${g.save.cat.name} ti aspettava accanto alla stufa, e in serra qualcosa è cresciuto.`, 5200);
      } else toast('Bentornato a casa.', 2600);
    }, 1700);
  }

  showIntro(done) {
    const lines = [
      'Sei il custode di Snowhaven, un treno che attraversa un inverno senza fine.',
      'Fuori può esserci qualsiasi tormenta. Dentro, la stufa è sempre accesa e il gatto dorme sul tappeto.',
      'Ogni tanto il treno si ferma in piccole stazioni sepolte dalla neve. A volte, sul binario, qualcuno aspetta.',
      'Accoglilo, se ti va. Qui nessuno ha fretta.',
    ];
    const el = h('div', { id: 'intro', role: 'dialog', 'aria-label': 'Introduzione' }, h('div.intro-inner', {}, ...lines.map((l, i) => h('p', { style: { animationDelay: (0.4 + i * 1.6) + 's' } }, l)), h('span.tap', { style: { animationDelay: (0.4 + lines.length * 1.6) + 's' } }, 'Tocca per salire a bordo')));
    document.body.append(el);
    const close = () => { el.classList.add('out'); setTimeout(() => { el.remove(); done && done(); }, 900); el.removeEventListener('click', close); };
    setTimeout(() => el.addEventListener('click', close), 1200);
  }

  menuZen() {
    const g = this.game;
    this.hideMenu();
    g.zenFromMenu = true;
    g.mode = 'zen';
    g.zen.start();
    document.body.classList.add('zen');
    toast('Modalità Zen. Tocca lo schermo per tornare al menu.', 2600);
  }

  backToMenu() {
    const g = this.game;
    closePanel(true);
    this.hideBubble();
    if (g.edit) g.actions.endEdit();
    document.body.classList.remove('playing', 'zen');
    g.persist();
    g.menuCam = Math.max(0, g.train.length + 150 - g.W - g.camX);
    this.showMenu();
  }
}

export { TRACKS };
