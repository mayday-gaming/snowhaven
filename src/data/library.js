// Biblioteca del mondo: categorie e indice delle voci.
import { ARTICLES_A } from './library-a.js';
import { ARTICLES_B } from './library-b.js';

export const CATEGORIES = [
  { id: 'astronomia', label: 'Astronomia', desc: 'Stelle, pianeti, aurore e il cielo d\'inverno.' },
  { id: 'storia', label: 'Storia', desc: 'Ferrovie, libri, carovane e rinascite.' },
  { id: 'geografia', label: 'Geografia', desc: 'Terre fredde, montagne, laghi e poli.' },
  { id: 'natura', label: 'Natura', desc: 'Neve, animali, alberi e il gatto di casa.' },
  { id: 'filosofia', label: 'Filosofia', desc: 'Pensieri antichi per vivere con calma.' },
  { id: 'scienza', label: 'Scienza', desc: 'La fisica delle cose di tutti i giorni.' },
  { id: 'arte', label: 'Arte', desc: 'Inverni dipinti, onde stampate, lana e ferri.' },
  { id: 'letteratura', label: 'Letteratura', desc: 'Poeti, romanzi e treni di carta.' },
  { id: 'tecnologia', label: 'Tecnologia', desc: 'Fili, onde, orologi e luci.' },
  { id: 'culture', label: 'Culture del mondo', desc: 'Parole, popoli, tè e feste di luce.' },
];

export const ARTICLES = [...ARTICLES_A, ...ARTICLES_B];
