// Ricette della cucina. Gli ingredienti non finiscono mai: cucinare è un piacere.
// Ogni passo anima la cucina (bollitore, pentola, forno) e ha il suo suono.

export const RECIPES = {
  te: {
    name: 'Tè nero al limone', verb: 'Bevi il tè', art: 'cup', hot: true, cat: 'bevande',
    colors: { cup: '#e8e0d0', liquid: '#a0522d' },
    desc: 'Foglie di tè nero, acqua appena sotto il bollore e una fetta di limone.',
    steps: [
      { label: 'Riempi il bollitore', anim: 'water', sfx: 'pour', dur: 1.6 },
      { label: 'Scalda l\'acqua', anim: 'kettle', sfx: 'kettle', dur: 2.8 },
      { label: 'Lascia in infusione', anim: 'steep', sfx: 'pour', dur: 2.4 },
      { label: 'Aggiungi il limone', anim: 'stir', sfx: 'tick', dur: 1.2 },
    ],
  },
  camomilla: {
    name: 'Tisana alla camomilla', verb: 'Sorseggia la tisana', art: 'cup', hot: true, cat: 'bevande', bonus: 'camomilla',
    colors: { cup: '#7aa0c8', liquid: '#e0b850' },
    desc: 'Fiori secchi di camomilla e un filo di miele, per le sere lente.',
    steps: [
      { label: 'Scalda l\'acqua', anim: 'kettle', sfx: 'kettle', dur: 2.6 },
      { label: 'Metti i fiori in infusione', anim: 'steep', sfx: 'pour', dur: 2.4 },
      { label: 'Un cucchiaino di miele', anim: 'stir', sfx: 'tick', dur: 1.4 },
    ],
  },
  menta: {
    name: 'Infuso di menta', verb: 'Bevi l\'infuso', art: 'cup', hot: true, cat: 'bevande', bonus: 'menta',
    colors: { cup: '#e8e0d0', liquid: '#9ac08a' },
    desc: 'Foglie di menta fresca in acqua calda: profuma tutto il vagone.',
    steps: [
      { label: 'Scalda l\'acqua', anim: 'kettle', sfx: 'kettle', dur: 2.4 },
      { label: 'Spezza le foglie di menta', anim: 'chop', sfx: 'tick', dur: 1.4 },
      { label: 'Versa e lascia riposare', anim: 'steep', sfx: 'pour', dur: 2.2 },
    ],
  },
  caffe: {
    name: 'Caffè della moka', verb: 'Bevi il caffè', art: 'cup', hot: true, cat: 'bevande',
    colors: { cup: '#c8504a', liquid: '#3a2218' },
    desc: 'Acqua fino alla valvola, polvere senza pressarla, fuoco basso.',
    steps: [
      { label: 'Riempi la caldaia', anim: 'water', sfx: 'pour', dur: 1.4 },
      { label: 'Metti il caffè nel filtro', anim: 'chop', sfx: 'tick', dur: 1.4 },
      { label: 'Sul fuoco, a fiamma bassa', anim: 'pot', sfx: 'bubble', dur: 3 },
    ],
  },
  cioccolata: {
    name: 'Cioccolata calda', verb: 'Bevi la cioccolata', art: 'cup', hot: true, cat: 'bevande',
    colors: { cup: '#e8c86a', liquid: '#5a2e1e' },
    desc: 'Latte, cacao, cioccolato fondente a pezzetti e un pizzico di cannella.',
    steps: [
      { label: 'Scalda il latte', anim: 'pot', sfx: 'bubble', dur: 2.4 },
      { label: 'Sciogli il cioccolato', anim: 'stir', sfx: 'bubble', dur: 2.6 },
      { label: 'Versa nella tazza', anim: 'steep', sfx: 'pour', dur: 1.6 },
      { label: 'Un ciuffo di panna', anim: 'stir', sfx: 'pop', dur: 1 },
    ],
  },
  sidro: {
    name: 'Succo di mela speziato', verb: 'Bevi il succo caldo', art: 'cup', hot: true, cat: 'bevande',
    colors: { cup: '#e8e0d0', liquid: '#b0502a' },
    desc: 'Succo di mela scaldato con cannella, chiodi di garofano e scorza d\'arancia.',
    steps: [
      { label: 'Versa il succo nel pentolino', anim: 'water', sfx: 'pour', dur: 1.6 },
      { label: 'Aggiungi le spezie', anim: 'chop', sfx: 'tick', dur: 1.4 },
      { label: 'Scalda piano', anim: 'pot', sfx: 'bubble', dur: 2.8 },
    ],
  },
  zuppa: {
    name: 'Vellutata di zucca', verb: 'Mangia la vellutata', art: 'bowl', hot: true, cat: 'piatti', bonus: 'zucca',
    colors: { cup: '#e8e0d0', liquid: '#e8904a' },
    desc: 'Zucca, cipolla, un po\' di brodo e una grattata di noce moscata.',
    steps: [
      { label: 'Taglia la zucca a cubetti', anim: 'chop', sfx: 'tick', dur: 2 },
      { label: 'Fai appassire la cipolla', anim: 'pot', sfx: 'sizzle', dur: 2 },
      { label: 'Cuoci nel brodo', anim: 'pot', sfx: 'bubble', dur: 3 },
      { label: 'Frulla fino a renderla vellutata', anim: 'stir', sfx: 'bubble', dur: 2 },
    ],
  },
  minestra: {
    name: 'Minestra di verdure', verb: 'Mangia la minestra', art: 'bowl', hot: true, cat: 'piatti', bonus: 'pomodoro',
    colors: { cup: '#7aa0c8', liquid: '#c8a050' },
    desc: 'Carote, sedano, patate, pomodoro e un filo d\'olio a crudo.',
    steps: [
      { label: 'Lava e taglia le verdure', anim: 'chop', sfx: 'tick', dur: 2.2 },
      { label: 'Soffriggi piano', anim: 'pot', sfx: 'sizzle', dur: 2 },
      { label: 'Lascia sobbollire', anim: 'pot', sfx: 'bubble', dur: 3.2 },
    ],
  },
  porridge: {
    name: 'Porridge con fragole', verb: 'Mangia il porridge', art: 'bowl', hot: true, cat: 'piatti', bonus: 'fragola',
    colors: { cup: '#c8504a', liquid: '#e8d8b8' },
    desc: 'Fiocchi d\'avena cotti nel latte, con fragole e un cucchiaio di miele.',
    steps: [
      { label: 'Scalda il latte', anim: 'pot', sfx: 'bubble', dur: 2 },
      { label: 'Aggiungi l\'avena e mescola', anim: 'stir', sfx: 'bubble', dur: 2.6 },
      { label: 'Guarnisci con le fragole', anim: 'chop', sfx: 'pop', dur: 1.4 },
    ],
  },
  biscotti: {
    name: 'Biscotti alla cannella', verb: 'Mangia un biscotto', art: 'plate', hot: false, cat: 'forno',
    colors: { cup: '#f2ede2', liquid: '#c8904a' },
    desc: 'Burro, zucchero di canna, farina, uovo e tanta cannella.',
    steps: [
      { label: 'Impasta gli ingredienti', anim: 'knead', sfx: 'cloth', dur: 2.4 },
      { label: 'Ritaglia le stelline', anim: 'chop', sfx: 'tick', dur: 1.8 },
      { label: 'Inforna', anim: 'oven', sfx: 'ding', dur: 3.4 },
    ],
  },
  pane: {
    name: 'Pane fatto in casa', verb: 'Assaggia il pane', art: 'loaf', hot: false, cat: 'forno',
    colors: { cup: '#f2ede2', liquid: '#c08040' },
    desc: 'Farina, acqua, lievito, sale. Il tempo fa il resto.',
    steps: [
      { label: 'Impasta con calma', anim: 'knead', sfx: 'cloth', dur: 2.6 },
      { label: 'Lascia lievitare vicino alla stufa', anim: 'steep', sfx: 'creak', dur: 2.6 },
      { label: 'Inforna', anim: 'oven', sfx: 'ding', dur: 3.4 },
    ],
  },
  torta: {
    name: 'Torta di mele', verb: 'Mangia una fetta di torta', art: 'plate', hot: false, cat: 'forno', bonus: 'limone',
    colors: { cup: '#f2ede2', liquid: '#d8a860' },
    desc: 'Mele a fettine, scorza di limone, farina, uova e una spolverata di zucchero.',
    steps: [
      { label: 'Affetta le mele', anim: 'chop', sfx: 'tick', dur: 2 },
      { label: 'Prepara l\'impasto', anim: 'stir', sfx: 'cloth', dur: 2.2 },
      { label: 'Inforna', anim: 'oven', sfx: 'ding', dur: 3.6 },
    ],
  },
};

export const CAT_LABELS = { bevande: 'Bevande calde', piatti: 'Piatti caldi', forno: 'Dal forno' };
