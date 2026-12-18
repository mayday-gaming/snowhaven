// Pannelli condivisi: impostazioni e mixer, conferme, crediti, timer della radio.

import { h, btn, openPanel, closePanel, toast, slider, segmented, tabs } from './dom.js';
import { audio, TRACKS } from '../core/audio.js';
import { WEATHERS, BIOMES } from '../core/world.js';
import { storageAvailable } from '../core/save.js';

export function formatDuration(sec) {
  const m = Math.floor(sec / 60);
  if (m < 1) return 'pochi istanti';
  if (m < 60) return `${m} ${m === 1 ? 'minuto' : 'minuti'}`;
  const hh = Math.floor(m / 60), mm = m % 60;
  return `${hh} ${hh === 1 ? 'ora' : 'ore'}${mm ? ` e ${mm} min` : ''}`;
}

export function confirm(game, title, text, okLabel, onOk) {
  openPanel({
    title,
    body: h('div.stack', {}, h('p', {}, text), h('div.row.end', {}, btn('Annulla', () => closePanel(), { cls: 'btn.soft' }), btn(okLabel, () => { closePanel(true); onOk(); }, { cls: 'btn.primary' }))),
  });
}

export function toggleFullscreen() {
  const d = document, el = d.documentElement;
  if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
  else {
    const req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (req) Promise.resolve(req.call(el, { navigationUI: 'hide' })).then(() => { try { screen.orientation.lock('landscape').catch(() => {}); } catch (e) { /* facoltativo */ } }).catch(() => toast('Lo schermo intero non è disponibile in questo browser.'));
  }
}

export function openSettings(g, start) {
  const s = g.save.settings;
  const V = s.volumes;
  const vol = (label, key) => slider(label, V[key], 0, 1, 0.01, (v) => { V[key] = v; audio.volumes = V; audio.applyVolumes(); }, (v) => Math.round(v * 100) + '%');
  const audioTab = () => {
    const trackSel = h('select', { onchange: (e) => { audio.play('tune', { gain: 0.6 }); s.musicOn = true; audio.setMusicOn(true); audio.nextTrack(2, parseInt(e.target.value, 10)); } },
      ...TRACKS.map((t, i) => h('option', { value: i, selected: i === audio.trackIndex, disabled: audio.locked.has(i) }, audio.locked.has(i) ? 'Un brano che arriverà con un viaggiatore' : t.title)));
    return h('div.stack', {},
      h('h3', {}, 'Mixer'),
      vol('Generale', 'master'), vol('Musica', 'music'),
      h('div.row', {},
        btn(s.musicOn ? 'Musica accesa' : 'Musica spenta', (e) => { s.musicOn = !s.musicOn; audio.setMusicOn(s.musicOn); e.currentTarget.querySelector('span').textContent = s.musicOn ? 'Musica accesa' : 'Musica spenta'; }, { cls: 'btn.soft', icon: s.musicOn ? 'sound' : 'mute' }),
        btn('Brano successivo', () => { s.musicOn = true; audio.setMusicOn(true); audio.nextTrack(2); }, { cls: 'btn.soft', icon: 'next' }),
        h('label.inline', {}, 'Brano ', trackSel)),
      h('h3', {}, 'Ambiente'),
      vol('Vento ovattato', 'wind'), vol('Neve sui vetri', 'snow'), vol('Pioggia ghiacciata', 'rain'), vol('Rotaie', 'rails'), vol('Fuoco', 'fire'), vol('Effetti (raccolta, passi, campanelle)', 'sfx'),
      h('p.note', {}, 'La musica è sempre mixata sopra i suoni d\'ambiente. Su iPhone, se non senti nulla, controlla l\'interruttore del silenzioso.'));
  };
  const worldTab = () => worldControls(g);
  const gfxTab = () => h('div.stack', {},
    h('h3', {}, 'Qualità grafica'),
    segmented([{ id: 'auto', label: 'Automatica' }, { id: 'high', label: 'Alta' }, { id: 'low', label: 'Risparmio' }], s.quality, (v) => { s.quality = v; }),
    h('p.note', {}, 'In automatico il gioco riduce le particelle se il dispositivo fatica a mantenere 60 fotogrammi al secondo.'),
    (document.fullscreenEnabled || document.webkitFullscreenEnabled) ? btn('Schermo intero', () => toggleFullscreen(), { cls: 'btn.soft', icon: 'expand' }) : h('p.note', {}, 'Su iPhone puoi aggiungere Snowhaven alla schermata Home (Condividi → Aggiungi alla schermata Home) per giocare a tutto schermo.'),
    h('h3', {}, 'Dati'),
    h('p.note', {}, storageAvailable() ? 'La città si salva da sola su questo dispositivo, ogni pochi secondi e quando chiudi la pagina. Le stanze continuano a produrre anche a gioco chiuso (fino a 72 ore).' : 'Il browser non permette di salvare (navigazione privata?): i progressi resteranno solo finché la pagina è aperta.'),
    h('div.row', {},
      btn('Esporta il salvataggio', () => exportSave(g), { cls: 'btn.soft' }),
      btn('Importa', () => importSave(g), { cls: 'btn.soft' })));
  const defs = [
    { label: 'Audio', render: audioTab }, { label: 'Tempo e meteo', render: worldTab }, { label: 'Grafica e dati', render: gfxTab },
  ];
  const idx = { audio: 0, world: 1, gfx: 2 }[start] || 0;
  openPanel({ title: 'Impostazioni', body: tabs(defs, idx), wide: true, onClose: () => g.persist() });
}

function exportSave(g) {
  g.persist();
  const blob = new Blob([JSON.stringify(g.save)], { type: 'application/json' });
  const a = h('a', { href: URL.createObjectURL(blob), download: `snowhaven-${new Date().toISOString().slice(0, 10)}.json` });
  document.body.append(a); a.click(); a.remove();
}
function importSave(g) {
  const inp = h('input', { type: 'file', accept: 'application/json', onchange: async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try { const data = JSON.parse(await f.text()); if (!data.settings) throw new Error('x'); localStorage.setItem('snowhaven.save.v1', JSON.stringify(data)); location.reload(); }
    catch (err) { toast('Questo file non sembra un salvataggio di Snowhaven.'); }
  } });
  inp.click();
}

function worldControls(g) {
  const s = g.save.settings, w = g.save.world;
  const fixed = slider('Ora fissa', s.fixedHour, 0, 23.75, 0.25, (v) => { s.fixedHour = v; }, (v) => `${Math.floor(v)}:${String(Math.round((v % 1) * 60)).padStart(2, '0')}`);
  const dayLen = slider('Durata di un giorno', s.dayMinutes, 6, 120, 1, (v) => { s.dayMinutes = v; }, (v) => `${v} min`);
  return h('div.stack', {},
    h('h3', {}, 'Scorrere del tempo'),
    segmented([{ id: 'cycle', label: 'Ciclo lento' }, { id: 'real', label: 'Ora reale' }, { id: 'fixed', label: 'Ora fissa' }], s.clockMode, (v) => { s.clockMode = v; if (v === 'fixed') s.fixedHour = Math.round(g.world.hour * 4) / 4; }),
    dayLen, fixed,
    h('h3', {}, 'Meteo'),
    segmented([{ id: 'auto', label: 'Variabile' }, ...Object.entries(WEATHERS).map(([id, x]) => ({ id, label: x.label }))], s.weatherMode, (v) => g.world.setWeatherMode(v)),
    h('p.note', {}, 'Il meteo cambia sempre con gradualità. L\'aurora boreale si vede solo quando fa buio.'),
    h('h3', {}, 'Paesaggio'),
    segmented([{ id: 'auto', label: 'Viaggio libero' }, ...BIOMES.map((b) => ({ id: b.id, label: b.label }))], w.route || 'auto', (v) => { g.fadeTo(0.85, 0.8, () => { w.route = v; g.world.palKey = -1; g.fadeTo(0, 1.4); }); }),
  );
}

export function openCredits(g) {
  openPanel({
    title: 'Crediti',
    body: h('div.stack.credits', {},
      h('p', {}, 'Snowhaven è una piccola città su rotaie che attraversa un inverno senza fine: stanze da costruire, residenti da conoscere, stazioni dove scambiare e accogliere. Niente fame, niente emergenze, niente da perdere.'),
      h('h3', {}, 'Grafica, codice e musica'),
      h('p', {}, 'Tutta la pixel art è disegnata dal codice del gioco. I sei brani lofi (Brina sul vetro, Il gatto sulla stufa, Aurora lenta, Binari di notte, Tè alle cinque, Lanterne) sono composizioni originali, sintetizzate e mixate appositamente per Snowhaven: pianoforte a feltro, Rhodes, basso caldo, batteria morbida e fruscio di vinile. Il generatore è incluso nel repository (tools/music).'),
      h('p', {}, 'Gli effetti d\'ambiente (vento, neve, rotaie, fuoco, campanelle) sono sintetizzati in tempo reale con la Web Audio API.'),
      h('h3', {}, 'Caratteri e dati'),
      h('p', {}, 'Caratteri Cormorant Garamond e Nunito (SIL Open Font License). Confini del mappamondo da Natural Earth tramite world-atlas (dominio pubblico); nomi dei paesi da i18n-iso-countries (licenza MIT).'),
      h('h3', {}, 'Biblioteca'),
      h('p', {}, 'Le voci della biblioteca sono testi originali scritti per il gioco, con riferimenti per approfondire.'),
      h('p.note', {}, 'Fuori può esserci qualsiasi tormenta. Dentro Snowhaven siamo sempre a casa, sempre al caldo, sempre al sicuro.')),
  });
}

export function openRadioTimer(g) {
  const set = (kind, min) => {
    g.radioTimer = { kind, endsAt: Date.now() + min * 60000, min };
    if (!g.save.settings.musicOn) { g.save.settings.musicOn = true; audio.setMusicOn(true); }
    closePanel(true);
    toast(kind === 'study' ? `Timer di studio: ${min} minuti. La radio ti fa compagnia.` : `Buonanotte tra ${min} minuti: la musica sfumerà piano.`);
  };
  openPanel({
    title: 'Timer della radio', subtitle: 'Per studiare, lavorare o addormentarsi a bordo.',
    body: h('div.stack', {},
      h('h3', {}, 'Studio e lavoro'),
      h('div.row', {}, btn('25 minuti', () => set('study', 25), { cls: 'btn.soft' }), btn('50 minuti', () => set('study', 50), { cls: 'btn.soft' })),
      h('p.note', {}, 'Allo scadere una campanella gentile ti ricorda di fare una pausa. Magari un tè.'),
      h('h3', {}, 'Buonanotte'),
      h('div.row', {}, btn('15 minuti', () => set('sleep', 15), { cls: 'btn.soft' }), btn('30 minuti', () => set('sleep', 30), { cls: 'btn.soft' }), btn('1 ora', () => set('sleep', 60), { cls: 'btn.soft' })),
      h('p.note', {}, 'La musica si abbassa lentamente fino a spegnersi; restano il vento e le rotaie.'),
      g.radioTimer ? btn('Annulla il timer', () => { g.radioTimer = null; closePanel(); }, { cls: 'btn.soft', icon: 'close' }) : null),
  });
}
