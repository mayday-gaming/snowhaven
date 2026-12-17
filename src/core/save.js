// Salvataggio automatico su localStorage, con fusione profonda sui valori
// predefiniti: una nuova versione del gioco non rompe mai un vecchio salvataggio.

const KEY = 'snowhaven.save.v1';

export function defaults() {
  return {
    version: 1,
    started: false,
    createdAt: Date.now(),
    lastSeen: Date.now(),
    playSeconds: 0,
    settings: {
      volumes: { master: 0.9, music: 0.75, wind: 0.55, snow: 0.45, rails: 0.5, fire: 0.6, rain: 0.5, sfx: 0.7 },
      clockMode: 'cycle', // cycle | real | fixed
      dayMinutes: 24,
      fixedHour: 21,
      weatherMode: 'auto', // auto | clear | snow | blizzard | ice | aurora
      quality: 'auto', // auto | high | low
      showHints: true,
      musicOn: true,
      character: { hair: '#5a3a2a', sweater: '#b5523b', scarf: '#e9c46a', pants: '#3d4a5c', skin: '#f1c7a5' },
    },
    world: { hour: 20.5, travel: 0, speed: 1, lights: true, whistleCount: 0, route: 'auto' },
    player: { x: 0, car: 'salotto' },
    cat: { name: 'Fiocco', affection: 0, fedAt: 0, color: 'ginger' },
    cars: {}, // personalizzazioni per vagone
    greenhouse: { pots: [] },
    pantry: {}, // cibi preparati
    harvest: {}, // raccolto della serra
    paintings: [], // { id, w, h, data, title, createdAt }
    crafts: {}, // decorazioni create { tipo: quantità }
    knits: [], // { id, kind, colors }
    diary: [], // { ts, text }
    library: { read: {}, bookmarks: {}, notes: {}, custom: [], last: null },
    stats: { teas: 0, meals: 0, pets: 0, pages: 0, harvests: 0, nights: 0 },
    music: { track: 0 },
    travelers: { stops: 0, nextStopAt: 0, aboard: [], met: {}, gifts: [], order: 0, unlocked: { tracks: [], recipes: [], plants: [] } },
  };
}

function merge(base, data) {
  if (data === undefined || data === null) return base;
  if (Array.isArray(base)) return Array.isArray(data) ? data : base;
  if (typeof base === 'object' && base !== null) {
    if (typeof data !== 'object') return base;
    const out = { ...data };
    for (const k of Object.keys(base)) out[k] = merge(base[k], data[k]);
    return out;
  }
  return typeof data === typeof base ? data : base;
}

let storageOk = true;
export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaults();
    return merge(defaults(), JSON.parse(raw));
  } catch (e) {
    storageOk = false;
    return defaults();
  }
}

export function hasSave() {
  try {
    const raw = localStorage.getItem(KEY);
    return !!raw && JSON.parse(raw).started;
  } catch (e) {
    return false;
  }
}

export function persist(state) {
  try {
    state.lastSeen = Date.now();
    localStorage.setItem(KEY, JSON.stringify(state));
    storageOk = true;
    return true;
  } catch (e) {
    storageOk = false;
    return false;
  }
}

export function wipe() {
  try { localStorage.removeItem(KEY); } catch (e) { /* niente */ }
}

export const storageAvailable = () => storageOk;
