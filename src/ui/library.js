// Biblioteca del mondo: categorie, ricerca, lettura, segnalibri, volumi
// scritti dal giocatore e un mappamondo interattivo.

import { h, btn, icon, openPanel, closePanel, toast } from './dom.js';
import { audio } from '../core/audio.js';
import { CATEGORIES, ARTICLES } from '../data/library.js';
import { COUNTRY_INFO } from '../data/countries.js';

const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function allArticles(g) {
  const custom = g.save.library.custom.map((c) => ({ ...c, cat: c.cat || 'miei', custom: true, gift: c.cat === 'doni' }));
  return [...ARTICLES, ...custom];
}

export function openLibrary(g, start) {
  const L = g.save.library;
  const side = h('nav.lib-side');
  const main = h('div.lib-main');
  const search = h('input.search', { type: 'search', placeholder: 'Cerca nella biblioteca…', 'aria-label': 'Cerca' });
  let mode = { kind: 'home' };

  const readCount = () => Object.keys(L.read).filter((id) => ARTICLES.some((a) => a.id === id)).length;

  const renderSide = () => {
    const cats = [...CATEGORIES, { id: 'doni', label: 'Doni dei viaggiatori' }, { id: 'miei', label: 'I miei volumi' }];
    side.replaceChildren(
      h('div.searchwrap', {}, icon('search', 16), search),
      h('button.cat' + (mode.kind === 'home' ? '.on' : ''), { type: 'button', onclick: (e) => { e.stopPropagation(); show({ kind: 'home' }); } }, 'Ingresso'),
      h('button.cat' + (mode.kind === 'globe' ? '.on' : ''), { type: 'button', onclick: (e) => { e.stopPropagation(); show({ kind: 'globe' }); } }, 'Mappamondo'),
      h('button.cat' + (mode.kind === 'bookmarks' ? '.on' : ''), { type: 'button', onclick: (e) => { e.stopPropagation(); show({ kind: 'bookmarks' }); } }, 'Segnalibri'),
      h('div.sep'),
      ...cats.map((c) => h('button.cat' + (mode.cat === c.id ? '.on' : ''), { type: 'button', onclick: (e) => { e.stopPropagation(); show({ kind: 'cat', cat: c.id }); } }, c.label)));
  };

  const card = (a) => h('button.artcard' + (L.read[a.id] ? '.read' : ''), { type: 'button', onclick: (e) => { e.stopPropagation(); show({ kind: 'read', id: a.id }); } },
    h('span.artcat', {}, (CATEGORIES.find((c) => c.id === a.cat) || { label: a.cat === 'doni' ? 'Doni dei viaggiatori' : 'I miei volumi' }).label),
    h('strong', {}, a.title), a.sub ? h('small', {}, a.sub) : null,
    L.bookmarks[a.id] ? h('span.bm', {}, icon('bookmark', 14)) : null);

  const show = (m) => {
    mode = m;
    renderSide();
    main.scrollTop = 0;
    const arts = allArticles(g);
    if (m.kind === 'home') {
      const last = L.last && arts.find((a) => a.id === L.last);
      const unread = ARTICLES.filter((a) => !L.read[a.id]);
      const pick = unread.length ? unread[Math.floor(Math.random() * unread.length)] : ARTICLES[Math.floor(Math.random() * ARTICLES.length)];
      main.replaceChildren(
        h('div.lib-home', {},
          h('h3.serif', {}, 'Benvenuto nella biblioteca del mondo'),
          h('p', {}, `Scaffali di legno scuro, odore di carta e di cera. Hai letto ${readCount()} voci su ${ARTICLES.length}.`),
          h('div.progressbar', { style: { '--p': (readCount() / ARTICLES.length) * 100 + '%' } }),
          last ? h('div', {}, h('h4', {}, 'Riprendi da dove eri rimasto'), card(last)) : null,
          h('h4', {}, 'Un libro a caso dallo scaffale'), card(pick),
          h('h4', {}, 'Le sale'),
          h('div.catgrid', {}, ...CATEGORIES.map((c) => h('button.catcard', { type: 'button', onclick: (e) => { e.stopPropagation(); show({ kind: 'cat', cat: c.id }); } }, h('strong', {}, c.label), h('small', {}, c.desc), h('span.count', {}, `${ARTICLES.filter((a) => a.cat === c.id && L.read[a.id]).length}/${ARTICLES.filter((a) => a.cat === c.id).length}`))))));
    } else if (m.kind === 'cat') {
      const list = arts.filter((a) => a.cat === m.cat);
      const c = CATEGORIES.find((x) => x.id === m.cat);
      main.replaceChildren(h('h3.serif', {}, c ? c.label : m.cat === 'doni' ? 'Doni dei viaggiatori' : 'I miei volumi'), c ? h('p.note', {}, c.desc) : h('p.note', {}, m.cat === 'doni' ? (list.length ? 'Libri e quaderni lasciati da chi è passato su questo treno.' : 'Ancora nessuno. Alcuni viaggiatori, scendendo, lasciano un libro.') : 'Volumi scritti a bordo o aggiunti da te. La collezione cresce con te.'),
        h('div.artlist', {}, ...list.map(card)),
        m.cat === 'miei' ? h('div.row', {}, btn('Scrivi un volume', () => show({ kind: 'write' }), { cls: 'btn.primary', icon: 'pen' }), btn('Aggiungi da un file di testo', () => importText(), { cls: 'btn.soft', icon: 'plus' })) : null);
    } else if (m.kind === 'bookmarks') {
      const list = arts.filter((a) => L.bookmarks[a.id]);
      main.replaceChildren(h('h3.serif', {}, 'Segnalibri'), list.length ? h('div.artlist', {}, ...list.map(card)) : h('p.note', {}, 'Nessun segnalibro, per ora. Mentre leggi, tocca il nastrino per ritrovare una voce.'));
    } else if (m.kind === 'search') {
      const q = norm(m.q);
      const words = q.split(/\s+/).filter(Boolean);
      const scored = arts.map((a) => {
        const t = norm(a.title), b = norm((a.body || []).join(' ') + ' ' + (a.tags || []).join(' '));
        let s = 0;
        for (const w of words) { if (t.includes(w)) s += 5; if (b.includes(w)) s += 1 + Math.min(4, b.split(w).length - 1); }
        return [s, a];
      }).filter(([s]) => s > 0).sort((x, y) => y[0] - x[0]);
      main.replaceChildren(h('h3.serif', {}, `Risultati per «${m.q}»`), scored.length ? h('div.artlist', {}, ...scored.map(([, a]) => card(a))) : h('p.note', {}, 'Niente su questi scaffali. Prova con un\'altra parola, oppure scrivi tu il volume che manca.'));
    } else if (m.kind === 'read') {
      const a = arts.find((x) => x.id === m.id);
      if (!a) return show({ kind: 'home' });
      L.last = a.id;
      g.journey.event('read');
      audio.play('page', { gain: 0.8 });
      g.save.stats.pages++;
      const bm = h('button.iconbtn' + (L.bookmarks[a.id] ? '.on' : ''), { type: 'button', title: 'Segnalibro', 'aria-label': 'Segnalibro', onclick: (e) => { e.stopPropagation(); if (L.bookmarks[a.id]) delete L.bookmarks[a.id]; else L.bookmarks[a.id] = Date.now(); bm.classList.toggle('on'); audio.play('page', { gain: 0.4, rate: 1.4 }); } }, icon('bookmark', 18));
      const idx = arts.filter((x) => x.cat === a.cat);
      const pos = idx.indexOf(a);
      const prev = idx[pos - 1], next = idx[pos + 1];
      const article = h('article.reader', {},
        h('header', {}, h('span.artcat', {}, (CATEGORIES.find((c) => c.id === a.cat) || { label: a.cat === 'doni' ? 'Doni dei viaggiatori' : 'I miei volumi' }).label), h('div.row.space', {}, h('h3.serif', {}, a.title), bm)),
        a.sub ? h('p.lead', {}, a.sub) : null,
        ...(a.body || []).map((p) => (p.startsWith('## ') ? h('h4', {}, p.slice(3)) : h('p', {}, p))),
        a.refs && a.refs.length ? h('footer', {}, h('h4', {}, 'Per approfondire'), h('ul', {}, ...a.refs.map((r) => h('li', {}, r)))) : null,
        a.gift ? h('p.note', {}, `Dono di ${a.by}, lasciato nella vetrina della carrozza degli ospiti.`) : a.custom ? h('div.row', {}, h('span.note', {}, `Scritto a bordo il ${new Date(a.createdAt).toLocaleDateString('it-IT')}`), btn('Modifica', () => show({ kind: 'write', id: a.id }), { cls: 'btn.soft', icon: 'pen' })) : null,
        h('nav.row.space', {},
          prev ? btn(prev.title, () => show({ kind: 'read', id: prev.id }), { cls: 'btn.link', icon: 'left' }) : h('span'),
          next ? btn(next.title, () => show({ kind: 'read', id: next.id }), { cls: 'btn.link', icon: 'right' }) : h('span')));
      main.replaceChildren(article);
      // segna come letta quando si arriva in fondo o dopo un po'
      const mark = () => { if (!L.read[a.id]) { L.read[a.id] = Date.now(); g.persist(); } };
      clearTimeout(main._t);
      main._t = setTimeout(mark, 25000);
      main.onscroll = () => { if (main.scrollTop + main.clientHeight > main.scrollHeight - 40) mark(); };
    } else if (m.kind === 'write') {
      const ex = m.id ? L.custom.find((c) => c.id === m.id) : null;
      const title = h('input', { type: 'text', placeholder: 'Titolo del volume', maxLength: 80, value: ex ? ex.title : '' });
      const sub = h('input', { type: 'text', placeholder: 'Sottotitolo (facoltativo)', maxLength: 120, value: ex ? ex.sub || '' : '' });
      const body = h('textarea', { rows: 10, placeholder: 'Scrivi qui. Lascia una riga vuota tra un paragrafo e l\'altro.', value: ex ? ex.body.join('\n\n') : '' });
      main.replaceChildren(h('h3.serif', {}, ex ? 'Modifica il volume' : 'Scrivi un volume'), h('div.stack', {}, title, sub, body,
        h('div.row', {},
          btn('Rilega e metti sullo scaffale', () => {
            const t = title.value.trim();
            const paras = body.value.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
            if (!t || !paras.length) { toast('Servono un titolo e almeno un paragrafo.'); return; }
            if (ex) Object.assign(ex, { title: t, sub: sub.value.trim(), body: paras });
            else L.custom.push({ id: 'c' + Date.now().toString(36), title: t, sub: sub.value.trim(), body: paras, createdAt: Date.now() });
            g.persist();
            audio.play('chime', { gain: 0.7 });
            show({ kind: 'cat', cat: 'miei' });
          }, { cls: 'btn.primary', icon: 'book' }),
          ex ? btn('Togli dallo scaffale', () => { L.custom = L.custom.filter((c) => c !== ex); delete L.bookmarks[ex.id]; g.persist(); show({ kind: 'cat', cat: 'miei' }); }, { cls: 'btn.soft', icon: 'trash' }) : null)));
    } else if (m.kind === 'globe') {
      main.replaceChildren(globeView(g, (id) => show({ kind: 'read', id })));
    }
  };

  const importText = () => {
    const inp = h('input', { type: 'file', accept: '.txt,.md,text/plain', onchange: async (e) => {
      const f = e.target.files[0]; if (!f) return;
      const text = (await f.text()).slice(0, 200000);
      const paras = text.split(/\n\s*\n/).map((s) => s.replace(/\s+/g, ' ').trim()).filter(Boolean);
      L.custom.push({ id: 'c' + Date.now().toString(36), title: f.name.replace(/\.[^.]+$/, ''), sub: 'Aggiunto dalla tua raccolta', body: paras, createdAt: Date.now() });
      g.persist();
      toast('Nuovo volume sullo scaffale.');
      show({ kind: 'cat', cat: 'miei' });
    } });
    inp.click();
  };

  let st;
  search.addEventListener('input', () => { clearTimeout(st); st = setTimeout(() => { const q = search.value.trim(); if (q.length > 1) show({ kind: 'search', q }); else if (!q) show({ kind: 'home' }); }, 220); });
  search.addEventListener('keydown', (e) => e.stopPropagation());

  openPanel({ title: 'Biblioteca del mondo', body: h('div.library', {}, side, main), wide: true, cls: 'libsheet', onClose: () => { if (g.player.activity && ['read', 'reach'].includes(g.player.activity.pose)) { /* resta seduto a leggere */ } g.persist(); } });
  if (start === 'globe') show({ kind: 'globe' });
  else if (start === 'write') show({ kind: 'write' });
  else if (start && CATEGORIES.some((c) => c.id === start)) show({ kind: 'cat', cat: start });
  else show({ kind: 'home' });
}

// ---------------- mappamondo ----------------
let WORLD = null;
function globeView(g, openArticle) {
  const wrap = h('div.globe');
  const cv = h('canvas.globecanvas', { width: 10, height: 10 });
  const info = h('div.globeinfo', {}, h('p.note', {}, 'Trascina per far girare il mappamondo. Tocca un paese per conoscerlo.'));
  wrap.append(cv, info);
  let lambda = -12, phi = -38, sel = null, dragging = null, auto = true, raf = 0;
  const ctx = cv.getContext('2d');
  const size = () => {
    const r = wrap.getBoundingClientRect();
    const s = Math.max(200, Math.min(r.width > 600 ? r.width * 0.55 : r.width, 420));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = s * dpr; cv.height = s * dpr; cv.style.width = s + 'px'; cv.style.height = s + 'px';
  };
  const D = Math.PI / 180;
  const proj = (lon, lat, R, cx, cy) => {
    const l = (lon + lambda) * D, p = lat * D, p0 = phi * D;
    const cosc = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l);
    let x = Math.cos(p) * Math.sin(l);
    let y = Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l);
    if (cosc < 0) { const k = Math.hypot(x, y) || 1; x /= k; y /= k; }
    return [cx + x * R, cy - y * R, cosc >= 0];
  };
  const inv = (sx, sy, R, cx, cy) => {
    const x = (sx - cx) / R, y = -(sy - cy) / R;
    const rho = Math.hypot(x, y);
    if (rho > 1) return null;
    const c = Math.asin(rho), p0 = phi * D;
    const lat = Math.asin(Math.cos(c) * Math.sin(p0) + (rho ? (y * Math.sin(c) * Math.cos(p0)) / rho : 0));
    const lon = Math.atan2(x * Math.sin(c), rho * Math.cos(c) * Math.cos(p0) - y * Math.sin(c) * Math.sin(p0));
    return [lon / D - lambda, lat / D];
  };
  const draw = () => {
    if (!WORLD) return;
    const W = cv.width, H = cv.height, R = W * 0.46, cx = W / 2, cy = H / 2;
    ctx.clearRect(0, 0, W, H);
    // oceano
    const og = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.1, cx, cy, R);
    og.addColorStop(0, '#4f86b8'); og.addColorStop(1, '#1f3f66');
    ctx.fillStyle = og; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    // reticolo
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1;
    for (let lat = -60; lat <= 60; lat += 30) { ctx.beginPath(); let first = true; for (let lon = -180; lon <= 180; lon += 6) { const [x, y, v] = proj(lon, lat, R, cx, cy); if (!v) { first = true; continue; } first ? ctx.moveTo(x, y) : ctx.lineTo(x, y); first = false; } ctx.stroke(); }
    for (let lon = -180; lon < 180; lon += 30) { ctx.beginPath(); let first = true; for (let lat = -90; lat <= 90; lat += 6) { const [x, y, v] = proj(lon, lat, R, cx, cy); if (!v) { first = true; continue; } first ? ctx.moveTo(x, y) : ctx.lineTo(x, y); first = false; } ctx.stroke(); }
    // paesi
    for (const c of WORLD) {
      const isSel = sel === c;
      const known = COUNTRY_INFO[c.a];
      ctx.fillStyle = isSel ? '#f2c46a' : known ? '#9cc48a' : '#86b07a';
      ctx.strokeStyle = isSel ? '#fff4d8' : 'rgba(30,50,40,0.55)';
      ctx.lineWidth = isSel ? 2 : 0.8;
      for (const ring of c.r) {
        let any = false;
        ctx.beginPath();
        for (let i = 0; i < ring.length; i += 2) {
          const [x, y, v] = proj(ring[i], ring[i + 1], R, cx, cy);
          if (v) any = true;
          i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        if (!any) continue;
        ctx.closePath();
        // l'Antartide e le terre ghiacciate restano bianche
        if (c.a === 'AQ' || c.a === 'GL') ctx.fillStyle = isSel ? '#f2c46a' : '#eef4fa';
        ctx.fill(); ctx.stroke();
      }
    }
    // luce
    const lg = ctx.createRadialGradient(cx - R * 0.4, cy - R * 0.45, 0, cx, cy, R * 1.05);
    lg.addColorStop(0, 'rgba(255,255,255,0.22)'); lg.addColorStop(0.5, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(0,0,30,0.35)');
    ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c8a050'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, R + 4, -2.2, 2.2 - Math.PI, true); ctx.stroke();
  };
  const loop = () => {
    if (!cv.isConnected) { cancelAnimationFrame(raf); return; }
    if (auto && !dragging) lambda += 0.08;
    draw();
    raf = requestAnimationFrame(loop);
  };
  const inside = (lon, lat, ring) => {
    let ins = false;
    for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
      const xi = ring[i], yi = ring[i + 1], xj = ring[j], yj = ring[j + 1];
      if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  };
  const pick = (e) => {
    const r = cv.getBoundingClientRect();
    const sx = ((e.clientX - r.left) / r.width) * cv.width, sy = ((e.clientY - r.top) / r.height) * cv.height;
    const ll = inv(sx, sy, cv.width * 0.46, cv.width / 2, cv.height / 2);
    if (!ll) return;
    let [lon, lat] = ll;
    lon = ((lon + 540) % 360) - 180;
    const hit = WORLD.find((c) => c.r.some((ring) => inside(lon, lat, ring)));
    sel = hit || null;
    auto = false;
    audio.play('tick', { gain: 0.7 });
    showInfo();
  };
  const showInfo = () => {
    if (!sel) { info.replaceChildren(h('p.note', {}, 'Oceano aperto. Prova a toccare una terra emersa.')); return; }
    const d = COUNTRY_INFO[sel.a];
    info.replaceChildren(
      h('h3.serif', {}, sel.n),
      d ? h('dl', {}, h('dt', {}, 'Capitale'), h('dd', {}, d.cap), h('dt', {}, 'Continente'), h('dd', {}, d.cont), d.lang ? h('dt', {}, 'Lingue') : null, d.lang ? h('dd', {}, d.lang) : null) : null,
      d && d.fact ? h('p', {}, d.fact) : h('p.note', {}, 'Un paese da scoprire. La biblioteca non ha ancora una scheda dedicata.'),
      d && d.art ? btn('Leggi la voce collegata', () => openArticle(d.art), { cls: 'btn.soft', icon: 'book' }) : null);
  };
  cv.addEventListener('pointerdown', (e) => { e.stopPropagation(); cv.setPointerCapture(e.pointerId); dragging = { x: e.clientX, y: e.clientY, l: lambda, p: phi, moved: false }; });
  cv.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - dragging.x, dy = e.clientY - dragging.y;
    if (Math.hypot(dx, dy) > 4) dragging.moved = true;
    lambda = dragging.l + dx * 0.4;
    phi = Math.max(-85, Math.min(85, dragging.p + dy * 0.4));
  });
  cv.addEventListener('pointerup', (e) => { if (dragging && !dragging.moved) pick(e); dragging = null; });
  (async () => {
    if (!WORLD) WORLD = (await import('../data/world.js')).WORLD;
    size();
    loop();
  })();
  setTimeout(size, 50);
  return wrap;
}
