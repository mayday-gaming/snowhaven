// Pensieri del personaggio, mostrati nel fumetto sopra la testa.
import { ARTICLES } from './library.js';
import { RECIPES } from './recipes.js';

const L = {
  blanket: ['Che morbida questa coperta…', 'Fuori nevica. Qui si sta benissimo.', 'Ancora cinque minuti così.', 'Il rumore delle rotaie mi culla.'],
  drink: ['Un sorso caldo, piano piano.', 'Profuma di casa.', 'Attenta, scotta!', 'Il vapore appanna il vetro.'],
  sit: ['Che silenzio, la neve.', 'Chissà dove passeremo stanotte.', 'Mi piace guardare i pali che scorrono.', 'Nessuna fretta.'],
  watch: ['Quante montagne…', 'Guarda, un villaggio laggiù!', 'Ogni fiocco è diverso dagli altri.', 'Potrei stare qui per ore.'],
  knit: ['Diritto, rovescio, diritto…', 'Questa sciarpa sarà calda.', 'Un giro ancora e poi il tè.', 'Il gatto adocchia il gomitolo.'],
  drive: ['Avanti piano, verso nord.', 'Il fanale illumina la neve.', 'Un fischio? Meglio di no, il gatto dorme.', 'Binari dritti fino all\'orizzonte.'],
  meal: ['Che buono.', 'Una cena semplice, perfetta.', 'Quasi quasi faccio il bis.'],
  warm: ['Che bel tepore.', 'Le mani finalmente calde.', 'Il fuoco scoppietta.', 'Un altro ciocco?'],
  paint: ['Un po\' più di blu nel cielo…', 'Le montagne vengono bene stasera.', 'Non esistono errori, solo neve nuova.', 'Lo appenderò in salotto.'],
  cook: ['Acqua sul fuoco…', 'Profumo di cannella.', 'Chissà se il gatto vorrà assaggiare.', 'Un pizzico di sale.'],
  garden: ['Siete cresciute!', 'Un po\' d\'acqua per tutte.', 'Fuori gela, qui è primavera.', 'Quel germoglio è nuovo.'],
  nap: ['Zzz…', 'Sogno un lago ghiacciato…', 'Zzz… rotaie… Zzz…'],
  bath: ['Acqua calda, finalmente.', 'Le candele, il vapore…', 'Non esco più di qui.', 'Che pace.'],
  stars: ['Ecco Orione!', 'Sirio brilla tantissimo.', 'Le Pleiadi, sette sorelle.', 'Una stella cadente! Esprimo un desiderio.'],
  browse: ['Cosa leggo stasera?', 'Questo sembra interessante.', 'Quanti libri…'],
  radio: ['Cambiamo musica.', 'Questa mi piace.'],
  pet: ['Ciao, micio.', 'Che fusa!', 'Chi è il gatto più bello del treno?', 'Morbidissimo.'],
};

const pick = (a) => a[Math.floor(Math.random() * a.length)];

export function thoughtFor(kind, game) {
  if (kind === 'read') {
    const a = pick(ARTICLES);
    return Math.random() < 0.5 ? `Sto leggendo «${a.title}».` : `«${a.title}»… ${pick(['che bello.', 'non lo sapevo!', 'interessante.', 'ancora una pagina.'])}`;
  }
  if (kind === 'cook' && Math.random() < 0.5) return `Preparo: ${pick(Object.values(RECIPES)).name.toLowerCase()}.`;
  if (kind === 'pet' && game) return pick([`Ciao, ${game.save.cat.name}.`, ...L.pet]);
  return pick(L[kind] || L.sit);
}
