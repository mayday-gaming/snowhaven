// Orologio del mondo, meteo e tavolozze di luce. Tutto cambia con gradualità.

import { clamp, lerp, mix, hex, smooth, hash } from './util.js';

// Fotogrammi chiave del cielo: ora -> colori e luce ambiente
const KEYS = [
  // tavolozza di Snowhaven: indaco profondo, rosa cipria, ambra
  { h: 0, top: '#0d0a26', bot: '#2a1f4e', amb: [0.3, 0.3, 0.58], sun: 0 },
  { h: 4.5, top: '#120e30', bot: '#3a2a5c', amb: [0.36, 0.34, 0.6], sun: 0 },
  { h: 6, top: '#3a3478', bot: '#e8a0a0', amb: [0.74, 0.6, 0.7], sun: 0.2 },
  { h: 7.2, top: '#7280c8', bot: '#f6cdb8', amb: [0.95, 0.85, 0.85], sun: 0.6 },
  { h: 9, top: '#7f96d6', bot: '#e8e0ee', amb: [1, 0.97, 0.98], sun: 1 },
  { h: 13, top: '#7a94d8', bot: '#e2e2f2', amb: [1, 0.99, 1], sun: 1 },
  { h: 15.8, top: '#7a84c8', bot: '#f2d8cc', amb: [1, 0.92, 0.9], sun: 0.85 },
  { h: 17, top: '#5a4c96', bot: '#f2a08c', amb: [0.96, 0.7, 0.66], sun: 0.45 },
  { h: 18, top: '#2e2466', bot: '#b0708e', amb: [0.62, 0.5, 0.7], sun: 0.15 },
  { h: 19.3, top: '#15103e', bot: '#3c2c64', amb: [0.38, 0.36, 0.64], sun: 0 },
  { h: 24, top: '#0d0a26', bot: '#2a1f4e', amb: [0.3, 0.3, 0.58], sun: 0 },
];

// Parametri meteo di riferimento (interpolati con calma)
export const WEATHERS = {
  clear: { label: 'Sereno', snow: 0.05, wind: 0.1, cloud: 0.1, fog: 0.05, ice: 0, aurora: 0.35, flake: 0.6 },
  snow: { label: 'Nevicata', snow: 0.6, wind: 0.25, cloud: 0.55, fog: 0.18, ice: 0, aurora: 0.1, flake: 1 },
  blizzard: { label: 'Tormenta', snow: 1, wind: 1, cloud: 0.9, fog: 0.5, ice: 0, aurora: 0, flake: 1.2 },
  ice: { label: 'Pioggia ghiacciata', snow: 0.15, wind: 0.45, cloud: 0.8, fog: 0.3, ice: 1, aurora: 0, flake: 0.6 },
  aurora: { label: 'Aurora boreale', snow: 0.02, wind: 0.05, cloud: 0, fog: 0.02, ice: 0, aurora: 1, flake: 0.5 },
};
const AUTO_SEQ = ['snow', 'clear', 'snow', 'aurora', 'snow', 'blizzard', 'snow', 'clear', 'ice', 'snow'];

export const BIOMES = [
  { id: 'forest', label: 'Foresta di abeti' },
  { id: 'mountains', label: 'Valli di montagna' },
  { id: 'lake', label: 'Laghi ghiacciati' },
  { id: 'village', label: 'Villaggi lontani' },
];

export class World {
  constructor(save) {
    this.save = save;
    this.hour = save.world.hour;
    this.travel = save.world.travel;
    this.speedTarget = save.world.speed;
    this.speed = save.world.speed;
    this.w = { ...WEATHERS.snow };
    this.weatherId = 'snow';
    this.autoTimer = 0;
    this.autoIndex = Math.floor(Math.random() * AUTO_SEQ.length);
    this.time = 0;
    this.pal = null;
    this.palKey = -1;
    this.palVersion = 0;
    this.lastWeatherKey = '';
    this._pickWeather(true);
  }

  get settings() { return this.save.settings; }

  _pickWeather(instant) {
    const s = this.settings;
    let id = s.weatherMode;
    if (id === 'auto') id = AUTO_SEQ[this.autoIndex % AUTO_SEQ.length];
    this.weatherId = id;
    this.target = WEATHERS[id] || WEATHERS.snow;
    if (instant) this.w = { ...this.target };
  }

  setWeatherMode(mode) {
    this.settings.weatherMode = mode;
    this._pickWeather(false);
  }

  update(dt) {
    this.time += dt;
    const s = this.settings;
    // orologio
    if (s.clockMode === 'real') {
      const d = new Date();
      this.hour = d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
    } else if (s.clockMode === 'fixed') {
      let diff = s.fixedHour - this.hour;
      if (diff > 12) diff -= 24;
      if (diff < -12) diff += 24;
      this.hour = (this.hour + diff * Math.min(1, dt * 0.6) + 24) % 24;
    } else {
      this.hour = (this.hour + (dt * 24) / (s.dayMinutes * 60)) % 24;
    }
    this.save.world.hour = this.hour;

    // meteo automatico
    if (s.weatherMode === 'auto') {
      this.autoTimer += dt;
      if (this.autoTimer > 240 + hash(this.autoIndex) * 240) {
        this.autoTimer = 0;
        this.autoIndex++;
        let next = AUTO_SEQ[this.autoIndex % AUTO_SEQ.length];
        // l'aurora solo di notte; di giorno diventa cielo sereno
        if (next === 'aurora' && !this.isNight) next = 'clear';
        this.weatherId = next;
        this.target = WEATHERS[next];
      }
    }
    // l'aurora "sereno" si accende davvero solo col buio
    const k = 1 - Math.exp(-dt / 18);
    for (const key of Object.keys(this.target)) if (typeof this.target[key] === 'number') this.w[key] = lerp(this.w[key], this.target[key], k);

    // velocità e viaggio
    if (this.speedOverride !== null && this.speedOverride !== undefined) this.speed = this.speedOverride;
    else this.speed = lerp(this.speed, this.speedTarget, 1 - Math.exp(-dt * 0.5));
    this.travel += this.speed * 34 * dt; // pixel logici al secondo
    this.save.world.travel = this.travel;
    this.save.world.speed = this.speedTarget;

    // tavolozza aggiornata a scatti quantizzati (cache dei livelli)
    const q = Math.floor(this.hour * 20);
    const wk = `${Math.round(this.w.fog * 20)}|${Math.round(this.w.cloud * 10)}`;
    if (q !== this.palKey || wk !== this.lastWeatherKey) {
      this.palKey = q;
      this.lastWeatherKey = wk;
      this.pal = this.palette(q / 20);
      this.palVersion++;
    }
  }

  get night() {
    // 0 = giorno pieno, 1 = notte fonda
    const h = this.hour;
    if (h >= 7.5 && h <= 16.5) return 0;
    if (h > 16.5 && h < 19.5) return smooth((h - 16.5) / 3);
    if (h >= 19.5 || h <= 5) return 1;
    return 1 - smooth((h - 5) / 2.5);
  }
  get isNight() { return this.night > 0.6; }

  palette(h) {
    let a = KEYS[0], b = KEYS[1];
    for (let i = 0; i < KEYS.length - 1; i++) if (h >= KEYS[i].h && h <= KEYS[i + 1].h) { a = KEYS[i]; b = KEYS[i + 1]; break; }
    const t = smooth((h - a.h) / (b.h - a.h || 1));
    let top = mix(hex(a.top), hex(b.top), t);
    let bot = mix(hex(a.bot), hex(b.bot), t);
    let amb = mix(a.amb, b.amb, t);
    const sun = lerp(a.sun, b.sun, t);
    // nuvole e nebbia: il cielo si fa lattiginoso
    const cl = this.w.cloud;
    const grey = mix(top, bot, 0.5);
    const lum = (grey[0] + grey[1] + grey[2]) / 3;
    const g = [lum * 0.92, lum * 0.96, lum * 1.04];
    top = mix(top, g, cl * 0.75);
    bot = mix(bot, mix(g, [lum * 1.15, lum * 1.17, lum * 1.22], 0.5), cl * 0.65);
    amb = mix(amb, [amb[0] * 0.9, amb[1] * 0.92, amb[2] * 0.98], cl);
    return { top, bot, amb, sun, fogCol: mix(bot, top, 0.25), fog: this.w.fog };
  }

  env() {
    return { wind: this.w.wind, snow: this.w.snow, ice: this.w.ice, speed: this.speed };
  }

  setSpeed(v) { this.speedTarget = clamp(v, 0, 2); }
}
