// Fermate, mercati, richieste dei villaggi, nuovi arrivi e storie dei viaggiatori.

import { audio } from '../core/audio.js';
import { STATIONS, TRAVELERS, TRAVELER_BY_ID, LOCKED } from '../data/travelers.js';
import { STATION_TYPES, RES, ROOMS, SKILLS, FIRST_NAMES } from '../sim/data.js';
import { randomLook } from '../sim/city.js';

export const STOP_GAP = 7200; // circa 3 minuti e mezzo a velocità di crociera
const ANNOUNCE = 1500, BRAKE = 420;
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
// la prima frase sul binario, prima di salire
const HELLO = {
  ada: 'Scusi, c\'è posto per una vecchia cartografa e i suoi rotoli di carta?',
  teo: 'Ho solo il violino e un cappotto troppo leggero. Posso salire lo stesso?',
  marisol: 'Profumate di pane, lo sapete? Si sente dal binario.',
  noor: 'Dicono che da questo treno si vedano le stelle meglio che da qualsiasi osservatorio.',
  edvin: 'Ho una valigia piena di bottoni, spago e storie. Le compra qualcuno?',
  lin: 'Ho portato dei semi. Non so ancora dove piantarli.',
  bruno: 'Il mio orto è rimasto sotto la neve. Avete un pezzo di terra, lassù?',
  oskar: 'Ho finito i libri del mio villaggio. Tutti. Due volte.',
};
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

// desideri adattati alla città: stanze da costruire o migliorare
const WISH = {
  ada: { type: 'aurora', label: 'Vedere l\'aurora boreale' },
  teo: { room: 'musica', label: 'Una sala da musica' },
  marisol: { room: 'forno', level: 2, label: 'Un forno più grande (livello 2)' },
  noor: { room: 'osservatorio', label: 'Un osservatorio' },
  edvin: { room: 'emporio', label: 'Un emporio con il bancone' },
  lin: { room: 'giardino', label: 'Un giardino d\'inverno' },
  bruno: { room: 'serra', level: 2, label: 'Una serra più grande (livello 2)' },
  oskar: { room: 'biblioteca', label: 'Una biblioteca' },
};
const CH = {
  teo: [null, ['Da quando sono salito non ho suonato una nota. Ho le mani fredde, e un po\' di paura.', 'Mi servirebbe una stanza tutta per la musica. Anche piccola: un posto dove sbagliare in pace.', 'Se un giorno ce ne sarà una, su questo treno, ci provo.'], ['Una sala da musica! Senti come suona il legno?', 'Ecco cosa mi mancava. Non dovevo suonare meglio. Dovevo suonare più piano.', 'Grazie. Davvero.']],
  marisol: [null, ['Il vostro forno è onesto, ma piccolo.', 'Il segreto del pane? Non c\'è nessun segreto. C\'è il tempo. E un forno che tenga bene il calore.', 'Se un giorno lo ingrandite, vi insegno come si fa.'], ['Ah, questo sì che è un forno. Senti come canta la crosta?', 'Non è il mio pane, ed è giusto così: è il vostro.', 'Mi sembra di essere a casa.']],
  noor: [null, ['La luce di Sirio che vediamo stanotte è partita quasi nove anni fa.', 'Nove anni fa ero una ragazzina che contava i fiocchi alla finestra.', 'Su un treno così starebbe benissimo un osservatorio. Un tetto di vetro, un cannocchiale…'], ['Un osservatorio, davvero! Orione è nitidissimo da qui.', '> E le Pleiadi. Ne ho contate sette.', 'Allora non ho sbagliato a scegliere questo lavoro. Grazie.']],
  edvin: [null, ['Le lettere le ho lette, sai. Solo quelle che il freddo aveva già aperto.', 'Mi servirebbe un bancone, un posto ordinato dove smistarle e dove la gente delle stazioni possa venire a cercarle.', 'Un emporio, magari. Con una bilancia d\'ottone.'], ['Guarda: diciannove lettere, tutte in fila sul bancone.', 'Valle dei Corvi, numero sette. Ponte di Brina, la casa rossa. Alla prossima stazione comincio.', 'Grazie per il bancone. E per il fuoco.']],
  lin: [null, ['Dipingere la neve è difficile: viene sempre azzurra, o rosa.', 'Mi manca il verde. Foglie vere, acqua che scorre.', 'Un giardino d\'inverno, su un treno. Sarebbe un sogno.'], ['Oh. Un giardino! E la fontanella…', 'Vedi? Il colore che cercavo non era lontano. Era qui, dentro, al caldo.', 'Lo terrò negli occhi.']],
  bruno: [null, ['Sul faro avevo un solo albero: un limone in un vaso, al riparo dal vento.', 'Ogni mattina gli parlavo. I gabbiani mi prendevano per matto.', 'La vostra serra è giovane. Quando sarà più grande, ci pianterò qualcosa.'], ['Ecco una serra come si deve. Senza fretta, che le radici non scappano.', 'Una luce e una pianta sono la stessa cosa: devi esserci ogni giorno.', 'Voi ci siete. Si vede.']],
  oskar: [null, ['Prima leggevo sempre. Poi ho smesso. Non so perché.', 'Una biblioteca. Poltrone. Silenzio.', 'Se ci fosse, forse ricomincerei.'], ['Ah.', 'Sì. Questa mi piace.', 'Una pagina al giorno.']],
};
const SKILL_OF = { ada: { studio: 6, natura: 5 }, teo: { musica: 7 }, marisol: { cucina: 8 }, noor: { studio: 7 }, edvin: { artigianato: 6, cucina: 4 }, lin: { artigianato: 7 }, bruno: { natura: 7 }, oskar: { studio: 6 } };
const PERK = { marisol: { forno: 1.25 }, bruno: { serra: 1.25 }, lin: { giardino: 1.3 } };

export function chapters(id) {
  const d = TRAVELER_BY_ID[id];
  const o = CH[id] || [];
  return [d.chapters[0], o[1] || d.chapters[1], o[2] || d.chapters[2]];
}
export const wishOf = (id) => WISH[id];

export class Stations {
  constructor(game) {
    this.game = game;
    this.phase = 'run';
    this.stationG = null;
    const c = game.city.c;
    if (!c.nextStopAt) c.nextStopAt = game.world.travel + 1800;
    if (c.nextStopAt - game.world.travel < ANNOUNCE + 200) c.nextStopAt = game.world.travel + ANNOUNCE + 600;
    if (!c.unlocked) c.unlocked = { tracks: [] };
    if (!c.perks) c.perks = {};
    this.syncTracks();
  }

  get city() { return this.game.city; }
  get c() { return this.game.city.c; }

  syncTracks() { audio.locked = new Set(LOCKED.tracks.filter((t) => !this.c.unlocked.tracks.includes(t))); }

  // ---------- fermate ----------
  update(dt) {
    const g = this.game, w = g.world, c = this.c;
    if (g.mode === 'menu') return;
    const rem = c.nextStopAt - w.travel;
    if (this.phase === 'run') {
      w.speedOverride = null;
      if (rem < ANNOUNCE && !this.announced) {
        this.announced = true;
        this.name = STATIONS[c.stops % STATIONS.length];
        this.stationG = c.nextStopAt + 430;
        g.notify(`Il treno rallenta: prossima fermata, ${this.name}.`, 4000);
        audio.play('whistle', { gain: 0.4, rate: 0.9 });
      }
      if (rem < BRAKE) { this.phase = 'approach'; this.cruise = Math.max(0.5, w.speed); }
    } else if (this.phase === 'approach') {
      w.speedOverride = Math.max(0.1, this.cruise * Math.sqrt(clamp(rem / BRAKE, 0, 1)));
      if (rem <= 1.5) { w.speedOverride = 0; w.travel = c.nextStopAt; this.phase = 'stopped'; this.stopT = 0; this.arrive(); }
    } else if (this.phase === 'stopped') {
      w.speedOverride = 0;
      this.stopT += dt;
      if (this.stopT > (g.ui && g.ui.stationOpen ? 9999 : 70)) this.depart();
    } else if (this.phase === 'leaving') {
      this.accel = Math.min(1, (this.accel || 0) + dt / 10);
      w.speedOverride = this.cruise * this.accel;
      if (this.accel >= 1) { w.speedOverride = null; this.phase = 'run'; }
    }
    // desiderio dell'aurora: di notte il cielo si apre per Ada
    const ada = c.residents.find((r) => r.story === 'ada' && r.heard >= 2 && !r.wishDone);
    if (ada && w.isNight && g.save.settings.weatherMode === 'auto' && w.weatherId !== 'aurora') { w.weatherId = 'aurora'; w.target = { ...w.target, aurora: 1, cloud: 0, snow: 0.05, fog: 0.02, wind: 0.05 }; }
    this._storyT = (this._storyT || 0) - dt;
    if (this._storyT <= 0) { this._storyT = 2; this.checkWishes(); }
  }

  makeStation() {
    const c = this.c, city = this.city;
    const type = STATION_TYPES[(c.stops * 7 + 3) % STATION_TYPES.length];
    const shop = city.rooms().some((r) => r.type === 'emporio');
    const bonus = shop ? 1.3 : 1;
    const trades = [];
    const nTrades = shop ? 4 : 3;
    for (let k = 0; k < nTrades; k++) {
      const gives = pick(type.gives);
      const wants = pick(type.wants);
      const qty = ri(2, 4);
      const valueOf = { pane: 3, candele: 4, maglioni: 7, libri: 9, mappe: 12, legna: 1, farina: 1.3, lana: 1.8, cera: 2, vetro: 2.6 };
      const get = Math.max(2, Math.round((qty * valueOf[wants] * bonus) / valueOf[gives]));
      trades.push({ give: { [wants]: qty }, get: { [gives]: get }, done: false });
    }
    // un baratto semplice di materie prime, sempre disponibile
    trades.push({ give: { legna: 10 }, get: { [type.gives[0] === 'legna' ? 'vetro' : type.gives[0]]: Math.round(4 * bonus) }, done: false });
    const reqRes = pick(type.wants);
    const reqQty = { pane: 8, candele: 6, maglioni: 3, libri: 2, mappe: 1 }[reqRes] || 5;
    const request = {
      res: reqRes, qty: reqQty,
      reward: { [type.gives[0]]: Math.round(reqQty * 6 * bonus), vetro: Math.round(4 * bonus) },
      text: { pane: 'Il villaggio è rimasto senza pane dopo la tormenta.', candele: 'Le notti qui sono lunghissime: servono candele per le finestre.', maglioni: 'I bambini della scuola hanno freddo nelle aule.', libri: 'La piccola biblioteca della stazione ha gli scaffali vuoti.', mappe: 'I pastori vorrebbero una mappa delle stelle per orientarsi.' }[reqRes],
      done: false,
    };
    // chi aspetta sul binario?
    let arrival = null;
    const storyLeft = TRAVELERS.filter((t) => !c.residents.some((r) => r.story === t.id) && !(c.declined || []).includes(t.id));
    if (storyLeft.length && (c.stops % 2 === 0 || c.stops < 2)) {
      const t = storyLeft[0];
      arrival = { story: t.id, name: t.name, role: t.role, look: t.look, line: HELLO[t.id] || 'C\'è posto per me?' };
    } else if (Math.random() < 0.75) {
      const skills = {};
      for (const k of Object.keys(SKILLS)) skills[k] = ri(1, 4);
      const best = pick(Object.keys(SKILLS));
      skills[best] = ri(5, 7);
      const lines = {
        cucina: 'So fare il pane, la zuppa e una torta di mele che fa piangere.',
        artigianato: 'Ho le mani d\'oro, dicono. Aggiusto, intaglio, cucio.',
        natura: 'Con le piante e con gli animali vado d\'accordo. Con le persone ci provo.',
        studio: 'Ho letto quasi tutti i libri della mia valle. Me ne servono altri.',
        musica: 'Suono un po\' di tutto. Soprattutto la sera.',
      };
      const used = new Set(c.residents.map((r) => r.name));
      const name = pick(FIRST_NAMES.filter((n) => !used.has(n))) || pick(FIRST_NAMES);
      arrival = { skills, best, name, line: `Cerco un posto caldo dove fermarmi. ${lines[best]}`, look: randomLook() };
    }
    return { name: this.name, type: type.id, typeLabel: type.label, trades, request, arrival, gift: null };
  }

  arrive() {
    const g = this.game, c = this.c, city = this.city;
    const st = this.makeStation();
    const type = STATION_TYPES.find((t) => t.id === st.type);
    // dono di benvenuto: un po' delle materie prime del posto
    const gift = {};
    for (const r of type.gives) gift[r] = city.gain(r, ri(4, 9));
    st.gift = gift;
    c.station = st;
    c.stops++;
    const got = Object.entries(gift).filter(([, n]) => n > 0).map(([k, n]) => `${n} ${RES[k].label.toLowerCase()}`).join(', ');
    g.notify(`${st.name}, ${st.typeLabel.toLowerCase()}. ${got ? 'Ci regalano ' + got + '.' : ''} Tocca «Stazione» per scambiare.`, 6000);
    if (g.ui) g.ui.stationArrived();
    g.persist();
  }

  depart() {
    const g = this.game, c = this.c;
    this.phase = 'leaving';
    this.accel = 0;
    this.announced = false;
    c.nextStopAt = g.world.travel + STOP_GAP * rnd(0.85, 1.15);
    c.station = null;
    if (g.ui) g.ui.stationLeft();
    audio.play('whistle', { gain: 0.55 });
    g.persist();
  }

  trade(i) {
    const st = this.c.station, city = this.city;
    const t = st && st.trades[i];
    if (!t || t.done) return { ok: false };
    if (!city.canAfford(t.give)) return { ok: false, why: 'Non hai abbastanza da dare.' };
    city.pay(t.give);
    for (const [k, v] of Object.entries(t.get)) city.gain(k, v);
    t.done = true;
    this.c.stats.trades++;
    audio.play('pop', { gain: 0.6 });
    return { ok: true };
  }

  fulfil() {
    const st = this.c.station, city = this.city;
    const q = st && st.request;
    if (!q || q.done) return { ok: false };
    if ((this.c.res[q.res] || 0) < q.qty) return { ok: false, why: `Servono ${q.qty} ${RES[q.res].label.toLowerCase()}.` };
    this.c.res[q.res] -= q.qty;
    for (const [k, v] of Object.entries(q.reward)) city.gain(k, v);
    q.done = true;
    this.c.stats.requests++;
    // un villaggio aiutato rende tutti più contenti
    for (const r of this.c.residents) r.mood = Math.min(100, r.mood + 6);
    city.log(`Alla stazione di ${st.name} abbiamo lasciato ${q.qty} ${RES[q.res].label.toLowerCase()}. Ci hanno salutati dal binario finché il treno non è sparito nella neve.`);
    audio.play('chime', { gain: 0.6 });
    return { ok: true };
  }

  welcome() {
    const st = this.c.station, city = this.city, g = this.game;
    const a = st && st.arrival;
    if (!a || a.done) return { ok: false };
    if (city.pop >= city.housing()) return { ok: false, why: 'Non c\'è un letto libero: costruisci o migliora le cuccette.' };
    let r;
    if (a.story) {
      const t = TRAVELER_BY_ID[a.story];
      r = city.addResident({ name: t.name, look: t.look, skills: SKILL_OF[t.id], story: t.id, role: t.role, likes: Object.keys(SKILL_OF[t.id]).slice(0, 1) });
      city.log(`A ${st.name} sale ${t.name}, ${t.role.toLowerCase()}. Ha deciso di restare con noi.`);
    } else {
      r = city.addResident({ name: a.name, look: a.look, skills: a.skills, likes: [a.best] });
      city.log(`A ${st.name} sale ${r.name}. Ha chiesto un posto caldo, e un posto caldo l'ha trovato.`);
    }
    a.done = true;
    a.resident = r.id;
    if (g.agents) g.agents.sync(false);
    audio.play('chime', { gain: 0.6, rate: 1.1 });
    return { ok: true, resident: r };
  }

  decline() {
    const st = this.c.station;
    if (!st || !st.arrival) return;
    if (st.arrival.story) { this.c.declined = this.c.declined || []; }
    st.arrival.done = true;
    st.arrival.declined = true;
  }

  // ---------- storie ----------
  ready(res) {
    if (!res.story) return false;
    const h = res.heard || 0;
    if (h === 0) return true;
    if (h === 1) return res.mood >= 58 && Date.now() - res.joined > 4 * 60000;
    if (h === 2) return !!res.wishDone;
    return false;
  }

  checkWishes() {
    const c = this.c, city = this.city, w = this.game.world;
    for (const r of c.residents) {
      if (!r.story || r.wishDone || (r.heard || 0) < 2) continue;
      const wi = WISH[r.story];
      let ok = false;
      if (wi.type === 'aurora') ok = w.w.aurora * w.night * (1 - w.w.cloud) > 0.35;
      else ok = city.rooms().some((x) => x.type === wi.room && x.level >= (wi.level || 1));
      if (ok) {
        r.wishDone = true;
        this.game.notify(`${r.name} sembra felice. Vorrebbe dirti qualcosa.`, 4500);
        audio.play('chime', { gain: 0.5, rate: 1.2 });
      }
    }
  }

  talk(res) {
    const g = this.game;
    const h = res.heard || 0;
    const ch = chapters(res.story);
    let lines = [...ch[h]];
    const last = h === 2;
    const t = TRAVELER_BY_ID[res.story];
    if (last) lines.push(t.farewell[1]);
    g.ui.openDialogue({ name: res.name, role: res.role || t.role, sprites: g.agents.list.find((a) => a.res.id === res.id).sprites }, lines, () => {
      res.heard = h + 1;
      res.mood = Math.min(100, res.mood + 8);
      if (last) this.giveGift(res);
      g.persist();
    });
  }

  giveGift(res) {
    const c = this.c, city = this.city, g = this.game;
    const t = TRAVELER_BY_ID[res.story];
    const gift = t.gift;
    if (gift.track !== undefined && !c.unlocked.tracks.includes(gift.track)) c.unlocked.tracks.push(gift.track);
    if (gift.book && !g.save.library.custom.some((x) => x.id === gift.book.id)) g.save.library.custom.push({ ...gift.book, cat: 'doni', by: t.name, createdAt: Date.now() });
    if (PERK[t.id]) for (const [k, v] of Object.entries(PERK[t.id])) c.perks[k] = v;
    this.syncTracks();
    const what = { song: 'un nuovo brano per la radio', book: 'un volume per la biblioteca', recipe: 'la sua ricetta: tutti i forni producono di più', seed: t.id === 'bruno' ? 'semi del suo limone: la serra rende di più' : 'semi di girasole: il giardino d\'inverno rende tutti più sereni' }[gift.kind];
    city.log(`${t.name} ci ha regalato ${gift.label.toLowerCase()}: ${what}.`);
    g.notify(`${t.name} ti regala ${gift.label.toLowerCase()}: ${what}.`, 6000);
    audio.play('chime', { gain: 0.7 });
  }

  // ---------- fermate trascorse a gioco chiuso ----------
  offline(travelGained) {
    const c = this.c, city = this.city;
    let n = 0;
    const got = {};
    while (c.nextStopAt < this.game.world.travel && n < 6) {
      const type = STATION_TYPES[(c.stops * 7 + 3) % STATION_TYPES.length];
      for (const r of type.gives) { const k = city.gain(r, ri(4, 9)); got[r] = (got[r] || 0) + k; }
      c.stops++;
      c.nextStopAt += STOP_GAP;
      n++;
    }
    if (c.nextStopAt < this.game.world.travel) c.nextStopAt = this.game.world.travel + ANNOUNCE + 600;
    void travelGained;
    return { stops: n, got };
  }

  nextInfo() {
    const g = this.game, c = this.c;
    const rem = Math.max(0, c.nextStopAt - g.world.travel);
    return { name: STATIONS[c.stops % STATIONS.length], minutes: Math.max(1, Math.round(rem / (Math.max(0.2, g.world.speedTarget) * 34) / 60)) };
  }

  drawStation(ctx, camX, rail, world) {
    if (this.stationG === null) return;
    const g = this.game;
    const sx = Math.round(this.stationG - world.travel - camX + g.view.locoX() * 0 - 0);
    // la stazione sta davanti alla locomotiva, oltre la testa del treno
    const x0 = Math.round(this.stationG - world.travel - camX + g.view.locoX());
    if (x0 < -300 || x0 > g.W + 300) { if (this.phase === 'run' && x0 < -300) this.stationG = null; return; }
    void sx;
    g.drawPlatform(ctx, x0, rail, world, this.name);
  }
}
