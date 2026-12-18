// Mini-libreria DOM: creazione di elementi, icone SVG, pannelli, toast.

import { audio } from '../core/audio.js';

export function h(tag, attrs = {}, ...kids) {
  const [t, ...cls] = tag.split('.');
  const el = document.createElement(t || 'div');
  if (cls.length) el.className = cls.join(' ');
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k === 'html') el.innerHTML = v;
    else if (k in el && k !== 'list') { try { el[k] = v; } catch (e) { el.setAttribute(k, v); } }
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat()) if (k !== null && k !== undefined && k !== false) el.append(k instanceof Node ? k : document.createTextNode(String(k)));
  return el;
}

const PATHS = {
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6L6 18',
  leaf: 'M5 19c0-8 5-13 14-14-1 9-6 14-14 14zM5 19l7-7',
  brush: 'M14 4l6 6-8 8H6v-6zM4 20l2-2',
  sound: 'M4 10v4h4l5 4V6L8 10zM16 9c1.5 1.5 1.5 4.5 0 6M18.5 6.5c3 3 3 8 0 11',
  mute: 'M4 10v4h4l5 4V6L8 10zM17 9l4 6M21 9l-4 6',
  gear: 'M12 9a3 3 0 100 6 3 3 0 000-6zM12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1',
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  expand: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
  book: 'M4 5c3-1 5-1 8 1 3-2 5-2 8-1v14c-3-1-5-1-8 1-3-2-5-2-8-1zM12 6v14',
  bookmark: 'M7 4h10v16l-5-4-5 4z',
  search: 'M10.5 4a6.5 6.5 0 110 13 6.5 6.5 0 010-13zM15.5 15.5L20 20',
  globe: 'M12 3a9 9 0 110 18 9 9 0 010-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  pen: 'M4 20l4-1 11-11-3-3L5 16zM14 6l3 3',
  trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',
  plus: 'M12 5v14M5 12h14',
  check: 'M5 12l5 5 9-10',
  undo: 'M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3',
  bucket: 'M5 11l7-7 7 7-7 7zM19 14c0 2 1 3 1 4a1 1 0 01-2 0c0-1 1-2 1-4z',
  eraser: 'M4 16l9-9 6 6-6 6H7zM13 19h7',
  moon: 'M20 14A8 8 0 1110 4a7 7 0 0010 10z',
  sun: 'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5',
  train: 'M6 4h12a2 2 0 012 2v9a3 3 0 01-3 3H7a3 3 0 01-3-3V6a2 2 0 012-2zM4 11h16M8 21l2-3M16 21l-2-3M8 14.5h.01M16 14.5h.01',
  next: 'M5 5l9 7-9 7zM17 5v14',
  play: 'M7 5l12 7-12 7z',
  pause: 'M7 5h3v14H7zM14 5h3v14h-3z',
  heart: 'M12 20s-7-4.5-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.5-7 10-7 10z',
  move: 'M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3',
  info: 'M12 3a9 9 0 110 18 9 9 0 010-18zM12 11v6M12 7.5v.5',
};

export function icon(name, size = 20) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('width', size);
  s.setAttribute('height', size);
  s.setAttribute('fill', 'none');
  s.setAttribute('stroke', 'currentColor');
  s.setAttribute('stroke-width', '1.8');
  s.setAttribute('stroke-linecap', 'round');
  s.setAttribute('stroke-linejoin', 'round');
  s.classList.add('ico');
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', PATHS[name] || PATHS.info);
  s.append(p);
  return s;
}

export function btn(label, onClick, o = {}) {
  const b = h('button.' + (o.cls || 'btn'), {
    type: 'button',
    title: o.title || (typeof label === 'string' ? label : ''),
    'aria-label': o.title || (typeof label === 'string' ? label : undefined),
    onclick: (e) => { e.stopPropagation(); if (!o.silent) audio.play('tick', { gain: 0.7 }); onClick(e); },
  });
  if (o.icon) b.append(icon(o.icon, o.iconSize || 18));
  if (label) b.append(h('span', {}, label));
  if (o.disabled) b.disabled = true;
  return b;
}

// ---------- pannello modale ----------
let current = null;
export function openPanel({ title, subtitle, body, wide = false, onClose, cls = '', side = false }) {
  closePanel(true);
  const root = document.getElementById('panel');
  const box = h('div.sheet' + (wide ? '.wide' : '') + (cls ? '.' + cls : ''),
    { role: 'dialog', 'aria-modal': 'true', 'aria-label': title, onclick: (e) => e.stopPropagation(), onpointerdown: (e) => e.stopPropagation() },
    h('header.sheet-head', {},
      h('div', {}, h('h2', {}, title), subtitle ? h('p.sub', {}, subtitle) : null),
      btn('', () => closePanel(), { cls: 'iconbtn', icon: 'close', title: 'Chiudi' })),
    h('div.sheet-body', {}, body));
  root.replaceChildren(box);
  root.classList.toggle('side', side);
  root.classList.add('open');
  document.body.classList.add('panel-open');
  document.body.classList.toggle('side-open', side);
  root.onclick = side ? null : () => closePanel();
  current = { onClose, box, side };
  audio.play(side ? 'tick' : 'chime', { gain: side ? 0.4 : 0.5 });
  return box;
}

export function closePanel(silent = false) {
  const root = document.getElementById('panel');
  if (!root) return;
  const c = current;
  current = null;
  root.classList.remove('open');
  document.body.classList.remove('panel-open', 'side-open');
  root.replaceChildren();
  if (c && c.onClose) c.onClose();
  if (c && !silent) audio.play('chime2', { gain: 0.35 });
}

export const panelOpen = () => !!current;
export const modalOpen = () => !!current && !current.side;

let toastTimer = null;
export function toast(text, ms = 3200) {
  const el = document.getElementById('toast');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}

export function slider(label, value, min, max, step, onInput, fmt) {
  const out = h('span.val', {}, fmt ? fmt(value) : '');
  const input = h('input', { type: 'range', min, max, step, value, oninput: (e) => { const v = parseFloat(e.target.value); if (fmt) out.textContent = fmt(v); onInput(v); } });
  return h('label.slider', {}, h('span.lab', {}, label), input, out);
}

export function swatches(colors, current, onPick) {
  const wrap = h('div.swatches');
  for (const c of colors) {
    const b = h('button.sw' + (c === current ? '.on' : ''), {
      type: 'button', title: c, 'aria-label': 'Colore ' + c, style: { background: c },
      onclick: (e) => { e.stopPropagation(); audio.play('tick', { gain: 0.6 }); wrap.querySelectorAll('.sw').forEach((x) => x.classList.remove('on')); b.classList.add('on'); onPick(c); },
    });
    wrap.append(b);
  }
  return wrap;
}

export function segmented(options, current, onPick) {
  const wrap = h('div.seg');
  for (const o of options) {
    const b = h('button' + (o.id === current ? '.on' : ''), {
      type: 'button',
      onclick: (e) => { e.stopPropagation(); audio.play('tick', { gain: 0.6 }); wrap.querySelectorAll('button').forEach((x) => x.classList.remove('on')); b.classList.add('on'); onPick(o.id); },
    }, o.label);
    wrap.append(b);
  }
  return wrap;
}

export function tabs(defs, start = 0) {
  const bar = h('div.tabs', { role: 'tablist' });
  const content = h('div.tabc');
  const show = (i) => {
    bar.querySelectorAll('button').forEach((b, j) => b.classList.toggle('on', i === j));
    content.replaceChildren(defs[i].render());
  };
  defs.forEach((d, i) => bar.append(h('button', { type: 'button', role: 'tab', onclick: (e) => { e.stopPropagation(); audio.play('tick', { gain: 0.6 }); show(i); } }, d.label)));
  show(start);
  return h('div.tabwrap', {}, bar, content);
}
