// Obiettivi guidati: una piccola strada da seguire, un passo alla volta,
// con un premio a ogni traguardo. Dopo la lista, obiettivi infiniti.

import { ROOMS } from './data.js';

const got = (c, k) => (c.stats.got || {})[k] || 0;
const count = (city, type) => city.rooms().filter((r) => r.type === type).reduce((n, r) => n + r.size, 0);
const idle = (city) => city.c.residents.filter((r) => !r.room).length;

// go: dove porta il tocco sull'obiettivo
export const GOALS = [
  { text: 'Tocca il forno e raccogli il pane', check: (ci, c) => got(c, 'pane') >= 1, prog: (ci, c) => [got(c, 'pane'), 1], reward: { legna: 10 }, go: { room: 'forno' } },
  { text: 'Raccogli 15 legna dal carro della legna', check: (ci, c) => got(c, 'legna') >= 15, prog: (ci, c) => [got(c, 'legna'), 15], reward: { vetro: 6 }, go: { room: 'legnaia' } },
  { text: 'Costruisci delle cuccette: servono letti per chi salirà', check: (ci) => count(ci, 'cuccette') >= 2, prog: (ci) => [count(ci, 'cuccette'), 2], reward: { farina: 8 }, go: { build: 'cuccette' } },
  { text: 'Alla prossima stazione, fai salire qualcuno', check: (ci, c) => c.stats.arrivals >= 4, prog: (ci, c) => [c.stats.arrivals - 3, 1], reward: { legna: 15 }, go: { station: true } },
  { text: 'Dai un lavoro al nuovo arrivato', check: (ci) => ci.pop >= 4 && idle(ci) === 0, prog: (ci) => [ci.pop - idle(ci), ci.pop], reward: { pane: 4 }, go: { residents: true } },
  { text: 'Costruisci una seconda serra', check: (ci) => count(ci, 'serra') >= 2, prog: (ci) => [count(ci, 'serra'), 2], reward: { vetro: 8 }, go: { build: 'serra' } },
  { text: 'Migliora una stanza al livello 2', check: (ci) => ci.rooms().some((r) => r.level >= 2), prog: (ci) => [ci.rooms().some((r) => r.level >= 2) ? 1 : 0, 1], reward: { legna: 20, vetro: 4 }, go: { room: 'legnaia' } },
  { text: 'Aggiungi un piano sopra un vagone', check: (ci, c) => c.cars.some((x) => x.floors >= 2), prog: (ci, c) => [Math.max(...c.cars.map((x) => x.floors)) - 1, 1], reward: { farina: 10, lana: 6 }, go: { build: true } },
  { text: 'Arriva a 5 residenti', check: (ci) => ci.pop >= 5, prog: (ci) => [ci.pop, 5], reward: { legna: 20 }, go: { station: true } },
  { text: 'Costruisci la conigliera e la sartoria', check: (ci) => count(ci, 'conigliera') >= 1 && count(ci, 'sartoria') >= 1, prog: (ci) => [(count(ci, 'conigliera') ? 1 : 0) + (count(ci, 'sartoria') ? 1 : 0), 2], reward: { cera: 8 }, go: { build: 'conigliera' } },
  { text: 'Costruisci l\'apiario e la bottega delle candele', check: (ci) => count(ci, 'apiario') >= 1 && count(ci, 'candele') >= 1, prog: (ci) => [(count(ci, 'apiario') ? 1 : 0) + (count(ci, 'candele') ? 1 : 0), 2], reward: { vetro: 10 }, go: { build: 'apiario' } },
  { text: 'Aiuta un villaggio con la sua richiesta', check: (ci, c) => c.stats.requests >= 1, prog: (ci, c) => [c.stats.requests, 1], reward: { legna: 25, vetro: 6 }, go: { station: true } },
  { text: 'Organizza una festa in mensa', check: (ci, c) => c.stats.festas >= 1, prog: (ci, c) => [c.stats.festas, 1], reward: { lana: 10, cera: 6 }, go: { room: 'mensa' } },
  { text: 'Arriva a 6 residenti e costruisci la biblioteca', check: (ci) => count(ci, 'biblioteca') >= 1, prog: (ci) => [count(ci, 'biblioteca'), 1], reward: { legna: 30 }, go: { build: 'biblioteca' } },
  { text: 'Aggancia un nuovo vagone in coda', check: (ci, c) => c.cars.length >= 3, prog: (ci, c) => [c.cars.length - 2, 1], reward: { vetro: 12, candele: 4 }, go: { build: true } },
  { text: 'Ascolta tutta la storia di un viaggiatore', check: (ci, c) => c.residents.some((r) => (r.heard || 0) >= 3), prog: (ci, c) => [Math.max(0, ...c.residents.map((r) => r.heard || 0)), 3], reward: { maglioni: 4, candele: 6 }, go: { residents: true } },
  { text: 'Arriva a 10 residenti', check: (ci) => ci.pop >= 10, prog: (ci) => [ci.pop, 10], reward: { vetro: 20, legna: 40 }, go: { station: true } },
];

// oltre la lista: piccoli traguardi che crescono
function endless(i) {
  const k = i - GOALS.length;
  const pop = 12 + k * 2;
  const lvl3 = 2 + k;
  return k % 2 === 0
    ? { text: `Arriva a ${pop} residenti`, check: (ci) => ci.pop >= pop, prog: (ci) => [ci.pop, pop], reward: { legna: 40, vetro: 15 }, go: { station: true } }
    : { text: `Porta ${lvl3} stanze al livello 3`, check: (ci) => ci.rooms().filter((r) => r.level >= 3).length >= lvl3, prog: (ci) => [ci.rooms().filter((r) => r.level >= 3).length, lvl3], reward: { candele: 10, maglioni: 6 }, go: { build: true } };
}

export function goalAt(i) { return i < GOALS.length ? GOALS[i] : endless(i); }

export class Goals {
  constructor(city) {
    this.city = city;
    if (city.c.goal === undefined) city.c.goal = 0;
    if (!city.c.stats.got) city.c.stats.got = {};
  }
  get current() { return goalAt(this.city.c.goal); }
  progress() {
    const [a, b] = this.current.prog(this.city, this.city.c);
    return [Math.min(Math.max(0, Math.floor(a)), b), b];
  }
  // ritorna il premio quando si completa
  check() {
    const g = this.current;
    if (!g.check(this.city, this.city.c)) return null;
    const won = {};
    for (const [k, v] of Object.entries(g.reward)) won[k] = this.city.gain(k, v);
    this.city.c.goal++;
    this.city.log(`Obiettivo raggiunto: ${g.text.toLowerCase()}.`);
    return { goal: g, won };
  }
}

export const roomLabel = (t) => ROOMS[t].label;
