// Pannelli del gioco: impostazioni e mixer, diario, cucina, serra, locomotiva,
// arredamento, cannocchiale, guardaroba, crediti.

import { h, btn, icon, openPanel, closePanel, toast, slider, swatches, segmented, tabs } from './dom.js';
import { audio, TRACKS } from '../core/audio.js';
import { WEATHERS, BIOMES } from '../core/world.js';
import { RECIPES, CAT_LABELS } from '../data/recipes.js';
import { PLANTS, HARVEST_LABELS } from '../data/plants.js';
import { PALETTES } from '../train/cars.js';
import { PROPS } from '../train/props.js';
import { CAT_NAMES } from '../actors/sprites.js';
import { storageAvailable } from '../core/save.js';
import { CharacterSprites } from '../actors/sprites.js';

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

// ---------------- pausa ----------------
export function openPause(g) {
  const fs = document.fullscreenEnabled || document.webkitFullscreenEnabled;
  openPanel({
    title: 'Snowhaven',
    subtitle: `In viaggio da ${formatDuration(g.save.playSeconds)} · ${g.save.stats.nights} notti a bordo`,
    body: h('div.grid2', {},
      btn('Torna al gioco', () => closePanel(), { cls: 'btn.primary', icon: 'play' }),
      btn('Modalità Zen', () => { closePanel(true); g.ui.enterZen(); }, { cls: 'btn', icon: 'leaf' }),
      btn('Impostazioni', () => openSettings(g), { cls: 'btn', icon: 'gear' }),
      btn('Diario', () => openDiary(g), { cls: 'btn', icon: 'pen' }),
      btn('Biblioteca', () => g.ui.openLibrary(), { cls: 'btn', icon: 'book' }),
      fs ? btn('Schermo intero', () => toggleFullscreen(), { cls: 'btn', icon: 'expand' }) : null,
      btn('Menu principale', () => g.ui.backToMenu(), { cls: 'btn', icon: 'train' }),
      btn('Crediti', () => openCredits(g), { cls: 'btn', icon: 'heart' })),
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

export function openCarList(g) {
  const list = h('div.carlist');
  g.train.cars.forEach((c, i) => list.append(btn(c.name, () => { closePanel(true); g.goCarIndex(i); }, { cls: 'btn' + (c === g.player.car ? '.primary' : '') })));
  openPanel({ title: 'I vagoni', subtitle: 'Dove vuoi andare?', body: list });
}

// ---------------- impostazioni ----------------
export function openSettings(g, start) {
  const s = g.save.settings;
  const V = s.volumes;
  const vol = (label, key) => slider(label, V[key], 0, 1, 0.01, (v) => { V[key] = v; audio.volumes = V; audio.applyVolumes(); }, (v) => Math.round(v * 100) + '%');
  const audioTab = () => {
    const trackSel = h('select', { onchange: (e) => { audio.play('tune', { gain: 0.6 }); s.musicOn = true; audio.setMusicOn(true); audio.nextTrack(2, parseInt(e.target.value, 10)); } },
      ...TRACKS.map((t, i) => h('option', { value: i, selected: i === audio.trackIndex, disabled: g.journey.lockedTracks.has(i) }, g.journey.lockedTracks.has(i) ? 'Un brano che arriverà con un viaggiatore' : t.title)));
    return h('div.stack', {},
      h('h3', {}, 'Mixer'),
      vol('Generale', 'master'), vol('Musica', 'music'),
      h('div.row', {},
        btn(s.musicOn ? 'Musica accesa' : 'Musica spenta', (e) => { s.musicOn = !s.musicOn; audio.setMusicOn(s.musicOn); e.currentTarget.querySelector('span').textContent = s.musicOn ? 'Musica accesa' : 'Musica spenta'; }, { cls: 'btn.soft', icon: s.musicOn ? 'sound' : 'mute' }),
        btn('Brano successivo', () => { s.musicOn = true; audio.setMusicOn(true); audio.nextTrack(2); }, { cls: 'btn.soft', icon: 'next' }),
        h('label.inline', {}, 'Brano ', trackSel)),
      h('h3', {}, 'Ambiente'),
      vol('Vento ovattato', 'wind'), vol('Neve sui vetri', 'snow'), vol('Pioggia ghiacciata', 'rain'), vol('Rotaie', 'rails'), vol('Fuoco', 'fire'), vol('Effetti (passi, fusa, oggetti)', 'sfx'),
      h('p.note', {}, 'La musica è sempre mixata sopra i suoni d\'ambiente. Su iPhone, se non senti nulla, controlla l\'interruttore del silenzioso.'));
  };
  const worldTab = () => worldControls(g);
  const charTab = () => {
    const c = s.character;
    const apply = () => { g.charSprites.setColors(c); };
    return h('div.stack', {},
      h('h3', {}, 'Maglione'), swatches(['#b5523b', '#3d6b8a', '#6a8a4a', '#c89a3a', '#8a4a6a', '#e8e0d0', '#4a4a5a', '#d87a5a'], c.sweater, (v) => { c.sweater = v; apply(); }),
      h('h3', {}, 'Sciarpa'), swatches(['#e9c46a', '#c8504a', '#f2ede2', '#6a9ad8', '#8ac07a', '#c87ad8', '#3a3a4a'], c.scarf, (v) => { c.scarf = v; apply(); }),
      h('h3', {}, 'Capelli'), swatches(['#5a3a2a', '#2a1e1a', '#c88a4a', '#e8c890', '#8a3a2a', '#9a9aa0', '#4a3a5a'], c.hair, (v) => { c.hair = v; apply(); }),
      h('h3', {}, 'Pelle'), swatches(['#f6d8c0', '#f1c7a5', '#d8a07a', '#b07a54', '#8a5a3a', '#5a3a26'], c.skin, (v) => { c.skin = v; apply(); }),
      h('h3', {}, 'Pantaloni'), swatches(['#3d4a5c', '#5a4a3a', '#2a2a30', '#6a5a4a', '#4a5a4a'], c.pants, (v) => { c.pants = v; apply(); }));
  };
  const catTab = () => {
    const name = h('input', { type: 'text', value: g.save.cat.name, maxLength: 20, oninput: (e) => { g.save.cat.name = e.target.value.trim() || 'Fiocco'; } });
    return h('div.stack', {},
      h('label.field', {}, h('span', {}, 'Nome del gatto'), name),
      h('h3', {}, 'Mantello'),
      segmented(Object.entries(CAT_NAMES).map(([id, label]) => ({ id, label })), g.save.cat.color, (v) => { g.save.cat.color = v; g.catSprites.setColor(v); }),
      h('p.note', {}, `Coccole ricevute: ${g.save.stats.pets}. Il gatto è libero di andare dove vuole; se lo tocchi, ti raggiunge.`),
      btn('Chiama il gatto', () => { closePanel(true); g.cat.callOver(); }, { cls: 'btn.soft', icon: 'heart' }));
  };
  const gfxTab = () => h('div.stack', {},
    h('h3', {}, 'Qualità grafica'),
    segmented([{ id: 'auto', label: 'Automatica' }, { id: 'high', label: 'Alta' }, { id: 'low', label: 'Risparmio' }], s.quality, (v) => { s.quality = v; }),
    h('p.note', {}, 'In automatico il gioco riduce le particelle se il dispositivo fatica a mantenere 60 fotogrammi al secondo.'),
    (document.fullscreenEnabled || document.webkitFullscreenEnabled) ? btn('Schermo intero', () => toggleFullscreen(), { cls: 'btn.soft', icon: 'expand' }) : h('p.note', {}, 'Su iPhone puoi aggiungere Snowhaven alla schermata Home (Condividi → Aggiungi alla schermata Home) per giocare a tutto schermo.'),
    h('h3', {}, 'Dati'),
    h('p.note', {}, storageAvailable() ? 'Il viaggio si salva da solo su questo dispositivo, ogni pochi secondi e quando chiudi la pagina.' : 'Il browser non permette di salvare (navigazione privata?): i progressi resteranno solo finché la pagina è aperta.'),
    h('div.row', {},
      btn('Esporta il salvataggio', () => exportSave(g), { cls: 'btn.soft' }),
      btn('Importa', () => importSave(g), { cls: 'btn.soft' })));
  const defs = [
    { label: 'Audio', render: audioTab }, { label: 'Tempo e meteo', render: worldTab }, { label: 'Personaggio', render: charTab },
    { label: 'Gatto', render: catTab }, { label: 'Grafica e dati', render: gfxTab },
  ];
  const idx = { audio: 0, world: 1, char: 2, cat: 3, gfx: 4 }[start] || 0;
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

// ---------------- locomotiva ----------------
export function openLoco(g) {
  const w = g.save.world;
  const sp = slider('Velocità', g.world.speedTarget, 0, 2, 0.05, (v) => g.world.setSpeed(v), (v) => (v < 0.05 ? 'fermo' : v < 0.7 ? 'adagio' : v < 1.3 ? 'andatura di crociera' : 'spedito'));
  const body = h('div.stack', {},
    sp,
    h('div.row', {},
      btn('Fischio', () => g.actions.whistle(), { cls: 'btn.soft', icon: 'sound' }),
      btn(w.lights !== false ? 'Spegni le luci del treno' : 'Accendi le luci del treno', (e) => { w.lights = w.lights === false; e.currentTarget.querySelector('span').textContent = w.lights !== false ? 'Spegni le luci del treno' : 'Accendi le luci del treno'; }, { cls: 'btn.soft', icon: 'sun' })),
    h('h3', {}, 'Livrea del treno'),
    swatches(['#6e2a2e', '#2f4f4a', '#2a3a5a', '#3a3a42', '#7a5a2a', '#5a2a4a', '#e8e0d0'], w.livery || '#6e2a2e', (v) => { w.livery = v; g.world.palKey = -1; g.train.cars.forEach((c) => { c.shellVer = -1; c.ext = null; }); }),
    worldControls(g),
    h('p.note', {}, 'Il treno non ha bisogno di carburante né di manutenzione: il focolare arde da sé. Puoi soltanto goderti il viaggio.'));
  openPanel({ title: 'Banco di guida', subtitle: `Distanza percorsa: ${Math.round(g.world.travel / 340).toLocaleString('it-IT')} km · fischi: ${w.whistleCount || 0}`, body, wide: true, onClose: () => g.player.stopActivity() });
}

// ---------------- diario ----------------
export function openDiary(g) {
  const list = h('div.diary-list');
  const render = () => {
    list.replaceChildren();
    const entries = [...g.save.diary].sort((a, b) => b.ts - a.ts);
    if (!entries.length) list.append(h('p.note', {}, 'Le pagine sono ancora bianche. Scrivi qualcosa: un pensiero, un sogno, il colore del cielo di stasera.'));
    for (const e of entries) {
      const d = new Date(e.ts);
      list.append(h('article.entry', {},
        h('header', {}, h('time', {}, d.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + ' · ' + d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })),
          btn('', () => confirm(g, 'Strappare la pagina?', 'Questa pagina del diario verrà cancellata.', 'Cancella', () => { g.save.diary = g.save.diary.filter((x) => x !== e); g.persist(); openDiary(g); }), { cls: 'iconbtn.small', icon: 'trash', title: 'Cancella' })),
        h('p', {}, e.text)));
    }
  };
  const ta = h('textarea', { placeholder: 'Caro diario, stasera…', rows: 4, maxLength: 4000 });
  const draftKey = 'snowhaven.diary.draft';
  try { ta.value = localStorage.getItem(draftKey) || ''; } catch (e) { /* niente */ }
  ta.addEventListener('input', () => { try { localStorage.setItem(draftKey, ta.value); } catch (e) { /* niente */ } });
  const weather = WEATHERS[g.world.weatherId].label.toLowerCase();
  const prompts = [`Fuori: ${weather}. Cosa vedi dal finestrino?`, 'Una cosa piccola che oggi ti ha fatto bene.', 'Un posto dove vorresti che il treno passasse.', 'Che cosa sta facendo il gatto in questo momento?', 'Un ricordo che sa di inverno.'];
  const body = h('div.stack', {},
    h('div.compose', {}, ta,
      h('div.row', {},
        h('span.note', {}, prompts[Math.floor(Math.random() * prompts.length)]),
        btn('Scrivi', () => {
          const text = ta.value.trim();
          if (!text) return;
          g.save.diary.push({ ts: Date.now(), text, hour: g.world.hour, weather: g.world.weatherId });
          ta.value = '';
          try { localStorage.removeItem(draftKey); } catch (e) { /* niente */ }
          audio.play('page', { gain: 0.8 });
          g.persist();
          render();
        }, { cls: 'btn.primary', icon: 'pen' }))),
    list);
  render();
  openPanel({ title: 'Diario', subtitle: 'Solo tuo. Resta su questo dispositivo.', body, wide: true, cls: 'paper' });
}

// ---------------- guardaroba ----------------
export function openOutfit(g) {
  const c = g.save.settings.character;
  const preview = h('canvas.preview', { width: 26, height: 38 });
  const draw = () => { const x = preview.getContext('2d'); x.clearRect(0, 0, 26, 38); x.drawImage(g.charSprites.get('stand', 0), 0, 0); };
  const apply = () => { g.charSprites.setColors(c); draw(); };
  const body = h('div.split', {},
    h('div.previewbox', {}, preview),
    h('div.stack', {},
      h('h3', {}, 'Maglione'), swatches(['#b5523b', '#3d6b8a', '#6a8a4a', '#c89a3a', '#8a4a6a', '#e8e0d0', '#4a4a5a', '#d87a5a'], c.sweater, (v) => { c.sweater = v; apply(); }),
      h('h3', {}, 'Sciarpa'), swatches(['#e9c46a', '#c8504a', '#f2ede2', '#6a9ad8', '#8ac07a', '#c87ad8', '#3a3a4a', ...g.save.knits.filter((k) => k.kind === 'sciarpa').map((k) => k.colors[0])], c.scarf, (v) => { c.scarf = v; apply(); }),
      h('h3', {}, 'Pantaloni'), swatches(['#3d4a5c', '#5a4a3a', '#2a2a30', '#6a5a4a', '#4a5a4a'], c.pants, (v) => { c.pants = v; apply(); })));
  openPanel({ title: 'Guardaroba', subtitle: 'Maglioni morbidi per ogni sera.', body });
  draw();
  audio.play('cloth', { gain: 0.7 });
}

// ---------------- cucina ----------------
export function openKitchen(g) {
  const wrap = h('div.kitchen');
  const showList = () => {
    const groups = {};
    for (const [id, r] of Object.entries(RECIPES)) if (!g.journey.recipeLocked(id)) (groups[r.cat] = groups[r.cat] || []).push([id, r]);
    const pantry = Object.entries(g.save.pantry).filter(([, n]) => n > 0);
    const harvest = Object.entries(g.save.harvest).filter(([, n]) => n > 0);
    wrap.replaceChildren(
      ...Object.entries(groups).map(([cat, items]) => h('section', {}, h('h3', {}, CAT_LABELS[cat]),
        h('div.cards', {}, ...items.map(([id, r]) => h('button.card', { type: 'button', onclick: (e) => { e.stopPropagation(); audio.play('tick'); showRecipe(id); } },
          h('span.swatch', { style: { background: r.colors.liquid } }), h('strong', {}, r.name), h('small', {}, r.desc)))))),
      h('section.pantry', {}, h('h3', {}, 'Dispensa'),
        pantry.length ? h('p', {}, pantry.map(([id, n]) => `${RECIPES[id].name} × ${n}`).join(' · ')) : h('p.note', {}, 'Ancora vuota. Quello che prepari si può servire sui tavolini di ogni vagone.'),
        harvest.length ? h('p.note', {}, 'Dalla serra: ' + harvest.map(([id, n]) => `${n} ${HARVEST_LABELS[id] || id}`).join(', ')) : null));
  };
  const showRecipe = (id) => {
    const r = RECIPES[id];
    let i = 0;
    const stepsEl = h('ol.steps');
    const go = h('div.row');
    const renderSteps = () => {
      stepsEl.replaceChildren(...r.steps.map((s, k) => h('li' + (k < i ? '.done' : k === i ? '.now' : ''), {}, s.label)));
      go.replaceChildren();
      if (i < r.steps.length) {
        go.append(btn(r.steps[i].label, (e) => {
          const b = e.currentTarget;
          b.disabled = true;
          b.classList.add('working');
          b.style.setProperty('--dur', r.steps[i].dur + 's');
          g.actions.cookStep(id, i, () => { i++; renderSteps(); });
        }, { cls: 'btn.primary.progress', icon: 'play' }));
      } else {
        const bonus = g.actions.finishRecipe(id);
        go.append(h('p.done-msg', {}, `${r.name}: pronto!${bonus} Lo trovi in dispensa: servilo su un tavolino o sul tavolo da pranzo.`));
        go.append(btn('Prepara altro', () => showList(), { cls: 'btn.soft' }));
        const table = g.train.car('cucina').props.find((p) => p.type === 'diningTable');
        if (table && !table.served) go.append(btn('Servi qui in cucina', () => { g.actions.serve(g.train.car('cucina'), table, id); closePanel(true); }, { cls: 'btn.primary' }));
      }
    };
    wrap.replaceChildren(h('div.recipe', {},
      btn('Tutte le ricette', () => { g.kitchen.active = false; showList(); }, { cls: 'btn.link', icon: 'left' }),
      h('h3', {}, r.name), h('p.note', {}, r.desc),
      r.bonus && g.save.harvest[r.bonus] > 0 ? h('p.bonus', {}, `Userai ${HARVEST_LABELS[r.bonus] ? 'i tuoi ' + HARVEST_LABELS[r.bonus] : r.bonus} della serra.`) : null,
      stepsEl, go));
    renderSteps();
  };
  showList();
  openPanel({ title: 'Cucina', subtitle: 'Cucinare è un piacere, mai una necessità.', body: wrap, wide: true, onClose: () => { g.kitchen = { active: false, kettle: false, pot: false, oven: false }; g.player.stopActivity(); } });
}

export function openServe(g, car, p) {
  const items = Object.entries(g.save.pantry).filter(([, n]) => n > 0);
  openPanel({
    title: 'Servi', subtitle: 'Che cosa porti in tavola?',
    body: h('div.cards', {}, ...items.map(([id, n]) => h('button.card', { type: 'button', onclick: (e) => { e.stopPropagation(); closePanel(true); g.actions.serve(car, p, id); } },
      h('span.swatch', { style: { background: RECIPES[id].colors.liquid } }), h('strong', {}, RECIPES[id].name), h('small', {}, `In dispensa: ${n}`)))),
  });
}

// ---------------- serra ----------------
export function openSeeds(g, slot) {
  openPanel({
    title: 'Semi', subtitle: 'Crescono col tempo reale, anche quando il gioco è chiuso. Non appassiscono mai.',
    body: h('div.cards', {}, ...Object.entries(PLANTS).filter(([id]) => !g.journey.plantLocked(id)).map(([id, p]) => h('button.card', { type: 'button', onclick: (e) => {
      e.stopPropagation();
      g.save.greenhouse.pots[slot] = { plant: id, plantedAt: Date.now(), bonus: 0 };
      const car = g.train.car('serra');
      const pl = g.player;
      pl.setActivity({ pose: 'crouch', car, ax: pl.x - car.x, ay: 97, face: pl.face, duration: 1.6, fps: 4 });
      audio.play('cloth', { gain: 0.6 }); audio.play('sprinkle', { gain: 0.5, when: 0.8 });
      closePanel(true);
      toast(`Hai piantato: ${p.name}. ${p.note}`, 4500);
    } }, h('span.swatch', { style: { background: p.fruit || (p.flower && p.flower[0]) || p.leaf } }), h('strong', {}, p.name), h('small', {}, `${p.minutes < 60 ? p.minutes + ' minuti' : Math.round(p.minutes / 60) + ' ora'} · ${p.harvest ? 'si raccoglie' : 'ornamentale'}`)))),
    wide: true,
  });
}

// ---------------- cannocchiale ----------------
const SKY_NOTES = [
  { t: 'Orione', d: 'Il cacciatore del cielo d\'inverno. Betelgeuse, rossastra, segna una spalla; Rigel, azzurra, un piede. Le tre stelle in fila sono la Cintura.' },
  { t: 'Sirio', d: 'Nel Cane Maggiore, è la stella più brillante del cielo notturno. Dista circa 8,6 anni luce: la luce che vedi è partita quasi nove anni fa.' },
  { t: 'Le Pleiadi', d: 'Un piccolo ammasso di stelle giovani nel Toro. A occhio nudo se ne contano sei o sette; con un binocolo diventano decine.' },
  { t: 'La Stella Polare', d: 'All\'estremità della coda dell\'Orsa Minore. Sta quasi esattamente sopra il polo nord celeste, per questo sembra non muoversi mai.' },
  { t: 'Il Triangolo invernale', d: 'Betelgeuse, Sirio e Procione formano un grande triangolo, facile da trovare nelle sere d\'inverno dell\'emisfero nord.' },
  { t: 'Castore e Polluce', d: 'I gemelli celesti. Polluce, la più luminosa delle due, è una gigante arancione; Castore è in realtà un sistema di sei stelle.' },
];
export function openTelescope(g) {
  const w = g.world;
  const clear = w.w.cloud < 0.5;
  const night = w.night > 0.6;
  let intro;
  if (!night) intro = 'È giorno: il cielo è troppo luminoso per le stelle. Ma il cannocchiale mostra i dettagli delle montagne lontane, e i corvi che volano basso.';
  else if (!clear) intro = 'Le nuvole coprono il cielo. Restano le luci dei villaggi lontani e la neve che danza nel fascio del fanale.';
  else intro = w.w.aurora > 0.4 ? 'Il cielo è limpido e l\'aurora ondeggia sopra le montagne. Tra i suoi veli si riconoscono:' : 'Il cielo è limpido. Ecco cosa si riconosce stanotte:';
  openPanel({
    title: 'Cannocchiale', subtitle: intro,
    body: h('div.stack', {}, ...(night && clear ? SKY_NOTES : SKY_NOTES.slice(0, 2)).map((n) => h('article.skynote', {}, h('h3', {}, n.t), h('p', {}, n.d))),
      btn('Leggi di più in biblioteca', () => g.ui.openLibrary('astronomia'), { cls: 'btn.soft', icon: 'book' })),
    onClose: () => g.player.stopActivity(),
  });
}

// ---------------- arredamento ----------------
export function openCustomize(g, car) {
  const th = car.theme;
  const upd = () => { car.dirty = true; car._thKey = null; g.train.saveCar(car); };
  const colors = () => h('div.stack', {},
    h('h3', {}, 'Colore delle pareti'), swatches(PALETTES.wall, th.wall, (v) => { th.wall = v; upd(); }),
    h('h3', {}, 'Motivo della carta da parati'), segmented(PALETTES.patterns, th.pattern, (v) => { th.pattern = v; upd(); }),
    h('h3', {}, 'Legno'), swatches(PALETTES.wood, th.wood, (v) => { th.wood = v; upd(); }));
  const fabrics = () => h('div.stack', {},
    h('h3', {}, 'Tessuti (divani, tende, trapunte)'), swatches(PALETTES.fabric, th.fabric, (v) => { th.fabric = v; upd(); }),
    h('h3', {}, 'Cuscini e dettagli'), swatches(PALETTES.fabric, th.accent, (v) => { th.accent = v; upd(); }),
    h('h3', {}, 'Tappeto'), swatches(PALETTES.rug, th.rug, (v) => { th.rug = v; upd(); }),
    h('h3', {}, 'Coperte a maglia'), swatches(['#c8504a', '#e8c86a', '#6a9ad8', '#8ac07a', '#f2ede2', '#8a4a6a', ...g.save.knits.filter((k) => k.kind === 'plaid').map((k) => k.colors[0])], th.knit, (v) => { th.knit = v; upd(); }),
    h('h3', {}, 'Tende'), segmented([{ id: 'open', label: 'Aperte' }, { id: 'closed', label: 'Chiuse' }], th.curtains || 'open', (v) => { th.curtains = v; upd(); }));
  const lights = () => h('div.stack', {},
    slider('Calore della luce', th.warmth, 0, 1, 0.05, (v) => { th.warmth = v; upd(); }, (v) => (v < 0.3 ? 'neutra' : v < 0.7 ? 'calda' : 'ambrata')),
    slider('Intensità', th.level, 0.4, 1.4, 0.05, (v) => { th.level = v; upd(); }, (v) => Math.round(v * 100) + '%'),
    h('h3', {}, 'Paralume'), swatches(['#f2d8a0', '#f2e8d8', '#e8b0a0', '#a8c8b0', '#c8b8e0', '#f2c070'], th.shade, (v) => { th.shade = v; upd(); }),
    h('h3', {}, 'Lucine'),
    segmented([{ id: 'on', label: 'Accese' }, { id: 'off', label: 'Spente' }], th.fairyOn === false ? 'off' : 'on', (v) => { th.fairyOn = v === 'on'; upd(); }),
    segmented(PALETTES.fairy.map((f) => ({ id: f.id, label: f.label })), th.fairy, (v) => { th.fairy = v; upd(); }),
    car.props.some((p) => p.type === 'fairy') ? null : btn('Appendi una fila di lucine', () => { g.actions.addDecor(car, { type: 'fairy', x0: 10, x1: car.w - 10, x: car.w / 2 }); upd(); closePanel(true); }, { cls: 'btn.soft', icon: 'plus' }));
  const furniture = () => h('div.stack', {},
    h('p', {}, 'Sposta mobili e decorazioni trascinandoli lungo il vagone. Puoi aggiungere quadri dipinti nell\'atelier, decorazioni create e cuscini lavorati a maglia.'),
    h('div.row', {},
      btn('Sposta gli arredi', () => { closePanel(true); g.actions.startEdit(car); }, { cls: 'btn.primary', icon: 'move' }),
      btn('Aggiungi decorazioni', () => openAddDecor(g, car), { cls: 'btn.soft', icon: 'plus' })),
    h('h3', {}, 'Ricomincia'),
    btn('Ripristina questo vagone', () => confirm(g, 'Ripristinare il vagone?', `${car.name} tornerà com'era all'inizio del viaggio. Le decorazioni create torneranno nell'inventario.`, 'Ripristina', () => {
      for (const p of car.props) if (p.craft) g.save.crafts[p.craft] = (g.save.crafts[p.craft] || 0) + 1;
      g.train.resetCar(car); g.persist();
    }), { cls: 'btn.soft', icon: 'undo' }));
  openPanel({
    title: `Arreda: ${car.name}`,
    body: tabs([{ label: 'Pareti', render: colors }, { label: 'Tessuti', render: fabrics }, { label: 'Luci', render: lights }, { label: 'Mobili', render: furniture }]),
    wide: true, onClose: () => g.persist(),
  });
}

export function openAddDecor(g, car) {
  const crafts = Object.entries(g.save.crafts).filter(([, n]) => n > 0);
  const paintings = g.save.paintings;
  const knits = g.save.knits.filter((k) => k.kind === 'cuscino' && !k.placed);
  const DEF = {
    paperStar: { type: 'paperStar', y: 14 }, wreath: { type: 'wreath', y: 16 }, garland: { type: 'garland', y: 8 },
    lantern: { type: 'lantern', y: 8 }, candle: { type: 'candle', y: 96 }, plant: { type: 'plant', seed: 3 },
  };
  const ensureEdit = () => { if (!g.edit) g.actions.startEdit(car); };
  const body = h('div.stack', {},
    h('h3', {}, 'Quadri dipinti da te'),
    paintings.length ? h('div.cards', {}, ...paintings.map((p) => {
      const c = g.paintingCanvas(p);
      const img = h('canvas.thumb', { width: p.w, height: p.h });
      img.getContext('2d').drawImage(c, 0, 0);
      return h('button.card', { type: 'button', onclick: (e) => { e.stopPropagation(); closePanel(true); ensureEdit(); g.actions.addDecor(car, { type: 'frame', y: 14, w: 24, h: 19, painting: p.id, decor: true }); } }, img, h('strong', {}, p.title || 'Senza titolo'));
    })) : h('p.note', {}, 'Dipingi qualcosa sul cavalletto dell\'atelier: potrai appenderlo qui.'),
    h('h3', {}, 'Decorazioni create'),
    crafts.length ? h('div.cards', {}, ...crafts.map(([id, n]) => h('button.card', { type: 'button', onclick: (e) => {
      e.stopPropagation(); closePanel(true); ensureEdit();
      g.save.crafts[id]--;
      g.actions.addDecor(car, { ...DEF[id], craft: id });
    } }, h('strong', {}, PROPS[DEF[id].type].label), h('small', {}, `× ${n}`)))) : h('p.note', {}, 'Al banco da lavoro dell\'atelier puoi creare stelle di carta, ghirlande, festoni, lanterne e candele.'),
    h('h3', {}, 'Lavori a maglia'),
    knits.length ? h('div.cards', {}, ...knits.map((k) => h('button.card', { type: 'button', onclick: (e) => {
      e.stopPropagation(); closePanel(true); ensureEdit();
      k.placed = true;
      g.actions.addDecor(car, { type: 'knitPillow', color: k.colors[0], color2: k.colors[1], knitId: k.id });
    } }, h('span.swatch', { style: { background: k.colors[0] } }), h('strong', {}, 'Cuscino a maglia')))) : h('p.note', {}, 'Lavora a maglia un cuscino nell\'atelier per poterlo sistemare qui.'),
    h('h3', {}, 'Sempre disponibili'),
    h('div.cards', {},
      h('button.card', { type: 'button', onclick: (e) => { e.stopPropagation(); closePanel(true); ensureEdit(); g.actions.addDecor(car, { type: 'plant', seed: Math.floor(Math.random() * 50), decor: true }); } }, h('strong', {}, 'Pianta in vaso')),
      h('button.card', { type: 'button', onclick: (e) => { e.stopPropagation(); closePanel(true); ensureEdit(); g.actions.addDecor(car, { type: 'frame', y: 14, w: 22, h: 16, seed: Math.floor(Math.random() * 9), v: Math.random() < 0.5 ? 1 : 0, decor: true }); } }, h('strong', {}, 'Paesaggio incorniciato'))));
  openPanel({ title: 'Aggiungi decorazioni', subtitle: car.name, body, wide: true });
}

export function openHangPainting(g, car, frame) {
  openPanel({
    title: 'Cambia quadro',
    body: h('div.cards', {}, ...g.save.paintings.map((p) => {
      const img = h('canvas.thumb', { width: p.w, height: p.h });
      img.getContext('2d').drawImage(g.paintingCanvas(p), 0, 0);
      return h('button.card', { type: 'button', onclick: (e) => { e.stopPropagation(); frame.painting = p.id; g.train.saveCar(car); closePanel(true); } }, img, h('strong', {}, p.title || 'Senza titolo'));
    })),
  });
}

// ---------------- crediti ----------------
export function openCredits(g) {
  openPanel({
    title: 'Crediti',
    body: h('div.stack.credits', {},
      h('p', {}, 'Snowhaven è un piccolo rifugio: un treno che attraversa un inverno senza fine, dove non c\'è niente da perdere e tutto il tempo del mondo.'),
      h('h3', {}, 'Grafica, codice e musica'),
      h('p', {}, 'Tutta la pixel art è disegnata dal codice del gioco. I sei brani lofi (Brina sul vetro, Il gatto sulla stufa, Aurora lenta, Binari di notte, Tè alle cinque, Lanterne) sono composizioni originali, sintetizzate e mixate appositamente per Snowhaven: pianoforte a feltro, Rhodes, basso caldo, batteria morbida e fruscio di vinile. Il generatore è incluso nel repository (tools/music).'),
      h('p', {}, 'Gli effetti d\'ambiente (vento, neve, rotaie, fuoco, fusa) sono sintetizzati in tempo reale con la Web Audio API.'),
      h('h3', {}, 'Caratteri e dati'),
      h('p', {}, 'Caratteri Cormorant Garamond e Nunito (SIL Open Font License). Confini del mappamondo da Natural Earth tramite world-atlas (dominio pubblico); nomi dei paesi da i18n-iso-countries (licenza MIT).'),
      h('h3', {}, 'Biblioteca'),
      h('p', {}, 'Le voci della biblioteca sono testi originali scritti per il gioco, con riferimenti per approfondire.'),
      h('p.note', {}, 'Fuori può esserci qualsiasi tormenta. Dentro Snowhaven siamo sempre a casa, sempre al caldo, sempre al sicuro.')),
  });
}

// ---------------- viaggiatori ----------------
import { TRAVELERS, TRAVELER_BY_ID, WISH_LABELS } from '../data/travelers.js';

function portraitOf(g, def) {
  const c = h('canvas', { width: 16, height: 16 });
  const x = c.getContext('2d');
  x.imageSmoothingEnabled = false;
  const p = g.journey.passengers.find((q) => q.def.id === def.id);
  const spr = p ? p.sprites : (portraitOf.cache[def.id] || (portraitOf.cache[def.id] = new CharacterSprites(def.look)));
  x.drawImage(spr.get('stand', 0), 4, 0, 18, 18, -1, -1, 18, 18);
  return c;
}
portraitOf.cache = {};

export function openOffer(g, p) {
  const items = Object.entries(g.save.pantry).filter(([, n]) => n > 0);
  openPanel({
    title: `Offri a ${p.def.name}`, subtitle: 'Qualcosa di caldo, dalla dispensa.',
    body: h('div.cards', {}, ...items.map(([id, n]) => h('button.card', { type: 'button', onclick: (e) => {
      e.stopPropagation(); closePanel(true);
      g.player.walkTo(p.x + (g.player.x < p.x ? -14 : 14), () => { g.player.face = g.player.x < p.x ? 1 : -1; g.journey.offer(p, id); });
    } }, h('span.swatch', { style: { background: RECIPES[id].colors.liquid } }), h('strong', {}, RECIPES[id].name), h('small', {}, `In dispensa: ${n}`)))),
  });
}

export function openAlbum(g) {
  const T = g.save.travelers, J = g.journey;
  const info = J.nextStopInfo();
  const cards = TRAVELERS.map((def) => {
    const met = T.met[def.id];
    const aboard = J.passengers.find((q) => q.def.id === def.id && !q.gone);
    if (!met && !aboard) return h('div.tcard.unknown', {}, h('header', {}, h('div', {}, h('strong', {}, '…'), h('small', {}, 'Un viaggiatore che non hai ancora incontrato'))));
    const heard = Math.max(met ? met.heard || 0 : 0, aboard ? aboard.rec.heard || 0 : 0);
    const quotes = def.chapters.slice(0, heard).map((ch) => ch.filter((l) => !l.startsWith('>') && l !== '…').slice(-1)[0]);
    const wishDone = (met && met.wishDone) || (aboard && aboard.rec.wishDone);
    return h('div.tcard', {},
      h('header', {}, portraitOf(g, def), h('div', {}, h('strong', {}, def.name), h('small', {}, def.role + (aboard ? ' · a bordo ora' : met && met.from ? ` · da ${met.from} a ${met.to}` : '')))),
      ...quotes.map((q) => h('p.quote', {}, `«${q}»`)),
      heard === 0 ? h('p.note', {}, 'Non avete ancora parlato.') : null,
      h('div', {},
        heard >= 2 ? h('span.tag', {}, (wishDone ? 'Desiderio esaudito: ' : 'Desidera: ') + WISH_LABELS[def.wish.type].toLowerCase()) : null,
        met && met.gift ? h('span.tag', {}, 'Dono: ' + def.gift.label) : null,
        met && met.reunions ? h('span.tag', {}, `Tornato ${met.reunions} ${met.reunions === 1 ? 'volta' : 'volte'}`) : null));
  });
  const metCount = TRAVELERS.filter((d) => T.met[d.id]).length;
  openPanel({
    title: 'Album dei viaggiatori',
    subtitle: info.stopped ? `Fermi a ${info.name}.` : `Prossima fermata: ${info.name}, tra circa ${info.minutes} min. Viaggiatori conosciuti: ${metCount} su ${TRAVELERS.length}.`,
    body: h('div.album', {}, ...cards), wide: true,
  });
}

// ---------------- radio: timer per studio e buonanotte ----------------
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
