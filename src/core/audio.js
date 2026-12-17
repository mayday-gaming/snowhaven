// Audio di Snowhaven.
// - Musica: brani lofi originali in MP3, riprodotti in streaming con due
//   elementi <audio> collegati al grafo Web Audio e incrociati in dissolvenza.
// - Ambiente ed effetti: sintetizzati all'avvio in AudioBuffer (nessun file,
//   cicli senza giunture), con un canale di volume indipendente ciascuno.

import { clamp } from './util.js';

export const TRACKS = [
  { file: 'brina-sul-vetro', title: 'Brina sul vetro' },
  { file: 'il-gatto-sulla-stufa', title: 'Il gatto sulla stufa' },
  { file: 'aurora-lenta', title: 'Aurora lenta' },
  { file: 'binari-di-notte', title: 'Binari di notte' },
  { file: 'te-alle-cinque', title: 'Tè alle cinque' },
  { file: 'lanterne', title: 'Lanterne' },
];

const CHANNELS = ['music', 'wind', 'snow', 'rails', 'fire', 'rain', 'sfx'];

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.ready = false;
    this.buffers = {};
    this.loops = {};
    this.gains = {};
    this.volumes = null;
    this.trackIndex = 0;
    this.musicEls = [];
    this.activeEl = 0;
    this.musicOn = true;
    this.musicDuck = 1;
    this.nextClack = 0;
    this.onTrackChange = null;
    this.purrNode = null;
  }

  // Va chiamato dentro un gesto dell'utente (tocco/click/tasto).
  unlock(volumes, trackIndex = 0, musicOn = true) {
    if (this.ctx) {
      if (this.ctx.state !== 'running') this.ctx.resume();
      this.musicEls.forEach((el) => { if (el.paused && el === this.musicEls[this.activeEl] && this.musicOn) el.play().catch(() => {}); });
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* facoltativo */ }
    this.ctx = new AC({ latencyHint: 'playback' });
    this.volumes = volumes;
    this.musicOn = musicOn;
    const c = this.ctx;
    this.master = c.createGain();
    this.comp = c.createDynamicsCompressor();
    this.comp.threshold.value = -10;
    this.comp.ratio.value = 3;
    this.comp.attack.value = 0.01;
    this.comp.release.value = 0.3;
    this.master.connect(this.comp).connect(c.destination);
    for (const ch of CHANNELS) {
      const g = c.createGain();
      g.connect(this.master);
      this.gains[ch] = g;
    }
    // L'audio di iOS si "sblocca" con un buffer vuoto riprodotto nel gesto.
    const silent = c.createBuffer(1, 1, 22050);
    const s = c.createBufferSource();
    s.buffer = silent; s.connect(c.destination); s.start(0);
    if (c.state !== 'running') c.resume();

    // musica: due elementi per la dissolvenza incrociata
    for (let i = 0; i < 2; i++) {
      const el = new Audio();
      el.preload = 'auto';
      el.crossOrigin = 'anonymous';
      el.setAttribute('playsinline', '');
      const g = c.createGain();
      g.gain.value = 0;
      try {
        const src = c.createMediaElementSource(el);
        src.connect(g).connect(this.gains.music);
        el._routed = true;
      } catch (e) {
        el._routed = false;
      }
      el._gain = g;
      el.addEventListener('timeupdate', () => this._checkCrossfade(el));
      el.addEventListener('ended', () => { if (el === this.musicEls[this.activeEl]) this.nextTrack(); });
      el.addEventListener('error', () => { if (el === this.musicEls[this.activeEl]) setTimeout(() => this.nextTrack(), 1500); });
      this.musicEls.push(el);
    }
    this.trackIndex = trackIndex % TRACKS.length;
    // Sblocco degli elementi nel gesto stesso (necessario su iOS)
    this.musicEls.forEach((el) => { el.src = this._url(this.trackIndex); });
    const first = this.musicEls[0];
    if (this.musicOn) this._startEl(first, 2.5);
    this.musicEls[1].play().then(() => this.musicEls[1].pause()).catch(() => {});

    this._buildBuffers();
    this._startLoops();
    this.applyVolumes();
    this.ready = true;

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && this.ctx.state !== 'running') this.ctx.resume();
    });
  }

  _url(i) { return `assets/music/${TRACKS[i].file}.mp3`; }

  _startEl(el, fade) {
    const c = this.ctx;
    el.currentTime = 0;
    const p = el.play();
    if (p) p.catch(() => {});
    const g = el._gain.gain;
    g.cancelScheduledValues(c.currentTime);
    g.setValueAtTime(g.value, c.currentTime);
    g.linearRampToValueAtTime(1, c.currentTime + fade);
    el._fading = false;
    if (this.onTrackChange) this.onTrackChange(TRACKS[this.trackIndex], this.trackIndex);
  }

  _checkCrossfade(el) {
    if (el !== this.musicEls[this.activeEl] || el._fading) return;
    if (el.duration && el.duration - el.currentTime < 7) {
      el._fading = true;
      this.nextTrack(6);
    }
  }

  nextTrack(fade = 2.5, index = null) {
    if (!this.ctx) return;
    const c = this.ctx;
    const old = this.musicEls[this.activeEl];
    const og = old._gain.gain;
    og.cancelScheduledValues(c.currentTime);
    og.setValueAtTime(og.value, c.currentTime);
    og.linearRampToValueAtTime(0, c.currentTime + fade);
    setTimeout(() => { if (old !== this.musicEls[this.activeEl]) old.pause(); }, fade * 1000 + 100);
    if (index !== null) this.trackIndex = index;
    else {
      // solo i brani già arrivati a bordo
      let i = this.trackIndex;
      for (let k = 0; k < TRACKS.length; k++) { i = (i + 1) % TRACKS.length; if (!this.locked || !this.locked.has(i)) break; }
      this.trackIndex = i;
    }
    this.activeEl = 1 - this.activeEl;
    const el = this.musicEls[this.activeEl];
    el.src = this._url(this.trackIndex);
    if (this.musicOn) this._startEl(el, fade);
  }

  setMusicOn(on) {
    this.musicOn = on;
    if (!this.ctx) return;
    const el = this.musicEls[this.activeEl];
    if (on) { if (el.paused) this._startEl(el, 2); }
    else {
      const g = el._gain.gain, t = this.ctx.currentTime;
      g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + 1);
      setTimeout(() => { if (!this.musicOn) this.musicEls.forEach((e) => e.pause()); }, 1100);
    }
  }

  get currentTrack() { return TRACKS[this.trackIndex]; }

  applyVolumes() {
    if (!this.ctx) return;
    const v = this.volumes, t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(v.master * v.master, t, 0.05);
    for (const ch of CHANNELS) {
      const vol = v[ch] ?? 0.5;
      // la musica resta sempre ben sopra l'ambiente (curva quadratica)
      let g = vol * vol;
      if (ch === 'music') g *= 1.15 * this.musicDuck;
      this.gains[ch].gain.setTargetAtTime(g, t, 0.05);
    }
    // senza MediaElementSource, ripiego sul volume dell'elemento
    this.musicEls.forEach((el) => { if (!el._routed) el.volume = clamp(v.music * v.master, 0, 1); });
  }

  // ---------- sintesi dei buffer ----------
  _buildBuffers() {
    const sr = this.ctx.sampleRate;
    const mk = (sec, fn, ch = 1) => {
      const len = Math.floor(sec * sr);
      const b = this.ctx.createBuffer(ch, len, sr);
      for (let c = 0; c < ch; c++) fn(b.getChannelData(c), sr, c);
      return b;
    };
    const R = Math.random;
    // rende un buffer ciclico sfumando la coda sull'inizio
    const loopify = (d, sr, x = 0.5) => {
      const n = Math.floor(x * sr);
      for (let i = 0; i < n; i++) {
        const t = i / n;
        d[i] = d[i] * t + d[d.length - n + i] * (1 - t);
      }
      return d.subarray(0, d.length - n);
    };
    const B = this.buffers;

    // Vento ovattato: rumore marrone filtrato con raffiche lente.
    B.wind = mk(14, (d, sr, ch) => {
      let b = 0, l1 = 0, l2 = 0;
      const ph = R() * 6;
      for (let i = 0; i < d.length; i++) {
        const t = i / sr;
        b = (b + (R() * 2 - 1) * 0.02) * 0.998;
        const gust = 0.55 + 0.3 * Math.sin(t * 0.45 + ph + ch) + 0.15 * Math.sin(t * 1.3 + ch * 2);
        const k = 0.02 + 0.03 * gust;
        l1 += (b - l1) * k; l2 += (l1 - l2) * k;
        d[i] = l2 * 9 * gust;
      }
    }, 2);
    // Neve contro i vetri: granelli finissimi.
    B.snow = mk(10, (d, sr) => {
      let hp = 0, pv = 0;
      for (let i = 0; i < d.length; i++) {
        let v = 0;
        if (R() < 0.006) v = (R() * 2 - 1) * (0.2 + R() * 0.5);
        const n = (R() * 2 - 1) * 0.02;
        hp = 0.92 * (hp + v + n - pv); pv = v + n;
        d[i] = hp * 0.5;
      }
    }, 2);
    // Pioggia ghiacciata: ticchettii più densi e cristallini.
    B.rain = mk(10, (d, sr) => {
      let ring = 0, rph = 0, rf = 3000, hp = 0, pv = 0;
      for (let i = 0; i < d.length; i++) {
        let v = 0;
        if (R() < 0.02) v = (R() * 2 - 1) * (0.3 + R() * 0.7);
        if (R() < 0.0015) { ring = 0.25; rf = 2500 + R() * 3500; }
        ring *= 0.9993; rph += (2 * Math.PI * rf) / sr;
        const n = (R() * 2 - 1) * 0.05;
        hp = 0.85 * (hp + v + n - pv); pv = v + n;
        d[i] = hp * 0.45 + Math.sin(rph) * ring * 0.12;
      }
    }, 2);
    // Fuoco: rombo basso + crepitii.
    B.fire = mk(12, (d, sr) => {
      let l = 0, l2 = 0, pop = 0, pf = 0;
      for (let i = 0; i < d.length; i++) {
        const t = i / sr;
        l += ((R() * 2 - 1) - l) * 0.01; l2 += (l - l2) * 0.05;
        if (R() < 0.0009) pop = 0.5 + R() * 0.6;
        if (R() < 0.006) pop = Math.max(pop, 0.1 + R() * 0.15);
        pop *= 0.985;
        pf = (R() * 2 - 1) * pop;
        d[i] = l2 * 2.2 * (0.8 + 0.2 * Math.sin(t * 2.1)) + pf * 0.5;
      }
    }, 2);
    // Rombo delle rotaie.
    B.rumble = mk(8, (d, sr) => {
      let l = 0, l2 = 0;
      for (let i = 0; i < d.length; i++) {
        l += ((R() * 2 - 1) - l) * 0.008; l2 += (l - l2) * 0.02;
        d[i] = l2 * 6;
      }
    }, 2);
    for (const k of ['wind', 'snow', 'rain', 'fire', 'rumble']) {
      const b = B[k];
      const n = Math.floor(0.5 * sr);
      const nb = this.ctx.createBuffer(b.numberOfChannels, b.length - n, sr);
      for (let c = 0; c < b.numberOfChannels; c++) nb.copyToChannel(loopify(b.getChannelData(c), sr), c);
      B[k] = nb;
    }

    // Colpo della ruota sul giunto.
    B.clack = mk(0.25, (d, sr) => {
      let p = 0, l = 0;
      for (let i = 0; i < d.length; i++) {
        const t = i / sr;
        p += (2 * Math.PI * (95 - t * 100)) / sr;
        l += ((R() * 2 - 1) - l) * 0.3;
        d[i] = (Math.sin(p) * 0.6 + l * 0.5) * Math.exp(-t * 30) * 0.8;
      }
    });
    // Passi sul legno, tre varianti.
    B.step = [0, 1, 2].map((v) => mk(0.12, (d, sr) => {
      let l = 0, p = 0;
      const f = 110 + v * 18;
      for (let i = 0; i < d.length; i++) {
        const t = i / sr;
        l += ((R() * 2 - 1) - l) * 0.15;
        p += (2 * Math.PI * f) / sr;
        d[i] = (l * 0.7 + Math.sin(p) * 0.4) * Math.exp(-t * 45) * 0.5;
      }
    }));
    // Scricchiolio del legno.
    B.creak = mk(0.9, (d, sr) => {
      let y1 = 0, y2 = 0;
      for (let i = 0; i < d.length; i++) {
        const t = i / sr;
        const f = 380 + 160 * Math.sin(t * 3.2) + 60 * Math.sin(t * 17);
        const r = 0.995, w = (2 * Math.PI * f) / sr;
        const x = (R() * 2 - 1) * (R() < 0.08 ? 1 : 0.05);
        const y = x + 2 * r * Math.cos(w) * y1 - r * r * y2;
        y2 = y1; y1 = y;
        d[i] = y * 0.025 * Math.sin(Math.PI * (t / 0.9));
      }
    });
    // Fusa: impulsi a ~26 Hz con inspirazione/espirazione.
    B.purr = mk(2.4, (d, sr) => {
      let l = 0, l2 = 0;
      for (let i = 0; i < d.length; i++) {
        const t = i / sr;
        const breath = 0.6 + 0.4 * Math.sin((t / 2.4) * Math.PI * 2);
        const pulse = Math.pow(Math.max(0, Math.sin(t * Math.PI * 2 * (t % 1.2 < 0.6 ? 25 : 22))), 6);
        l += ((R() * 2 - 1) - l) * 0.12; l2 += (l - l2) * 0.1;
        d[i] = l2 * pulse * breath * 3.2;
      }
    });
    // Pagina che si gira.
    B.page = mk(0.45, (d, sr) => {
      let hp = 0, pv = 0;
      for (let i = 0; i < d.length; i++) {
        const t = i / sr;
        const n = R() * 2 - 1;
        hp = 0.6 * (hp + n - pv); pv = n;
        const env = Math.sin(Math.PI * Math.min(t / 0.4, 1)) * (0.6 + 0.4 * Math.sin(t * 60));
        d[i] = hp * env * 0.22;
      }
    });
    // Fischio del bollitore.
    B.kettle = mk(2.6, (d, sr) => {
      let p = 0;
      for (let i = 0; i < d.length; i++) {
        const t = i / sr;
        const f = 1900 + 300 * Math.min(t / 0.8, 1) + 15 * Math.sin(t * 30);
        p += (2 * Math.PI * f) / sr;
        const env = Math.min(t / 0.6, 1) * Math.min((2.6 - t) / 0.4, 1);
        d[i] = (Math.sin(p) * 0.08 + (R() * 2 - 1) * 0.03) * env;
      }
    });
    // Versare un liquido caldo.
    B.pour = mk(1.6, (d, sr) => {
      let y1 = 0, y2 = 0;
      for (let i = 0; i < d.length; i++) {
        const t = i / sr;
        const f = 600 + t * 500 + 200 * Math.sin(t * 40);
        const w = (2 * Math.PI * f) / sr, r = 0.98;
        const y = (R() * 2 - 1) + 2 * r * Math.cos(w) * y1 - r * r * y2;
        y2 = y1; y1 = y;
        d[i] = y * 0.012 * Math.min(t / 0.1, 1) * Math.min((1.6 - t) / 0.3, 1);
      }
    });
    // Bolle (vasca, pentola).
    B.bubble = mk(1.4, (d, sr) => {
      const bub = [];
      for (let k = 0; k < 9; k++) bub.push({ t: R() * 1.2, f: 400 + R() * 900 });
      for (let i = 0; i < d.length; i++) {
        const t = i / sr;
        let v = 0;
        for (const b of bub) {
          const dt = t - b.t;
          if (dt > 0 && dt < 0.08) v += Math.sin(2 * Math.PI * b.f * dt * (1 + dt * 12)) * Math.exp(-dt * 50);
        }
        d[i] = v * 0.12;
      }
    });
    // Acqua che scorre nella vasca.
    B.water = mk(3, (d, sr) => {
      let l = 0, hp = 0, pv = 0;
      for (let i = 0; i < d.length; i++) {
        const t = i / sr;
        const n = R() * 2 - 1;
        hp = 0.7 * (hp + n - pv); pv = n;
        l += (hp - l) * 0.4;
        d[i] = l * 0.12 * Math.min(t / 0.3, 1) * Math.min((3 - t) / 0.6, 1) * (0.8 + 0.2 * Math.sin(t * 23));
      }
    });
    // Fiammifero.
    B.match = mk(0.6, (d, sr) => {
      let hp = 0, pv = 0;
      for (let i = 0; i < d.length; i++) {
        const t = i / sr;
        const n = R() * 2 - 1;
        hp = 0.8 * (hp + n - pv); pv = n;
        d[i] = hp * (t < 0.08 ? 0.5 : 0.12 * Math.exp(-(t - 0.08) * 6));
      }
    });
    // Campanella morbida (interfaccia, forno).
    const bell = (f, dur, amp) => mk(dur, (d, sr) => {
      for (let i = 0; i < d.length; i++) {
        const t = i / sr;
        d[i] = (Math.sin(2 * Math.PI * f * t) + 0.4 * Math.sin(2 * Math.PI * f * 2.76 * t) * Math.exp(-t * 6) + 0.2 * Math.sin(2 * Math.PI * f * 5.4 * t) * Math.exp(-t * 12)) * Math.exp(-t * 3.5) * amp * Math.min(t / 0.003, 1);
      }
    });
    B.chime = bell(1318.5, 1.2, 0.07);
    B.chime2 = bell(1760, 1.2, 0.06);
    B.tick = mk(0.05, (d, sr) => {
      for (let i = 0; i < d.length; i++) { const t = i / sr; d[i] = Math.sin(2 * Math.PI * 1200 * t) * Math.exp(-t * 120) * 0.08; }
    });
    B.ding = bell(1046.5, 2, 0.1);
    // Fischio del treno: accordo con formante.
    B.whistle = mk(2.4, (d, sr) => {
      const fs = [415.3, 523.25, 622.25];
      const ph = [0, 0, 0];
      let l = 0;
      for (let i = 0; i < d.length; i++) {
        const t = i / sr;
        let v = 0;
        for (let k = 0; k < 3; k++) {
          ph[k] += (2 * Math.PI * fs[k] * (1 + 0.003 * Math.sin(t * 5 + k))) / sr;
          const p = ph[k] % (2 * Math.PI);
          v += p / Math.PI - 1;
        }
        l += (v - l) * 0.12;
        const env = Math.min(t / 0.15, 1) * Math.min((2.4 - t) / 0.6, 1);
        d[i] = (l * 0.09 + (R() * 2 - 1) * 0.01) * env;
      }
    });
    // Fruscio di stoffa (coperte, letto).
    B.cloth = mk(0.8, (d, sr) => {
      let l = 0, hp = 0, pv = 0;
      for (let i = 0; i < d.length; i++) {
        const t = i / sr;
        const n = R() * 2 - 1;
        hp = 0.5 * (hp + n - pv); pv = n;
        l += (hp - l) * 0.3;
        d[i] = l * 0.18 * Math.sin(Math.PI * t / 0.8) * (0.7 + 0.3 * Math.sin(t * 25));
      }
    });
    // Pennello / tratto.
    B.brush = mk(0.25, (d, sr) => {
      let hp = 0, pv = 0;
      for (let i = 0; i < d.length; i++) {
        const t = i / sr, n = R() * 2 - 1;
        hp = 0.7 * (hp + n - pv); pv = n;
        d[i] = hp * 0.06 * Math.sin(Math.PI * t / 0.25);
      }
    });
    // Ferri da maglia.
    B.knit = mk(0.08, (d, sr) => {
      for (let i = 0; i < d.length; i++) { const t = i / sr; d[i] = (Math.sin(2 * Math.PI * 2400 * t) + (R() - 0.5)) * Math.exp(-t * 90) * 0.06; }
    });
    // Sfrigolio (pentola).
    B.sizzle = mk(2, (d, sr) => {
      let hp = 0, pv = 0;
      for (let i = 0; i < d.length; i++) {
        const t = i / sr, n = (R() * 2 - 1) * (R() < 0.3 ? 1 : 0.3);
        hp = 0.9 * (hp + n - pv); pv = n;
        d[i] = hp * 0.05 * Math.min(t / 0.2, 1) * Math.min((2 - t) / 0.4, 1);
      }
    });
    // Piccolo "mrrp" del gatto.
    B.mrrp = mk(0.5, (d, sr) => {
      let p = 0;
      for (let i = 0; i < d.length; i++) {
        const t = i / sr;
        const f = 420 + 260 * Math.sin(Math.PI * Math.min(t / 0.35, 1));
        p += (2 * Math.PI * f) / sr;
        const am = 0.6 + 0.4 * Math.sin(t * 2 * Math.PI * 28);
        const v = Math.sin(p) + 0.5 * Math.sin(2 * p) + 0.25 * Math.sin(3 * p);
        d[i] = v * am * 0.05 * Math.sin(Math.PI * Math.min(t / 0.45, 1));
      }
    });
    // Radio che si sintonizza.
    B.tune = mk(0.7, (d, sr) => {
      let p = 0;
      for (let i = 0; i < d.length; i++) {
        const t = i / sr;
        p += (2 * Math.PI * (800 + 1500 * t)) / sr;
        d[i] = ((R() * 2 - 1) * 0.05 + Math.sin(p) * 0.02) * Math.sin(Math.PI * t / 0.7);
      }
    });
    // Annaffiare.
    B.sprinkle = mk(1.2, (d, sr) => {
      let hp = 0, pv = 0;
      for (let i = 0; i < d.length; i++) {
        const t = i / sr, n = (R() * 2 - 1) * (R() < 0.2 ? 1 : 0.2);
        hp = 0.8 * (hp + n - pv); pv = n;
        d[i] = hp * 0.08 * Math.sin(Math.PI * t / 1.2);
      }
    });
    // Piccolo "pop" (raccolto, tappo).
    B.pop = mk(0.15, (d, sr) => {
      let p = 0;
      for (let i = 0; i < d.length; i++) {
        const t = i / sr;
        p += (2 * Math.PI * (500 - t * 2000)) / sr;
        d[i] = Math.sin(p) * Math.exp(-t * 35) * 0.12;
      }
    });
  }

  _startLoops() {
    const c = this.ctx;
    const map = { wind: 'wind', snow: 'snow', rain: 'rain', fire: 'fire', rumble: 'rails' };
    for (const [buf, ch] of Object.entries(map)) {
      const src = c.createBufferSource();
      src.buffer = this.buffers[buf];
      src.loop = true;
      const g = c.createGain();
      g.gain.value = 0;
      let node = src;
      if (buf === 'wind') {
        // filtro passa-basso: con la tormenta il vento si apre
        const f = c.createBiquadFilter();
        f.type = 'lowpass'; f.frequency.value = 700;
        src.connect(f); node = f;
        this.windFilter = f;
      }
      if (buf === 'snow' || buf === 'rain') {
        const f = c.createBiquadFilter();
        f.type = 'highpass'; f.frequency.value = 1200;
        src.connect(f); node = f;
      }
      node.connect(g).connect(this.gains[ch]);
      src.start(0, Math.random() * 4);
      this.loops[buf] = { src, g };
    }
  }

  // stato dell'ambiente richiesto dal mondo, aggiornato a ogni frame
  updateAmbience(env, dt) {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    const L = this.loops;
    const set = (k, v) => L[k] && L[k].g.gain.setTargetAtTime(v, t, 0.4);
    set('wind', 0.12 + env.wind * 0.75);
    set('snow', env.snow * 0.8);
    set('rain', env.ice * 0.9);
    set('fire', env.fire);
    set('rumble', 0.25 + env.speed * 0.35);
    if (this.windFilter) this.windFilter.frequency.setTargetAtTime(500 + env.wind * 1600, t, 0.5);
    // ritmo delle rotaie
    if (env.speed > 0.05) {
      if (t > this.nextClack) {
        const r = 0.85 + Math.random() * 0.25;
        this.play('clack', { ch: 'rails', gain: 0.55, rate: r });
        this.play('clack', { ch: 'rails', gain: 0.4, rate: r * 0.97, when: 0.12 / env.speed });
        const interval = 1.6 / env.speed;
        this.nextClack = t + interval * (0.92 + Math.random() * 0.16);
      }
    }
    // scricchiolii occasionali del legno
    if (Math.random() < dt * 0.04) this.play('creak', { ch: 'sfx', gain: 0.5 + Math.random() * 0.4, rate: 0.8 + Math.random() * 0.5 });
  }

  play(name, o = {}) {
    if (!this.ready) return null;
    let buf = this.buffers[name];
    if (Array.isArray(buf)) buf = buf[Math.floor(Math.random() * buf.length)];
    if (!buf) return null;
    const c = this.ctx;
    const src = c.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = o.rate || 1;
    const g = c.createGain();
    g.gain.value = o.gain ?? 1;
    let node = src.connect(g);
    if (o.pan !== undefined && c.createStereoPanner) {
      const p = c.createStereoPanner();
      p.pan.value = clamp(o.pan, -1, 1);
      node = node.connect(p);
    }
    node.connect(this.gains[o.ch || 'sfx']);
    src.loop = !!o.loop;
    src.start(c.currentTime + (o.when || 0));
    return { src, g };
  }

  purr(on) {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    if (on && !this.purrNode) {
      this.purrNode = this.play('purr', { loop: true, gain: 0 });
      this.purrNode.g.gain.setTargetAtTime(0.9, t, 0.3);
    } else if (!on && this.purrNode) {
      const n = this.purrNode;
      n.g.gain.setTargetAtTime(0, t, 0.4);
      setTimeout(() => { try { n.src.stop(); } catch (e) { /* già fermo */ } }, 1500);
      this.purrNode = null;
    }
  }

  // abbassa un po' la musica (es. radio spenta, letture)
  setMusicDuck(v) { this.musicDuck = v; this.applyVolumes(); }
}

export const audio = new AudioEngine();
