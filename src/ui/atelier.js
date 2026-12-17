// Atelier: pittura pixel su tela, lavoro a maglia, decorazioni di carta.

import { h, btn, openPanel, closePanel, toast, segmented, swatches } from './dom.js';
import { audio } from '../core/audio.js';
import { makeCanvas } from '../core/util.js';

const PAL = ['#f2ece0', '#2a2430', '#5a5a6a', '#9aa0b0', '#ffffff', '#c8d8ec', '#6a9ad8', '#2a4a7a', '#1a2a4a', '#3f6f4a', '#8ac07a', '#e8c86a', '#e8904a', '#c8504a', '#8a4a6a', '#a8784e'];
const PW = 32, PH = 24;

export function openPaint(g) {
  const data = new Uint8Array(PW * PH); // indici della tavolozza (0 = carta)
  let color = 6, tool = 'brush';
  const undo = [];
  const [live, lctx] = makeCanvas(PW, PH);
  g.currentPainting = live;
  const cv = h('canvas.paintcanvas', { width: PW, height: PH });
  const ctx = cv.getContext('2d');
  const redraw = () => {
    for (let i = 0; i < data.length; i++) { ctx.fillStyle = PAL[data[i]]; ctx.fillRect(i % PW, Math.floor(i / PW), 1, 1); }
    lctx.drawImage(cv, 0, 0);
  };
  const pt = (e) => {
    const r = cv.getBoundingClientRect();
    return [Math.floor(((e.clientX - r.left) / r.width) * PW), Math.floor(((e.clientY - r.top) / r.height) * PH)];
  };
  const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < PW && y < PH) data[y * PW + x] = c; };
  const fill = (x, y, c) => {
    const from = data[y * PW + x];
    if (from === c) return;
    const st = [[x, y]];
    while (st.length) {
      const [px, py] = st.pop();
      if (px < 0 || py < 0 || px >= PW || py >= PH || data[py * PW + px] !== from) continue;
      data[py * PW + px] = c;
      st.push([px + 1, py], [px - 1, py], [px, py + 1], [px, py - 1]);
    }
  };
  let drawing = false, lastP = null;
  const stroke = (x, y) => {
    const c = tool === 'eraser' ? 0 : color;
    const size = tool === 'big' ? 2 : 1;
    const plot = (a, b) => { for (let i = 0; i < size; i++) for (let j = 0; j < size; j++) put(a + i, b + j, c); };
    if (lastP) {
      const [x0, y0] = lastP;
      const n = Math.max(Math.abs(x - x0), Math.abs(y - y0));
      for (let k = 0; k <= n; k++) plot(Math.round(x0 + ((x - x0) * k) / (n || 1)), Math.round(y0 + ((y - y0) * k) / (n || 1)));
    } else plot(x, y);
    lastP = [x, y];
  };
  cv.addEventListener('pointerdown', (e) => {
    e.preventDefault(); e.stopPropagation();
    cv.setPointerCapture(e.pointerId);
    undo.push(data.slice()); if (undo.length > 30) undo.shift();
    const [x, y] = pt(e);
    if (tool === 'fill') { fill(x, y, color); audio.play('brush', { gain: 0.8, rate: 0.7 }); redraw(); return; }
    drawing = true; lastP = null; stroke(x, y); redraw();
    audio.play('brush', { gain: 0.5 });
  });
  cv.addEventListener('pointermove', (e) => { if (!drawing) return; const [x, y] = pt(e); stroke(x, y); redraw(); });
  const end = () => { drawing = false; lastP = null; };
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);

  const palEl = h('div.palette');
  PAL.forEach((c, i) => palEl.append(h('button.sw' + (i === color ? '.on' : ''), { type: 'button', style: { background: c }, 'aria-label': 'Colore ' + c, onclick: (e) => { e.stopPropagation(); color = i; if (tool === 'eraser') setTool('brush'); palEl.querySelectorAll('.sw').forEach((s, j) => s.classList.toggle('on', j === i)); } })));
  const toolsEl = h('div.seg');
  const setTool = (t) => { tool = t; toolsEl.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.t === t)); };
  for (const [t, label] of [['brush', 'Pennello'], ['big', 'Pennello largo'], ['fill', 'Secchiello'], ['eraser', 'Gomma']]) {
    const b = h('button', { type: 'button', 'data-t': t, onclick: (e) => { e.stopPropagation(); setTool(t); } }, label);
    toolsEl.append(b);
  }
  setTool('brush');
  const title = h('input', { type: 'text', placeholder: 'Titolo del quadro', maxLength: 40 });
  // suggerimento: parti da uno sfondo invernale
  const preset = (kind) => {
    undo.push(data.slice());
    for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
      let c = 0;
      if (kind === 'night') c = y < 14 ? (y < 6 ? 8 : 7) : y < 17 ? 5 : 4;
      if (kind === 'day') c = y < 12 ? 6 : y < 16 ? 5 : 4;
      if (kind === 'sunset') c = y < 6 ? 14 : y < 11 ? 13 : y < 14 ? 12 : y < 17 ? 5 : 4;
      data[y * PW + x] = c;
    }
    redraw();
  };
  const save = (hang) => {
    const id = 'p' + Date.now().toString(36);
    const p = { id, w: PW, h: PH, palette: PAL, data: Array.from(data, (v) => v.toString(36)).join(''), title: title.value.trim() || 'Senza titolo', createdAt: Date.now() };
    g.save.paintings.push(p);
    g.journey.event('paint');
    g.persist();
    audio.play('chime', { gain: 0.7 });
    if (hang) {
      const car = g.train.car('salotto');
      g.actions.addDecor(car, { type: 'frame', y: 12, w: 24, h: 19, painting: id, decor: true });
      closePanel(true);
      toast('Il quadro è appeso in salotto. Con «Arreda» puoi spostarlo o portarlo in un altro vagone.', 4500);
    } else toast('Quadro salvato. Puoi appenderlo in qualsiasi vagone da «Arreda».');
  };
  redraw();
  openPanel({
    title: 'Cavalletto', subtitle: 'Dipingi a piccoli tocchi. Non esistono errori, solo neve nuova.', wide: true,
    body: h('div.paint', {},
      h('div.paintleft', {}, cv),
      h('div.stack', {},
        palEl, toolsEl,
        h('div.row', {},
          btn('Annulla', () => { if (undo.length) { data.set(undo.pop()); redraw(); } }, { cls: 'btn.soft', icon: 'undo' }),
          btn('Tela bianca', () => { undo.push(data.slice()); data.fill(0); redraw(); }, { cls: 'btn.soft', icon: 'eraser' })),
        h('div.row', {}, h('span.note', {}, 'Sfondi:'), btn('Notte', () => preset('night'), { cls: 'btn.chip' }), btn('Giorno', () => preset('day'), { cls: 'btn.chip' }), btn('Tramonto', () => preset('sunset'), { cls: 'btn.chip' })),
        title,
        h('div.row', {}, btn('Salva', () => save(false), { cls: 'btn.soft', icon: 'check' }), btn('Salva e appendi', () => save(true), { cls: 'btn.primary', icon: 'brush' })))),
    onClose: () => { g.player.stopActivity(); setTimeout(() => { g.currentPainting = null; }, 1500); },
  });
}

// ---------------- maglia ----------------
const YARN = ['#c8504a', '#e8c86a', '#6a9ad8', '#8ac07a', '#f2ede2', '#8a4a6a', '#3a3a4a', '#e8904a', '#5a8a8a', '#c87ad8'];
export function openKnit(g) {
  let kind = 'sciarpa', pattern = 'righe', c1 = YARN[0], c2 = YARN[4];
  let rows = 0;
  const TOTAL = 24;
  const pv = h('canvas.knitpreview', { width: 40, height: TOTAL * 2 });
  const px = pv.getContext('2d');
  const colAt = (r, i) => {
    if (pattern === 'tinta') return c1;
    if (pattern === 'righe') return Math.floor(r / 3) % 2 ? c2 : c1;
    if (pattern === 'rombi') { const k = Math.abs(((i + r) % 8) - 4) + Math.abs(((i - r + 64) % 8) - 4); return k < 3 ? c2 : c1; }
    // nordico: bande con stelle
    const band = r % 12;
    if (band === 0 || band === 11) return c2;
    if (band >= 4 && band <= 7) return ((i + (band % 2)) % 4 === 0) ? c2 : c1;
    return c1;
  };
  const draw = () => {
    px.clearRect(0, 0, 40, TOTAL * 2);
    const w = kind === 'sciarpa' ? 14 : kind === 'cuscino' ? 26 : 36;
    const x0 = Math.floor((40 - w) / 2);
    for (let r = 0; r < rows; r++) for (let i = 0; i < w; i += 2) {
      px.fillStyle = colAt(r, i / 2);
      px.fillRect(x0 + i, TOTAL * 2 - 2 - r * 2, 2, 2);
      px.fillStyle = 'rgba(0,0,0,0.12)';
      px.fillRect(x0 + i + 1, TOTAL * 2 - 2 - r * 2, 1, 1);
    }
    bar.style.setProperty('--p', (rows / TOTAL) * 100 + '%');
  };
  const bar = h('div.knitbar');
  const result = h('div.row');
  const stitch = h('button.btn.primary.big', { type: 'button', onclick: (e) => {
    e.stopPropagation();
    if (rows >= TOTAL) return;
    rows = Math.min(TOTAL, rows + 2);
    audio.play('knit', { gain: 0.7 }); audio.play('knit', { gain: 0.5, when: 0.09, rate: 1.1 });
    draw();
    if (rows >= TOTAL) finish();
  } }, 'Un punto, poi un altro');
  const finish = () => {
    const id = 'k' + Date.now().toString(36);
    g.save.knits.push({ id, kind, colors: [c1, c2], pattern, createdAt: Date.now() });
    audio.play('chime', { gain: 0.7 });
    stitch.disabled = true;
    const msg = { sciarpa: 'Una sciarpa nuova! La trovi anche nel guardaroba.', plaid: 'Un plaid caldissimo. Scegli dove usarlo:', cuscino: 'Un cuscino morbido: lo puoi sistemare in qualunque vagone da «Arreda».' }[kind];
    result.replaceChildren(h('p.done-msg', {}, msg));
    if (kind === 'sciarpa') {
      result.append(btn('Indossala subito', () => { g.save.settings.character.scarf = c1; g.charSprites.setColors(g.save.settings.character); closePanel(); }, { cls: 'btn.primary' }));
    }
    if (kind === 'plaid') {
      for (const id2 of ['salotto', 'ospiti', 'locomotiva']) {
        const car = g.train.car(id2);
        result.append(btn(car.name, () => { car.theme.knit = c1; car.dirty = true; g.train.saveCar(car); toast(`Il plaid ora scalda il vagone: ${car.name}.`); closePanel(); }, { cls: 'btn.soft' }));
      }
    }
    result.append(btn('Ricomincia', () => { rows = 0; stitch.disabled = false; result.replaceChildren(); draw(); }, { cls: 'btn.soft' }));
    g.persist();
  };
  openPanel({
    title: 'Lavoro a maglia', subtitle: 'Il ritmo dei ferri, il fruscio della lana, la neve fuori.', wide: true,
    body: h('div.paint', {},
      h('div.paintleft', {}, pv, bar),
      h('div.stack', {},
        segmented([{ id: 'sciarpa', label: 'Sciarpa' }, { id: 'plaid', label: 'Plaid' }, { id: 'cuscino', label: 'Cuscino' }], kind, (v) => { kind = v; draw(); }),
        segmented([{ id: 'righe', label: 'A righe' }, { id: 'nordico', label: 'Nordico' }, { id: 'rombi', label: 'Rombi' }, { id: 'tinta', label: 'Tinta unita' }], pattern, (v) => { pattern = v; draw(); }),
        h('h3', {}, 'Lana principale'), swatches(YARN, c1, (v) => { c1 = v; draw(); }),
        h('h3', {}, 'Seconda lana'), swatches(YARN, c2, (v) => { c2 = v; draw(); }),
        stitch, result)),
    onClose: () => g.player.stopActivity(),
  });
  draw();
}

// ---------------- decorazioni ----------------
const CRAFTS = [
  { id: 'paperStar', name: 'Stella di carta', steps: ['Ritaglia la carta dorata', 'Piega le punte', 'Appendi un filo'] },
  { id: 'wreath', name: 'Ghirlanda di rami', steps: ['Intreccia i rametti', 'Aggiungi le bacche', 'Lega il nastro rosso'] },
  { id: 'garland', name: 'Festone di bandierine', steps: ['Taglia i triangoli', 'Cuci lo spago', 'Stendi il festone'] },
  { id: 'lantern', name: 'Lanterna', steps: ['Monta la cornice', 'Inserisci il vetro', 'Accendi la candela'] },
  { id: 'candle', name: 'Candela di cera d\'api', steps: ['Sciogli la cera', 'Immergi lo stoppino', 'Lascia raffreddare'] },
];
export function openCraft(g) {
  const wrap = h('div.stack');
  const list = () => {
    wrap.replaceChildren(
      h('div.cards', {}, ...CRAFTS.map((c) => h('button.card', { type: 'button', onclick: (e) => { e.stopPropagation(); audio.play('tick'); make(c); } }, h('strong', {}, c.name), h('small', {}, `Nell'inventario: ${g.save.crafts[c.id] || 0}`)))),
      h('p.note', {}, 'Le decorazioni create si sistemano nei vagoni da «Arreda». Le luci delle stelle e delle lanterne illuminano davvero la stanza.'));
  };
  const make = (c) => {
    let i = 0;
    const steps = h('ol.steps');
    const go = h('div.row');
    const render = () => {
      steps.replaceChildren(...c.steps.map((s, k) => h('li' + (k < i ? '.done' : k === i ? '.now' : ''), {}, s)));
      go.replaceChildren();
      if (i < c.steps.length) go.append(btn(c.steps[i], (e) => {
        const b = e.currentTarget; b.disabled = true; b.classList.add('working'); b.style.setProperty('--dur', '1.6s');
        audio.play(['cloth', 'tick', 'knit', 'match', 'brush'][i % 5], { gain: 0.7 });
        setTimeout(() => { i++; render(); }, 1600);
      }, { cls: 'btn.primary.progress', icon: 'play' }));
      else {
        g.save.crafts[c.id] = (g.save.crafts[c.id] || 0) + 1;
        g.persist();
        audio.play('chime', { gain: 0.7 });
        go.append(h('p.done-msg', {}, `${c.name}: fatta a mano!`),
          btn('Sistemala ora', () => { closePanel(true); g.ui.openCustomizeAdd(); }, { cls: 'btn.primary' }),
          btn('Creane un\'altra', () => list(), { cls: 'btn.soft' }));
      }
    };
    wrap.replaceChildren(btn('Tutte le decorazioni', () => list(), { cls: 'btn.link', icon: 'left' }), h('h3', {}, c.name), steps, go);
    render();
  };
  list();
  openPanel({ title: 'Banco da lavoro', subtitle: 'Carta, spago, cera e un po\' di pazienza.', body: wrap, onClose: () => g.player.stopActivity() });
}
