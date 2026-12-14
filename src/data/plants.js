// Piante della serra. Crescono col tempo reale, anche a gioco chiuso,
// e non appassiscono mai. Annaffiare le fa solo crescere un po' più in fretta.

export const PLANTS = {
  pomodoro: { name: 'Pomodoro', minutes: 30, shape: 'fruit', h: 22, stems: 3, fruit: '#d8402a', leaf: '#4f8a46', harvest: 'pomodoro', yield: 3, perennial: true,
    note: 'Ama la luce e il calore: in serra cresce anche quando fuori nevica.' },
  fragola: { name: 'Fragola', minutes: 20, shape: 'fruit', h: 9, stems: 4, fruit: '#e0383a', leaf: '#4f8a46', harvest: 'fragola', yield: 4, perennial: true,
    note: 'Si propaga con gli stoloni, lunghi rametti che radicano da soli.' },
  basilico: { name: 'Basilico', minutes: 12, shape: 'herb', h: 12, stems: 3, leaf: '#5aa04a', leaf2: '#3f7a3a', harvest: 'basilico', yield: 2, perennial: true,
    note: 'Ocimum basilicum: teme il freddo, adora la serra.' },
  menta: { name: 'Menta', minutes: 10, shape: 'herb', h: 11, stems: 4, leaf: '#6ab05a', leaf2: '#4a8a4a', harvest: 'menta', yield: 3, perennial: true,
    note: 'Vigorosa e profumata: perfetta per un infuso caldo.' },
  camomilla: { name: 'Camomilla', minutes: 16, shape: 'flower', h: 14, stems: 5, flower: ['#ffffff', '#f6f2e8'], center: '#f2c43a', leaf: '#7aaa5a', harvest: 'camomilla', yield: 2, perennial: true,
    note: 'Matricaria chamomilla: i capolini si raccolgono quando sono ben aperti.' },
  lavanda: { name: 'Lavanda', minutes: 24, shape: 'tall', h: 16, stems: 6, flower: ['#9a7ad0'], leaf: '#8aa08a', leaf2: '#6a8a6a',
    note: 'Lavandula angustifolia: il profumo resta anche nei fiori secchi.' },
  girasole: { name: 'Girasole', minutes: 34, shape: 'flower', h: 30, stems: 1, flower: ['#f2c43a'], center: '#6a4020', leaf: '#5a9a4a',
    note: 'Da giovane segue il sole durante il giorno; da adulto guarda verso est.' },
  tulipano: { name: 'Tulipano', minutes: 18, shape: 'flower', h: 14, stems: 3, flower: ['#e04a5a', '#f2a03a', '#f2e8d8'], leaf: '#5a9a5a',
    note: 'Nasce da un bulbo che ha bisogno di un periodo di freddo per fiorire.' },
  elleboro: { name: 'Rosa di Natale', minutes: 22, shape: 'flower', h: 10, stems: 4, flower: ['#f6f2ee', '#f2dce0'], center: '#e8d04a', leaf: '#2f5a3e', leaf2: '#244a32',
    note: 'Helleborus niger: fiorisce in pieno inverno, a volte sotto la neve.' },
  peperoncino: { name: 'Peperoncino', minutes: 26, shape: 'fruit', h: 16, stems: 3, fruit: '#e02a1a', leaf: '#4a8a3a', harvest: 'peperoncino', yield: 4, perennial: true,
    note: 'Il piccante viene dalla capsaicina, concentrata nella placenta del frutto.' },
  zucca: { name: 'Zucca', minutes: 40, shape: 'fruit', h: 10, stems: 4, fruit: '#e8822a', leaf: '#4f8a46', harvest: 'zucca', yield: 1,
    note: 'Pianta rampicante dalle grandi foglie: un solo frutto, ma che frutto.' },
  limone: { name: 'Limone nano', minutes: 60, shape: 'tree', h: 16, fruit: '#f2d23a', leaf: '#3f7a3a', leaf2: '#2f5a2e', harvest: 'limone', yield: 3, perennial: true,
    note: 'Citrus limon: in vaso porta fiori e frutti nello stesso momento.' },
};

export const HARVEST_LABELS = {
  pomodoro: 'pomodori', fragola: 'fragole', basilico: 'mazzetti di basilico', menta: 'mazzetti di menta', camomilla: 'manciate di camomilla',
  peperoncino: 'peperoncini', zucca: 'zucche', limone: 'limoni',
};

// stadio di crescita 0..1 calcolato dal tempo reale
export function plantStage(pot, now = Date.now()) {
  const def = PLANTS[pot.plant];
  if (!def) return 0;
  const ms = def.minutes * 60000;
  return Math.max(0, Math.min(1, (now - pot.plantedAt + (pot.bonus || 0)) / ms));
}
