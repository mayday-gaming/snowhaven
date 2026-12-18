// Snowhaven, città su rotaie: risorse, stanze, talenti, nomi.

export const RES = {
  legna: { label: 'Legna', color: '#a0683e', raw: true },
  farina: { label: 'Farina', color: '#efe2c4', raw: true },
  lana: { label: 'Lana', color: '#f2ede2', raw: true },
  cera: { label: 'Cera', color: '#e8b84a', raw: true },
  vetro: { label: 'Vetro', color: '#9ad0e8', raw: true },
  pane: { label: 'Pane', color: '#c8904a' },
  candele: { label: 'Candele', color: '#f6e6c0' },
  maglioni: { label: 'Maglioni', color: '#c8504a' },
  libri: { label: 'Libri', color: '#6a5a9a' },
  mappe: { label: 'Mappe celesti', color: '#2f4f8f' },
};
export const RES_ORDER = ['legna', 'farina', 'lana', 'cera', 'vetro', 'pane', 'candele', 'maglioni', 'libri', 'mappe'];

export const SKILLS = {
  cucina: 'Cucina',
  artigianato: 'Artigianato',
  natura: 'Natura',
  studio: 'Studio',
  musica: 'Musica',
};

// fam: casa | produzione | bottega | cultura | servizi
// out: risorsa prodotta; in: risorsa consumata per ogni lotto; cycle: secondi per lotto con un lavoratore medio
// pose: come lavora/si siede chi è dentro
export const ROOMS = {
  cuccette: {
    label: 'Cuccette', fam: 'casa', pop: 0, cost: { legna: 8 }, housing: 4,
    desc: 'Letti a castello, coperte di lana e una lucina per leggere. Quattro posti letto per spazio, di più a ogni livello.',
    wall: '#b89ab8', pattern: 'damask',
  },
  mensa: {
    label: 'Mensa', fam: 'casa', pop: 0, cost: { legna: 12 }, skill: 'cucina', comfort: 8,
    desc: 'Tavolate lunghe dove si mangia insieme. Se c\'è pane in dispensa, i pasti rendono tutti più felici.',
    wall: '#e8d0c0', pattern: 'check',
  },
  serra: {
    label: 'Serra', fam: 'produzione', pop: 0, cost: { legna: 10, vetro: 4 }, skill: 'natura', out: 'farina', batch: 4, cycle: 80,
    desc: 'Grano e erbe sotto il vetro, al caldo delle lampade. Produce farina.',
    wall: '#7a8a6a', pattern: 'planks', glass: true,
  },
  legnaia: {
    label: 'Carro della legna', fam: 'produzione', pop: 0, cost: { legna: 4 }, skill: 'artigianato', out: 'legna', batch: 5, cycle: 70,
    desc: 'Si raccolgono rami e tronchi caduti lungo i binari, si spaccano e si accatastano.',
    wall: '#8a6a5a', pattern: 'planks',
  },
  forno: {
    label: 'Forno', fam: 'bottega', pop: 0, cost: { legna: 10 }, skill: 'cucina', in: { farina: 2 }, out: 'pane', batch: 3, cycle: 90,
    desc: 'Pane caldo ogni mattina. Trasforma la farina in pane.',
    wall: '#e8c8a8', pattern: 'check',
  },
  magazzino: {
    label: 'Magazzino', fam: 'servizi', pop: 0, cost: { legna: 12 }, storage: 60,
    desc: 'Scaffali e casse ben ordinate: aumenta la quantità di risorse che il treno può custodire.',
    wall: '#9a8a7a', pattern: 'planks',
  },
  conigliera: {
    label: 'Conigliera d\'angora', fam: 'produzione', pop: 4, cost: { legna: 14 }, skill: 'natura', out: 'lana', batch: 3, cycle: 100,
    desc: 'Conigli d\'angora morbidissimi: la loro lana si pettina, non si tosa. Produce lana.',
    wall: '#d8c8a8', pattern: 'flowers',
  },
  sartoria: {
    label: 'Sartoria', fam: 'bottega', pop: 4, cost: { legna: 12, vetro: 2 }, skill: 'artigianato', in: { lana: 2 }, out: 'maglioni', batch: 1, cycle: 110,
    desc: 'Ferri, telai e gomitoli: la lana diventa maglioni caldissimi.',
    wall: '#c8a0a0', pattern: 'stripes',
  },
  apiario: {
    label: 'Apiario d\'inverno', fam: 'produzione', pop: 5, cost: { legna: 14, vetro: 4 }, skill: 'natura', out: 'cera', batch: 2, cycle: 110,
    desc: 'Arnie al riparo dal gelo, che d\'inverno vivono delle loro scorte. Si raccoglie un po\' di cera.',
    wall: '#e8d098', pattern: 'diamond',
  },
  candele: {
    label: 'Bottega delle candele', fam: 'bottega', pop: 5, cost: { legna: 14 }, skill: 'artigianato', in: { cera: 2 }, out: 'candele', batch: 3, cycle: 90,
    desc: 'Stoppini immersi nella cera, uno strato alla volta. Produce candele.',
    wall: '#c8a878', pattern: 'stripes',
  },
  biblioteca: {
    label: 'Biblioteca', fam: 'cultura', pop: 6, cost: { legna: 18 }, skill: 'studio', comfort: 10,
    desc: 'Poltrone, scaffali e silenzio. I residenti vengono a leggere; puoi consultarla anche tu.',
    wall: '#4a3a6a', pattern: 'damask',
  },
  musica: {
    label: 'Sala da musica', fam: 'cultura', pop: 6, cost: { legna: 20, vetro: 4 }, skill: 'musica', comfort: 12,
    desc: 'Un pianoforte verticale, un violoncello, sedie in cerchio. La sera si suona per tutti.',
    wall: '#6a4a5a', pattern: 'damask',
  },
  tipografia: {
    label: 'Tipografia', fam: 'bottega', pop: 8, cost: { legna: 20, vetro: 4 }, skill: 'studio', in: { legna: 3 }, out: 'libri', batch: 1, cycle: 140,
    desc: 'Carta di pasta di legno, un torchio a mano, inchiostro: si stampano piccoli libri.',
    wall: '#8a7a6a', pattern: 'plain',
  },
  terme: {
    label: 'Bagni termali', fam: 'cultura', pop: 8, cost: { legna: 24, vetro: 8 }, skill: 'natura', comfort: 14,
    desc: 'Vasche fumanti e vapore che appanna i vetri. Nulla rilassa di più.',
    wall: '#a8c0b0', pattern: 'check',
  },
  osservatorio: {
    label: 'Osservatorio', fam: 'cultura', pop: 10, cost: { legna: 24, vetro: 12 }, skill: 'studio', out: 'mappe', batch: 1, cycle: 160, night: true, glass: true,
    desc: 'Un tetto di vetro e un cannocchiale. Di notte si disegnano mappe celesti, molto richieste nelle stazioni.',
    wall: '#2a2a4a', pattern: 'plain',
  },
  giardino: {
    label: 'Giardino d\'inverno', fam: 'cultura', pop: 10, cost: { legna: 18, vetro: 10 }, skill: 'natura', comfort: 12, glass: true,
    desc: 'Piante, una fontanella, una panchina. Un pezzo di primavera dentro l\'inverno.',
    wall: '#6a8a6a', pattern: 'planks',
  },
  emporio: {
    label: 'Emporio', fam: 'servizi', pop: 10, cost: { legna: 20 }, skill: 'cucina',
    desc: 'Un bancone e una bilancia d\'ottone. Alle stazioni compaiono più scambi, e più vantaggiosi.',
    wall: '#a87858', pattern: 'stripes',
  },
};

export const FAMILIES = {
  casa: 'Casa', produzione: 'Materie prime', bottega: 'Botteghe', cultura: 'Benessere e cultura', servizi: 'Servizi',
};

export const MAX_LEVEL = 3;
export const SLOTS = 3; // slot per piano in ogni vagone
export const MAX_FLOORS = 3;
export const MAX_CARS = 12;

export function upgradeCost(type, level, size) {
  const base = ROOMS[type].cost;
  const out = {};
  for (const [k, v] of Object.entries(base)) out[k] = Math.ceil(v * size * (level + 0.5));
  if (level === 1) out.candele = 2 * size;
  if (level === 2) { out.candele = 4 * size; out.maglioni = 2 * size; }
  return out;
}

export function carCost(n) {
  // n = numero di vagoni abitabili già presenti
  return { legna: Math.round(30 * Math.pow(1.45, n - 2)), vetro: Math.round(8 * Math.pow(1.4, n - 2)) };
}
export function floorCost(floorsNow) {
  return { legna: 25 * floorsNow, vetro: 8 * floorsNow, candele: floorsNow > 1 ? 4 : 0 };
}

export const FIRST_NAMES = [
  'Agnese', 'Bianca', 'Clara', 'Dalia', 'Elsa', 'Frida', 'Greta', 'Ilse', 'Livia', 'Mira', 'Nives', 'Ofelia', 'Petra', 'Rosa', 'Sofia', 'Tilde', 'Viola', 'Ines', 'Liv', 'Astrid',
  'Aldo', 'Bruno', 'Carlo', 'Dario', 'Emil', 'Felice', 'Gustav', 'Iacopo', 'Leo', 'Matteo', 'Nils', 'Otto', 'Pietro', 'Rocco', 'Sven', 'Tobia', 'Ugo', 'Vito', 'Elio', 'Aron',
];
export const TRAITS = [
  { id: 'mattiniero', label: 'Mattiniero', note: 'lavora meglio di mattina' },
  { id: 'nottambulo', label: 'Nottambulo', note: 'lavora meglio di notte' },
  { id: 'socievole', label: 'Socievole', note: 'più felice con tanti amici' },
  { id: 'solitario', label: 'Solitario', note: 'ama le stanze tranquille' },
  { id: 'goloso', label: 'Goloso', note: 'il pane lo rende felicissimo' },
  { id: 'freddoloso', label: 'Freddoloso', note: 'adora maglioni e terme' },
  { id: 'sognatore', label: 'Sognatore', note: 'felice sotto le aurore' },
  { id: 'paziente', label: 'Paziente', note: 'impara i mestieri più in fretta' },
];

export const STATION_TYPES = [
  { id: 'boscaioli', label: 'Villaggio dei boscaioli', gives: ['legna'], wants: ['pane', 'maglioni'] },
  { id: 'porto', label: 'Porto ghiacciato', gives: ['vetro'], wants: ['candele', 'pane'] },
  { id: 'mulino', label: 'Mulino della valle', gives: ['farina'], wants: ['candele', 'libri'] },
  { id: 'pastori', label: 'Alpeggio dei pastori', gives: ['lana'], wants: ['pane', 'libri'] },
  { id: 'monastero', label: 'Monastero delle api', gives: ['cera'], wants: ['libri', 'mappe'] },
  { id: 'osservatorio', label: 'Borgo delle stelle', gives: ['vetro', 'legna'], wants: ['mappe', 'maglioni'] },
];
