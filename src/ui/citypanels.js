// Pannelli della città: costruzione, stanze, residenti, stazioni, cronaca.

import { h, btn, icon, openPanel, closePanel, toast, slider, swatches, segmented, panelOpen } from './dom.js';
import { audio } from '../core/audio.js';
import { ROOMS, RES, RES_ORDER, FAMILIES, SKILLS, TRAITS, MAX_LEVEL, upgradeCost, carCost, floorCost } from '../sim/data.js';
import { chapters, wishOf } from '../city/stations.js';
import { TRAVELER_BY_ID } from '../data/travelers.js';
import { WEATHERS, BIOMES } from '../core/world.js';
import { confirm, formatDuration, toggleFullscreen } from './panels.js';
import { CharacterSprites } from '../actors/sprites.js';

const traitOf = (id) => TRAITS.find((t) => t.id === id) || { label: '', note: '' };

function costRow(g, cost) {
  const c = g.city.c;
  return h('div.cost', {}, ...Object.entries(cost).filter(([, v]) => v).map(([k, v]) => {
    const ok = (c.res[k] || 0) >= v;
    return h('span.ci' + (ok ? '' : '.no'), {}, h('i', { style: { background: RES[k].color } }), `${v} ${RES[k].label.toLowerCase()}`);
  }));
}

function portrait(res, size = 16) {
  const c = h('canvas.portrait', { width: size, height: size });
  const x = c.getContext('2d');
  x.imageSmoothingEnabled = false;
  const spr = portrait.cache.get(res.id) || new CharacterSprites(res.look);
  portrait.cache.set(res.id, spr);
  x.drawImage(spr.get('stand', 0), 4, 0, 18, 18, -1, -1, 18, 18);
  return c;
}
portrait.cache = new Map();

function moodWord(m) { return m >= 85 ? 'Raggiante' : m >= 70 ? 'Felice' : m >= 55 ? 'Sereno' : m >= 40 ? 'Pensieroso' : 'Malinconico'; }
function bar(v, max = 10, cls = '') { return h('span.bar' + cls, {}, h('i', { style: { width: `${Math.max(3, (v / max) * 100)}%` } })); }

// ---------- costruzione ----------
export function openBuild(g, carIdx, floor, slot) {
  const city = g.city;
  const groups = {};
  for (const [id, T] of Object.entries(ROOMS)) (groups[T.fam] = groups[T.fam] || []).push([id, T]);
  const body = h('div.stack', {},
    ...Object.entries(FAMILIES).map(([fam, label]) => h('section', {}, h('h3', {}, label),
      h('div.cards', {}, ...(groups[fam] || []).map(([id, T]) => {
        const locked = !city.unlocked(id);
        const afford = city.canAfford(T.cost);
        const hint = g.goals && g.goals.current.go && g.goals.current.go.build === id;
        return h('button.card.room-card' + (locked ? '.locked' : afford ? '' : '.poor') + (hint ? '.hint' : ''), {
          type: 'button', disabled: locked,
          onclick: (e) => {
            e.stopPropagation();
            const r = city.build(carIdx, floor, slot, id);
            if (!r.ok) { toast(r.why); audio.play('tick', { gain: 0.5, rate: 0.6 }); return; }
            audio.play('pop', { gain: 0.8 }); audio.play('cloth', { gain: 0.5, when: 0.1 });
            closePanel(true);
            g.selected = r.room;
            g.agents.sync(false);
            if (ROOMS[id].skill && r.room.workers.length === 0) setTimeout(() => toast('Tocca la stanza per assegnarle dei lavoratori.', 3500), 600);
          },
        },
        h('div.rc-head', {}, h('i.fam', { style: { background: T.wall } }), h('strong', {}, T.label)),
        h('small', {}, locked ? `Si sblocca con ${T.pop} residenti` : T.desc),
        locked ? null : costRow(g, T.cost),
        T.out ? h('span.tag', {}, `Produce ${RES[T.out].label.toLowerCase()}${T.in ? ' da ' + Object.keys(T.in).map((k) => RES[k].label.toLowerCase()).join(', ') : ''}`) : T.housing ? h('span.tag', {}, `${T.housing} posti letto`) : T.comfort ? h('span.tag', {}, 'Benessere') : T.storage ? h('span.tag', {}, `+${T.storage} spazio per risorsa`) : null);
      })))));
  openPanel({ side: true, title: 'Costruisci', subtitle: `Vagone ${carIdx + 1}, ${floor === 0 ? 'piano terra' : floor + '° piano'}. Due stanze uguali vicine si uniscono in una più grande.`, body, wide: true });
}

export function confirmFloor(g, carIdx) {
  const car = g.city.c.cars[carIdx];
  if (car.floors >= 3) { toast('Questo vagone ha già tre piani.'); return; }
  const cost = floorCost(car.floors);
  openPanel({ side: true,
    title: 'Un piano in più', subtitle: `Il vagone ${carIdx + 1} avrà ${car.floors + 1} piani.`,
    body: h('div.stack', {}, h('p', {}, 'Si sopraeleva il vagone con travi, assi e una scala in più. Tre nuovi spazi da costruire.'), costRow(g, cost),
      h('div.row.end', {}, btn('Annulla', () => closePanel(), { cls: 'btn.soft' }), btn('Costruisci il piano', () => {
        const r = g.city.addFloor(car);
        if (!r.ok) { toast(r.why); return; }
        audio.play('pop', { gain: 0.8 }); closePanel(true);
      }, { cls: 'btn.primary' }))),
  });
}

export function confirmCar(g) {
  const cost = carCost(g.city.c.cars.length);
  openPanel({ side: true,
    title: 'Un vagone nuovo', subtitle: `Il treno avrà ${g.city.c.cars.length + 1} vagoni, più la locomotiva.`,
    body: h('div.stack', {}, h('p', {}, 'Si aggancia in coda un vagone vuoto: un piano, tre spazi, una scala.'), costRow(g, cost),
      h('div.row.end', {}, btn('Annulla', () => closePanel(), { cls: 'btn.soft' }), btn('Aggancia il vagone', () => {
        const r = g.city.addCar();
        if (!r.ok) { toast(r.why); return; }
        audio.play('whistle', { gain: 0.4, rate: 1.2 }); closePanel(true);
        g.agents.list.forEach((a) => { a.target = null; a.nextThink = 0; a.path = []; });
        g.agents.taken.clear();
        // tutto si sposta di un vagone: riposiziona i residenti
        for (const a of g.agents.list) { a.x += g.view.carX(1); a.car++; }
        g.agents.cat.x += g.view.carX(1);
        g.camX += g.view.carX(1);
      }, { cls: 'btn.primary' }))),
  });
}

// ---------- stanza ----------
export function openRoom(g, room) {
  const city = g.city, T = ROOMS[room.type];
  const render = () => {
    const kids = [];
    kids.push(h('p.note', {}, T.desc));
    if (T.out) {
      const workers = room.workers.map((id) => city.resident(id)).filter(Boolean);
      let rate = 0;
      for (const r of workers) rate += city.efficiency(r, room);
      if (T.night) rate *= g.world.isNight ? 1.6 : 0.5;
      rate *= [1, 1.6, 2.3][room.level - 1] * ((city.c.perks || {})[room.type] || 1);
      const perHour = (rate / T.cycle) * T.batch * room.size * 3600 * (24 / (g.save.settings.dayMinutes * 60)) / 24;
      void perHour;
      const perMin = ((rate / T.cycle) * T.batch * room.size * 60).toFixed(1);
      kids.push(h('div.prod', {},
        h('div', {}, h('span.lab', {}, 'Produzione'), h('strong', {}, workers.length ? `${perMin} ${RES[T.out].label.toLowerCase()} al minuto` : 'ferma: nessuno ci lavora')),
        h('div', {}, h('span.lab', {}, 'Pronto da raccogliere'), h('strong', {}, `${Math.floor(room.stock)} / ${city.stockCap(room)}`)),
        T.in ? h('div', {}, h('span.lab', {}, 'Consuma per lotto'), h('strong', {}, Object.entries(T.in).map(([k, v]) => `${v * room.size} ${RES[k].label.toLowerCase()}`).join(', '))) : null,
        room.blocked ? h('p.warn', {}, `In attesa: manca ${RES[room.blocked].label.toLowerCase()}. Non si rovina nulla, riprende appena arriva.`) : null,
        h('span.progress', {}, h('i', { style: { width: `${Math.min(100, room.progress * 100)}%` } }))));
      if (room.stock >= 1) kids.push(btn(`Raccogli ${Math.floor(room.stock)} ${RES[T.out].label.toLowerCase()}`, () => { const n = city.collect(room); audio.play('pop', { gain: 0.8 }); toast(n ? `+${n} ${RES[T.out].label.toLowerCase()}` : 'Magazzino pieno.'); render(); }, { cls: 'btn.primary', icon: 'check' }));
    }
    if (T.skill) {
      const max = city.maxWorkers(room);
      kids.push(h('h3', {}, `${T.out ? 'Lavoratori' : 'Chi se ne occupa'} · ${room.workers.length}/${max} · talento: ${SKILLS[T.skill].toLowerCase()}`));
      const list = h('div.people');
      for (const id of room.workers) {
        const r = city.resident(id);
        if (!r) continue;
        list.append(h('div.person', { onclick: (e) => { e.stopPropagation(); openResident(g, r); } }, portrait(r), h('div', {}, h('strong', {}, r.name), h('small', {}, `${SKILLS[T.skill]} ${Math.floor(r.skills[T.skill])} · ${moodWord(r.mood)}`)),
          btn('', (e) => { e && e.stopPropagation && e.stopPropagation(); city.assign(r, null); render(); }, { cls: 'iconbtn.small', icon: 'close', title: 'Togli' })));
      }
      if (room.workers.length < max) list.append(btn('Assegna qualcuno', () => pickWorker(g, room, render), { cls: 'btn.soft', icon: 'plus' }));
      kids.push(list);
    }
    if (T.housing) {
      const sleepers = city.c.residents.filter((r) => r.bed === room.id);
      kids.push(h('h3', {}, `Posti letto · ${sleepers.length}/${T.housing * room.size * room.level}`), h('p.note', {}, sleepers.map((r) => r.name).join(', ') || 'Ancora nessuno.'));
    }
    if (T.comfort) kids.push(h('p.note', {}, `Rende più sereni tutti i residenti (benessere +${Math.round(T.comfort * room.size * (0.6 + 0.4 * room.level) * 0.35)}). Qui si viene a riposare nel tempo libero.`));
    if (room.type === 'mensa') kids.push(h('div.row', {}, btn('Organizza una festa', () => { const r = city.festa(); if (!r.ok) toast(r.why); else { audio.play('chime', { gain: 0.7 }); closePanel(); } }, { cls: 'btn.soft', icon: 'heart' }), h('span.note', {}, '6 pane e 4 candele: tutti più felici per un po\'.')));
    if (room.type === 'biblioteca') kids.push(btn('Consulta la biblioteca', () => g.ui.openLibrary(), { cls: 'btn.soft', icon: 'book' }));
    if (room.type === 'musica') kids.push(btn('Timer di studio o buonanotte', () => g.ui.openRadioTimer(), { cls: 'btn.soft', icon: 'sound' }));
    // migliorie
    const actions = h('div.row');
    if (room.level < MAX_LEVEL) {
      const cost = upgradeCost(room.type, room.level, room.size);
      kids.push(h('h3', {}, `Migliora al livello ${room.level + 1}`), h('p.note', {}, T.out ? 'Produce di più e tiene più scorte; arredi più belli.' : T.housing ? 'Più posti letto e stanze più accoglienti.' : 'Effetto più forte e arredi più belli.'), costRow(g, cost));
      actions.append(btn('Migliora', () => { const r = city.upgrade(room); if (!r.ok) toast(r.why); else { audio.play('chime', { gain: 0.6 }); render(); } }, { cls: 'btn.primary', icon: 'plus' }));
    }
    actions.append(btn('Demolisci', () => confirm(g, `Demolire ${T.label.toLowerCase()}?`, 'Riavrai metà dei materiali. Chi ci lavorava resterà senza un incarico.', 'Demolisci', () => { const r = city.demolish(room); if (!r.ok) toast(r.why); else { g.selected = null; g.agents.sync(false); } }), { cls: 'btn.soft', icon: 'trash' }));
    kids.push(actions);
    box.replaceChildren(...kids.filter(Boolean));
  };
  const box = h('div.stack');
  render();
  openPanel({ side: true, title: `${T.label}${room.size > 1 ? ` · ${room.size} spazi` : ''}`, subtitle: `Livello ${room.level}`, body: box, wide: true, onClose: () => { g.selected = null; } });
}

function pickWorker(g, room, back) {
  const city = g.city, T = ROOMS[room.type];
  const people = [...city.c.residents].filter((r) => !room.workers.includes(r.id)).sort((a, b) => (b.skills[T.skill] || 0) - (a.skills[T.skill] || 0));
  openPanel({ side: true,
    title: `Chi lavora in ${T.label.toLowerCase()}?`, subtitle: `Talento richiesto: ${SKILLS[T.skill].toLowerCase()}. Chi ama questo lavoro rende di più ed è più felice.`, wide: true,
    body: h('div.people', {}, ...people.map((r) => {
      const cur = r.room && city.room(r.room);
      const love = r.likes.includes(T.skill);
      return h('button.person.pick', { type: 'button', onclick: (e) => { e.stopPropagation(); city.assign(r, room); audio.play('tick'); openRoom(g, room); } },
        portrait(r), h('div', {}, h('strong', {}, r.name + (love ? ' ♥' : '')), h('small', {}, `${SKILLS[T.skill]} ${Math.floor(r.skills[T.skill])}/10 · ${cur ? 'ora in ' + ROOMS[cur.type].label.toLowerCase() : 'senza incarico'}`)), bar(r.skills[T.skill]));
    })),
    onClose: () => { void back; },
  });
}

// ---------- residenti ----------
export function openResidents(g) {
  const city = g.city;
  const list = [...city.c.residents].sort((a, b) => (a.room ? 1 : 0) - (b.room ? 1 : 0) || b.mood - a.mood);
  const idle = list.filter((r) => !r.room).length;
  openPanel({ side: true,
    title: `Residenti · ${city.pop}/${city.housing()}`, subtitle: `Calore della città: ${city.warmth}. ${idle ? `${idle} senza incarico.` : 'Tutti hanno un incarico.'} ${city.pop >= city.housing() ? 'Per accogliere altri viaggiatori servono più posti letto.' : ''}`, wide: true,
    body: h('div.people.grid', {}, ...list.map((r) => {
      const room = r.room && city.room(r.room);
      const storyReady = r.story && g.story.ready(r);
      return h('button.person.pick', { type: 'button', onclick: (e) => { e.stopPropagation(); openResident(g, r); } },
        portrait(r), h('div', {}, h('strong', {}, r.name + (storyReady ? ' · ha qualcosa da dirti' : '')), h('small', {}, `${room ? ROOMS[room.type].label : 'Senza incarico'} · ${moodWord(r.mood)}`)), bar(r.mood, 100, '.mood'));
    })),
  });
}

export function openResident(g, r) {
  const city = g.city;
  const room = r.room && city.room(r.room);
  const bed = r.bed && city.room(r.bed);
  const mt = city.moodTarget(r);
  const tr = traitOf(r.trait);
  const friends = Object.entries(r.friends).filter(([, v]) => v > 25).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id]) => city.resident(+id)).filter(Boolean);
  const kids = [
    h('div.rhead', {}, portrait(r, 16), h('div', {}, h('p.note', {}, `${r.role ? r.role + ' · ' : ''}${tr.label}: ${tr.note}`), h('p.note', {}, `A bordo dal giorno ${r.joinedDay || 1}. Ama: ${r.likes.map((k) => SKILLS[k].toLowerCase()).join(', ')}.`))),
    h('h3', {}, `Umore · ${moodWord(r.mood)} (${Math.round(r.mood)})`), bar(r.mood, 100, '.mood'),
    h('ul.why', {}, ...mt.why.map(([t, v]) => h('li', {}, h('span', {}, t), h('b' + (v < 0 ? '.neg' : ''), {}, v > 0 ? '+' + v : v === 0 ? '·' : v)))),
    h('h3', {}, 'Talenti'),
    h('div.skills', {}, ...Object.entries(SKILLS).map(([k, label]) => h('div.skill', {}, h('span', {}, label), bar(r.skills[k]), h('b', {}, Math.floor(r.skills[k]))))),
    h('h3', {}, 'Lavoro e letto'),
    h('p', {}, `${room ? `Lavora in ${ROOMS[room.type].label.toLowerCase()}.` : 'Non ha ancora un incarico.'} ${bed ? `Dorme nelle ${ROOMS[bed.type].label.toLowerCase()}.` : 'Non ha un letto: costruisci cuccette.'}`),
    h('div.row', {}, btn(room ? 'Cambia lavoro' : 'Dai un lavoro', () => pickJob(g, r), { cls: 'btn.soft', icon: 'brush' }), room ? btn('Vai alla stanza', () => { closePanel(true); g.focusRoom(room); }, { cls: 'btn.soft', icon: 'search' }) : null),
    friends.length ? h('p.note', {}, `Amicizie: ${friends.map((f) => f.name).join(', ')}.`) : null,
  ];
  if (r.story) {
    const t = TRAVELER_BY_ID[r.story];
    const wi = wishOf(r.story);
    const heard = r.heard || 0;
    const ch = chapters(r.story);
    kids.push(h('h3', {}, 'La sua storia'));
    for (let i = 0; i < Math.min(heard, 3); i++) kids.push(h('p.quote', {}, `«${ch[i].filter((l) => !l.startsWith('>') && l !== '…').slice(-1)[0]}»`));
    if (g.story.ready(r)) kids.push(btn('Siediti e ascolta', () => { closePanel(true); g.story.talk(r); }, { cls: 'btn.primary', icon: 'heart' }));
    else if (heard === 1) kids.push(h('p.note', {}, 'Si confiderà quando si sentirà a casa (umore sereno e qualche minuto a bordo).'));
    else if (heard === 2 && !r.wishDone) kids.push(h('p.note', {}, `Desidera: ${wi.label.toLowerCase()}.`));
    else if (heard >= 3) kids.push(h('p.note', {}, `Ti ha regalato ${t.gift.label.toLowerCase()}.`));
  }
  openPanel({ side: true, title: r.name, subtitle: room ? ROOMS[room.type].label : 'Residente', body: h('div.stack.resident', {}, ...kids.filter(Boolean)), wide: true });
}

function pickJob(g, r) {
  const city = g.city;
  const rooms = city.rooms().filter((x) => ROOMS[x.type].skill && (x.workers.length < city.maxWorkers(x) || x.workers.includes(r.id)));
  rooms.sort((a, b) => (r.skills[ROOMS[b.type].skill] || 0) - (r.skills[ROOMS[a.type].skill] || 0));
  openPanel({ side: true,
    title: `Un lavoro per ${r.name}`, subtitle: 'Accanto a ogni stanza, il suo talento per quel mestiere.', wide: true,
    body: h('div.people', {},
      ...rooms.map((x) => {
        const T = ROOMS[x.type], sk = T.skill;
        return h('button.person.pick', { type: 'button', onclick: (e) => { e.stopPropagation(); city.assign(r, x); audio.play('tick'); openResident(g, r); } },
          h('i.famdot', { style: { background: T.wall } }), h('div', {}, h('strong', {}, T.label + (r.likes.includes(sk) ? ' ♥' : '')), h('small', {}, `${SKILLS[sk]} ${Math.floor(r.skills[sk])}/10 · ${x.workers.length}/${city.maxWorkers(x)} posti`)), bar(r.skills[sk]));
      }),
      r.room ? btn('Nessun incarico (tempo libero)', () => { city.assign(r, null); openResident(g, r); }, { cls: 'btn.soft' }) : null),
  });
}

// ---------- stazione ----------
export function openStation(g) {
  const st = g.city.c.station;
  if (!st) { toast('Il treno è in viaggio. Alla prossima fermata potrai scambiare.'); return; }
  const S = g.stations;
  const box = h('div.stack');
  const render = () => {
    const kids = [];
    const gift = Object.entries(st.gift || {}).filter(([, n]) => n > 0);
    if (gift.length) kids.push(h('p.note', {}, `Al nostro arrivo ci hanno regalato ${gift.map(([k, n]) => `${n} ${RES[k].label.toLowerCase()}`).join(', ')}.`));
    // arrivo
    const a = st.arrival;
    if (a && !a.done) {
      const lookRes = { id: 'arr' + g.city.c.stops };
      const name = a.name || 'Un viaggiatore';
      kids.push(h('section.arrival', {},
        h('h3', {}, 'Sul binario aspetta qualcuno'),
        h('div.person', {}, a.look ? portrait({ id: lookRes.id, look: a.look }) : null, h('div', {}, h('strong', {}, a.story ? `${name}, ${a.role.toLowerCase()}` : name), h('p.quote', {}, `«${a.line}»`),
          a.skills ? h('small', {}, Object.entries(a.skills).filter(([, v]) => v >= 4).map(([k, v]) => `${SKILLS[k]} ${v}`).join(' · ')) : null)),
        h('div.row', {},
          btn('Accogli a bordo', () => { const r = S.welcome(); if (!r.ok) toast(r.why); else { toast(`${r.resident.name} sale a bordo. Dagli un lavoro dal pannello dei residenti.`, 4500); render(); } }, { cls: 'btn.primary', icon: 'heart' }),
          btn('Non ora', () => { S.decline(); render(); }, { cls: 'btn.soft' }))));
    } else if (a && a.resident) kids.push(h('p.note', {}, `${g.city.resident(a.resident) ? g.city.resident(a.resident).name : 'Il nuovo arrivato'} ora viaggia con noi.`));
    // scambi
    kids.push(h('h3', {}, 'Scambi'));
    kids.push(h('div.trades', {}, ...st.trades.map((t, i) => {
      const [gk, gv] = Object.entries(t.give)[0], [rk, rv] = Object.entries(t.get)[0];
      return h('div.trade' + (t.done ? '.done' : ''), {},
        h('span.ci', {}, h('i', { style: { background: RES[gk].color } }), `${gv} ${RES[gk].label.toLowerCase()}`), icon('right', 14),
        h('span.ci', {}, h('i', { style: { background: RES[rk].color } }), `${rv} ${RES[rk].label.toLowerCase()}`),
        t.done ? h('small', {}, 'fatto') : btn('Scambia', () => { const r = S.trade(i); if (!r.ok) toast(r.why || 'Non disponibile.'); render(); }, { cls: 'btn.chip' }));
    })));
    // richiesta
    const q = st.request;
    kids.push(h('h3', {}, 'Una richiesta del villaggio'));
    kids.push(h('div.request', {}, h('p', {}, q.text), h('div.row', {}, h('span.ci', {}, h('i', { style: { background: RES[q.res].color } }), `${q.qty} ${RES[q.res].label.toLowerCase()}`), icon('right', 14),
      ...Object.entries(q.reward).map(([k, v]) => h('span.ci', {}, h('i', { style: { background: RES[k].color } }), `${v} ${RES[k].label.toLowerCase()}`)),
      q.done ? h('small', {}, 'Consegnato, grazie!') : btn('Consegna', () => { const r = S.fulfil(); if (!r.ok) toast(r.why); render(); }, { cls: 'btn.chip' }))));
    kids.push(h('div.row.end', {}, btn('Riparti', () => { closePanel(true); S.depart(); }, { cls: 'btn.soft', icon: 'train' })));
    box.replaceChildren(...kids);
  };
  render();
  g.ui.stationOpen = true;
  openPanel({ side: true, title: st.name, subtitle: `${st.typeLabel}. Il treno aspetta finché non riparti tu.`, body: box, wide: true, onClose: () => { g.ui.stationOpen = false; if (g.stations.phase === 'stopped') g.stations.stopT = Math.min(g.stations.stopT, 55); } });
}

// ---------- locomotiva ----------
export function openLoco(g) {
  const s = g.save.settings, w = g.save.world;
  const info = g.stations.nextInfo();
  openPanel({
    title: 'Locomotiva', subtitle: g.city.c.station ? `Fermi a ${g.city.c.station.name}.` : `Prossima fermata: ${info.name}, tra circa ${info.minutes} min.`, wide: true,
    body: h('div.stack', {},
      slider('Velocità', g.world.speedTarget, 0.3, 2, 0.05, (v) => g.world.setSpeed(v), (v) => (v < 0.7 ? 'adagio' : v < 1.3 ? 'crociera' : 'spedito')),
      h('p.note', {}, 'Più veloce si va, più spesso si incontrano stazioni. La produzione a bordo non cambia.'),
      btn('Fischio', () => audio.play('whistle', { gain: 0.8 }), { cls: 'btn.soft', icon: 'sound' }),
      h('h3', {}, 'Livrea'), swatches(['#6e2a2e', '#2f4f4a', '#2a3a5a', '#3a3a42', '#7a5a2a', '#5a2a4a', '#e8e0d0'], w.livery || '#6e2a2e', (v) => { w.livery = v; g.world.palKey = -1; }),
      h('h3', {}, 'Meteo'), segmented([{ id: 'auto', label: 'Variabile' }, ...Object.entries(WEATHERS).map(([id, x]) => ({ id, label: x.label }))], s.weatherMode, (v) => g.world.setWeatherMode(v)),
      h('h3', {}, 'Paesaggio'), segmented([{ id: 'auto', label: 'Viaggio libero' }, ...BIOMES.map((b) => ({ id: b.id, label: b.label }))], w.route || 'auto', (v) => { g.fadeTo(0.85, 0.8, () => { w.route = v; g.world.palKey = -1; g.fadeTo(0, 1.4); }); }),
      h('h3', {}, 'Tempo'), segmented([{ id: 'cycle', label: 'Ciclo lento' }, { id: 'real', label: 'Ora reale' }], s.clockMode === 'fixed' ? 'cycle' : s.clockMode, (v) => { s.clockMode = v; }),
      slider('Durata di un giorno', s.dayMinutes, 12, 120, 1, (v) => { s.dayMinutes = v; }, (v) => `${v} min`)),
  });
}

// ---------- pausa, cronaca, risorse, assenza ----------
export function openPause(g) {
  const fs = document.fullscreenEnabled || document.webkitFullscreenEnabled;
  openPanel({
    title: 'Snowhaven', subtitle: `Giorno ${g.city.c.day} · ${g.city.pop} residenti · ${g.city.c.cars.length} vagoni · in viaggio da ${formatDuration(g.save.playSeconds)}`,
    body: h('div.grid2', {},
      btn('Torna alla città', () => closePanel(), { cls: 'btn.primary', icon: 'play' }),
      btn('Modalità Zen', () => { closePanel(true); g.ui.enterZen(); }, { cls: 'btn', icon: 'leaf' }),
      btn('Residenti', () => openResidents(g), { cls: 'btn', icon: 'heart' }),
      btn('Cronaca di bordo', () => openChronicle(g), { cls: 'btn', icon: 'pen' }),
      btn('Biblioteca', () => g.ui.openLibrary(), { cls: 'btn', icon: 'book' }),
      btn('Locomotiva', () => openLoco(g), { cls: 'btn', icon: 'train' }),
      btn('Audio e musica', () => g.ui.openSettings('audio'), { cls: 'btn', icon: 'sound' }),
      btn('Impostazioni', () => g.ui.openSettings('world'), { cls: 'btn', icon: 'gear' }),
      fs ? btn('Schermo intero', () => toggleFullscreen(), { cls: 'btn', icon: 'expand' }) : null,
      btn('Menu principale', () => g.ui.backToMenu(), { cls: 'btn', icon: 'menu' })),
  });
}

export function openChronicle(g) {
  const items = [...g.city.c.chronicle].reverse();
  openPanel({
    title: 'Cronaca di bordo', subtitle: 'Il diario della città, scritto giorno per giorno.', wide: true, cls: 'paper',
    body: h('div.chronicle', {}, ...items.map((e) => h('article.entry', {}, h('header', {}, h('time', {}, `Giorno ${e.day}`)), h('p', {}, e.text)))),
  });
}

export function openResources(g) {
  const city = g.city, c = city.c;
  const producers = {};
  for (const r of city.rooms()) { const T = ROOMS[r.type]; if (T.out) (producers[T.out] = producers[T.out] || []).push(T.label); }
  openPanel({
    title: 'Risorse', subtitle: 'Nulla si consuma da solo: le risorse servono a costruire, migliorare, scambiare e fare feste.', wide: true,
    body: h('div.restable', {}, ...RES_ORDER.map((k) => h('div.resrow', {},
      h('i', { style: { background: RES[k].color } }), h('strong', {}, RES[k].label), h('span', {}, `${Math.floor(c.res[k] || 0)} / ${city.capacity(k)}`),
      h('small', {}, producers[k] ? `Da: ${[...new Set(producers[k])].join(', ')}` : k === 'vetro' ? 'Si ottiene nelle stazioni' : 'Nessuna stanza lo produce ancora')))),
  });
}

export function openAway(g, a) {
  const made = Object.entries(a.made || {}).filter(([, n]) => n >= 1);
  const got = Object.entries((a.stops && a.stops.got) || {}).filter(([, n]) => n > 0);
  openPanel({
    title: 'Mentre eri via', subtitle: `Sono passate ${formatDuration(a.seconds)}.`,
    body: h('div.stack', {},
      made.length ? h('p', {}, `Le stanze hanno prodotto ${made.map(([k, n]) => `${Math.floor(n)} ${RES[k].label.toLowerCase()}`).join(', ')}. Ti aspettano: tocca i fumetti sopra le stanze, o «Raccogli tutto».`) : h('p', {}, 'La città ha dormito tranquilla.'),
      a.stops && a.stops.stops ? h('p', {}, `Il treno ha attraversato ${a.stops.stops} ${a.stops.stops === 1 ? 'stazione' : 'stazioni'}${got.length ? `, e ci hanno regalato ${got.map(([k, n]) => `${n} ${RES[k].label.toLowerCase()}`).join(', ')}` : ''}.`) : null,
      h('div.row.end', {}, btn('Raccogli tutto', () => { closePanel(true); g.ui.collectAll(); }, { cls: 'btn.primary', icon: 'check' }))),
  });
}

// primi passi, con calma
export function tutorial(g) {
  const tips = [
    'Sopra le stanze compaiono le cose prodotte: toccale per raccoglierle.',
    'Tocca una stanza per vedere chi ci lavora, migliorarla o assegnare qualcuno.',
    'Con «Costruisci» aggiungi stanze negli spazi vuoti, piani sopra i vagoni e vagoni in coda.',
    'Alle stazioni si scambia, si aiutano i villaggi e a volte sale qualcuno. Servono letti liberi!',
    'Trascina per muoverti, pizzica o usa i tasti in basso per avvicinare e allontanare.',
  ];
  let i = 0;
  const next = () => {
    if (i >= tips.length) return;
    if (g.mode === 'play' && !panelOpen() && !document.getElementById('dialogue').classList.contains('show')) { toast(tips[i++], 6000); setTimeout(next, 8000); } else setTimeout(next, 3000);
  };
  setTimeout(next, 1500);
}

// pensieri dei residenti
export function musing(g, a) {
  const r = a.res, city = g.city;
  const room = a.target && a.target.room;
  const T = room && ROOMS[room.type];
  const night = g.world.isNight;
  const pool = [];
  if (a.pose === 'sleep') pool.push('Zzz…', 'Sogno un lago ghiacciato…', 'Zzz… rotaie… Zzz…');
  else if (a.target && a.target.kind === 'meal') pool.push('Che buon profumo.', 'Passami il pane?', 'Si mangia insieme, che bello.');
  else if (T) {
    const lines = {
      serra: ['Il grano cresce anche d\'inverno, qui.', 'Un po\' d\'acqua a tutti.'], legnaia: ['Un altro ciocco per la stufa.', 'Ottimo legno di betulla.'],
      forno: ['Sento la crosta che canta.', 'Mezzo cucchiaino di sale, non di più.'], conigliera: ['Che batuffoli!', 'Morbidissimi.'], sartoria: ['Diritto, rovescio…', 'Questo maglione sarà caldissimo.'],
      apiario: ['Le api dormono, piano.', 'Un filo di cera.'], candele: ['Uno strato alla volta.', 'Profuma di miele.'], biblioteca: ['Ancora una pagina.', 'Non sapevo che il Bajkal fosse così profondo!'],
      musica: ['Più piano, più piano.', 'Questa la suoniamo stasera.'], tipografia: ['Attenti all\'inchiostro.', 'Un libro nuovo per la biblioteca.'], terme: ['Che caldo, finalmente.', 'Non esco più di qui.'],
      osservatorio: ['Orione, eccolo.', 'Una stella cadente!'], giardino: ['Senti la fontanella.', 'Un pezzo di primavera.'], emporio: ['Due candele e un maglione, ecco qua.', 'I conti tornano.'],
      mensa: ['Chi ha finito il pane?', 'Un tè caldo?'], cuccette: ['Che morbido questo cuscino.', 'Ancora cinque minuti.'], magazzino: ['Tutto in ordine.', 'Quante casse…'],
    }[room.type];
    if (lines) pool.push(...lines);
  }
  if (r.mood > 80) pool.push('Non sono mai stato così bene.', 'Questa è casa.');
  if (r.mood < 45) pool.push('Mi manca qualcosa… forse un posto dove riposare.', 'Chissà se c\'è un lavoro più adatto a me.');
  if (night) pool.push('Che silenzio, la neve di notte.');
  if (Object.keys(r.friends).length) { const f = city.resident(+Object.entries(r.friends).sort((x, y) => y[1] - x[1])[0][0]); if (f) pool.push(`Chissà cosa fa ${f.name}.`); }
  return pool[Math.floor(Math.random() * pool.length)] || 'Che bella neve.';
}
