// I viaggiatori di Snowhaven. Salgono alle piccole stazioni nella neve,
// raccontano un pezzo della loro storia se ti siedi con loro, esprimono un
// desiderio gentile e, quando scendono, lasciano un dono al treno.
// Le righe che iniziano con ">" sono dette dal custode (cioè da te).
// "{to}" viene sostituito con il nome della stazione d'arrivo.

export const STATIONS = [
  'Pineta Alta', 'Lago Muto', 'Borgo delle Lanterne', 'Capo Silenzio', 'Valle dei Corvi', 'Fonte Gelata',
  'Ponte di Brina', 'Stazione Aurora', 'Piana Bianca', 'Colle delle Renne', 'Bosco dei Fiocchi', 'Rifugio Stella',
];

export const WISH_LABELS = {
  aurora: 'Vedere l\'aurora boreale',
  music: 'Riascoltare una canzone alla radio',
  recipe: 'Assaggiare qualcosa fatto da te',
  stove: 'Asciugare le lettere vicino al fuoco',
  stars: 'Sapere cosa vedi col cannocchiale',
  garden: 'Vederti curare le piante',
  paint: 'Vedere un tuo quadro',
  read: 'Che tu legga qualcosa in biblioteca',
};

export const TRAVELERS = [
  {
    id: 'ada', name: 'Ada', role: 'Cartografa', ride: 3, fav: 'te',
    look: { hair: '#b8b4b0', sweater: '#6a5a4a', scarf: '#c8a050', pants: '#4a3a3a', skin: '#f0c8a8', look: { hair: 'bun', glasses: true, coat: '#3f5a4a' } },
    wish: { type: 'aurora' },
    musings: ['Quel crinale non c\'era, nel \'79.', 'Nord-nordest, direi.', 'Che bella neve, compatta.', 'Dovrei annotare questo nome.'],
    smalltalk: ['Le montagne qui hanno nomi bellissimi. Peccato che nessuno li usi più.', 'Non preoccuparti per me. Guardo fuori, e mi basta.', 'Il tuo gatto ha l\'aria di uno che conosce la strada.'],
    chapters: [
      ['Grazie per avermi fatta salire. Alla mia età le stazioni sembrano sempre più lontane.', 'Faccio mappe. O meglio, le facevo. Ora le correggo soltanto.', '> Che cosa correggi?', 'I nomi. Le cose cambiano nome quando nessuno le guarda per tanto tempo.'],
      ['Questo calore mi ricorda la tenda dove ho passato un inverno intero, sul ghiacciaio.', 'Avevo disegnato ogni crepaccio, ma l\'aurora non l\'ho mai vista. Nuvole, ogni notte.', 'Mi piacerebbe vederla almeno una volta, prima di arrivare.'],
      ['Eccola. Verde, come raccontavano i vecchi pescatori.', 'Sai, una mappa non può disegnarla. È l\'unica cosa al mondo che non si lascia mettere sulla carta.', 'Forse è per questo che è così bella.'],
    ],
    farewell: ['{to}. È la mia fermata.', 'Ti lascio il mio taccuino: appunti di posti che forse non esistono più. Su questo treno saranno al sicuro.'],
    again: 'Sono tornata! Ho ancora un nome da correggere, da queste parti.',
    gift: {
      kind: 'book', color: '#3f5a4a', label: 'Il taccuino di Ada',
      book: {
        id: 'dono-ada', title: 'Taccuino delle terre bianche', sub: 'Appunti di Ada, cartografa',
        body: [
          'Lago Muto. Lo chiamano così perché d\'inverno il ghiaccio è tanto spesso che non si sente l\'acqua sotto. Ma se appoggi l\'orecchio, nelle notti più fredde, il ghiaccio canta: lunghi suoni come di balena. È il ghiaccio che si assesta. Sulla mappa ho scritto "muto". Era sbagliato.',
          'Valle dei Corvi. I corvi imperiali restano anche quando tutti gli altri uccelli sono partiti per il sud. Sono intelligenti, curiosi, e si ricordano delle persone. Uno mi ha seguita per tre giorni. Non so chi dei due stesse disegnando la mappa dell\'altro.',
          'Pineta Alta. Gli abeti, qui, hanno i rami rivolti verso il basso come braccia stanche. Non è stanchezza: è il modo in cui lasciano scivolare via la neve senza spezzarsi. Ho imparato più da loro che da molti libri.',
          'Nota per chi troverà questo taccuino: una mappa non dice dove andare. Dice soltanto dove qualcuno è già stato, e quanto gli è piaciuto. Il resto tocca a te.',
        ],
      },
    },
  },
  {
    id: 'teo', name: 'Teo', role: 'Violoncellista', ride: 2, fav: 'cioccolata',
    look: { hair: '#3a2a22', sweater: '#2a3a5a', scarf: '#9aa0b0', pants: '#3a3a42', skin: '#e8b890', look: { hat: { kind: 'beanie', color: '#c8403a' } } },
    wish: { type: 'music', track: 1 },
    musings: ['Do, sol, re, la…', 'Bruno ha freddo anche lui.', 'Più piano. Più piano.', 'Chissà se la sala sarà riscaldata.'],
    smalltalk: ['Il rumore delle rotaie va in tre quarti, lo sapevi?', 'Il tuo gatto ha annusato la custodia. Approva.', 'Più tardi, se ti va, ti faccio sentire una scala. Solo una.'],
    chapters: [
      ['Scusa per la custodia, occupa mezza carrozza.', 'È un violoncello. Si chiama Bruno. Non chiedermi perché.', 'Vado a un\'audizione. O almeno credo: la lettera si è bagnata di neve.'],
      ['Da quando sono salito non ho suonato una nota. Ho le mani fredde, e un po\' di paura.', 'Prima la tua radio suonava una canzone… quella del gatto sulla stufa. Mi aveva calmato.', 'Se torna, magari ci provo.'],
      ['Eccola! Senti il basso? Va piano, come se avesse tutto il tempo del mondo.', 'Ecco cosa mi mancava. Non dovevo suonare meglio. Dovevo suonare più piano.', 'Grazie. Davvero.'],
    ],
    farewell: ['{to}. Se mi prendono, ti dedico il primo concerto. Se non mi prendono, te lo dedico lo stesso.', 'Ieri notte, mentre dormivate, ho registrato una cosa. L\'ho lasciata nella vetrina. Mettila alla radio quando nevica forte.'],
    again: 'Mi hanno preso! Bruno è in seconda fila. Volevo dirtelo di persona.',
    gift: { kind: 'song', color: '#c8403a', label: 'Un disco di Teo', track: 2 },
  },
  {
    id: 'marisol', name: 'Marisol', role: 'Fornaia', ride: 2, fav: 'pane',
    look: { hair: '#6a3a22', sweater: '#e8c86a', scarf: '#c8504a', pants: '#5a4a3a', skin: '#d8a07a', look: { hair: 'long' } },
    wish: { type: 'recipe', recipe: 'pane' },
    musings: ['Quella neve sembra farina.', 'Chissà se la piccola ha acceso il forno in tempo.', 'Mezzo cucchiaino di sale. Non di più.', 'Che silenzio, senza le impastatrici.'],
    smalltalk: ['Tieni la stufa sempre accesa: il pane ama il caldo.', 'Il tuo gatto ha un\'aria da ladro di biscotti.', 'Da piccola pensavo che i treni fossero case con le ruote. Avevo ragione.'],
    chapters: [
      ['Che profumo di legno, qui. Io sono abituata a quello del lievito.', 'Avevo un forno, a Borgo delle Lanterne. L\'ho lasciato a mia figlia. Ora viaggio.', 'Quarant\'anni ad alzarmi alle tre, e adesso non so cosa fare delle mattine.'],
      ['Ho visto che hai una cucina. Piccola, ma onesta.', 'Il segreto del pane? Non c\'è nessun segreto. C\'è il tempo.', 'Se un giorno lo fai, io lo assaggio volentieri. Sono severa, ti avviso.'],
      ['Fammi sentire… la crosta canta. Senti quel crepitio?', 'Non è il mio pane, ed è giusto così: è il tuo.', 'Mi sembra di essere a casa.'],
    ],
    farewell: ['{to}. Mia sorella fa le torte di mele peggiori della valle: devo andare a salvarla.', 'Ti ho scritto la mia ricetta. Quella vera, non quella che davo ai clienti.'],
    again: 'Ho portato il lievito madre a fare un giro. Gli piacciono i treni.',
    gift: { kind: 'recipe', color: '#d8a860', label: 'La ricetta di Marisol', recipe: 'torta' },
  },
  {
    id: 'noor', name: 'Noor', role: 'Studentessa di astronomia', ride: 3, fav: 'camomilla',
    look: { hair: '#1e1a1e', sweater: '#6a5a9a', scarf: '#e8e0d0', pants: '#2a2a3a', skin: '#c89070', look: { hair: 'long', glasses: true } },
    wish: { type: 'stars' },
    musings: ['Magnitudine meno uno virgola quarantasei.', 'Le Pleiadi… sei, sette…', 'Chissà se lassù qualcuno guarda noi.', 'Ottantotto costellazioni, e nessuna si chiama Treno.'],
    smalltalk: ['La Stella Polare non è la più luminosa, sai? È solo la più fedele.', 'Il tuo gatto ha gli occhi come due piccole lune.', 'D\'inverno l\'aria è più limpida. Per questo le stelle sembrano più vicine.'],
    chapters: [
      ['Hai un cannocchiale in locomotiva? Ho visto il riflesso dal binario.', 'Studio le stelle. Cioè, studio i numeri delle stelle. Quelle vere le vedo di rado: in città c\'è troppa luce.', 'Qui fuori dev\'essere buio come nei libri.'],
      ['La luce di Sirio che vediamo stanotte è partita quasi nove anni fa.', 'Nove anni fa ero una ragazzina che contava i fiocchi alla finestra.', 'Mi fai un favore? In una notte serena guarda il cielo col cannocchiale, e poi dimmi cosa hai visto.'],
      ['Davvero? Orione così nitido?', '> E le Pleiadi. Ne ho contate sette.', 'Allora non ho sbagliato a scegliere questo lavoro. Grazie per avermelo ricordato.'],
    ],
    farewell: ['{to}. In cima alla collina c\'è un piccolo osservatorio, mi aspettano.', 'Ti lascio il mio quaderno. Dentro ci sono le stelle che ho visto davvero, non solo quelle dei numeri.'],
    again: 'Ho fotografato una cometa dall\'osservatorio. Piccolina, ma tutta mia.',
    gift: {
      kind: 'book', color: '#6a5a9a', label: 'Il quaderno di Noor',
      book: {
        id: 'dono-noor', title: 'Quaderno di stelle', sub: 'Osservazioni di Noor, fatte a occhio nudo',
        body: [
          'Betelgeuse, spalla di Orione. Rossa, enorme: se fosse al posto del Sole ingoierebbe le orbite dei pianeti interni. È una supergigante vicina alla fine della sua vita. Un giorno, forse tra moltissimo tempo, esploderà come supernova e per qualche settimana sarà visibile anche di giorno. Mi piace pensare che qualcuno, allora, alzerà gli occhi.',
          'Le Pleiadi. Sono stelle giovani, nate "appena" un centinaio di milioni di anni fa, e distano circa 440 anni luce. La luce che le mostra stanotte è partita quando in Europa si stampavano ancora i libri a mano, uno per uno, sui torchi di legno.',
          'La galassia di Andromeda. Nelle notti più buie si vede a occhio nudo come una macchiolina lattiginosa. È l\'oggetto più lontano che si possa vedere senza strumenti: circa due milioni e mezzo di anni luce. Guardarla è come ricevere una lettera molto, molto in ritardo.',
          'Nota per il custode: non serve conoscere i nomi. Basta guardare abbastanza a lungo da sentirsi piccoli, e poi tornare dentro, al caldo.',
        ],
      },
    },
  },
  {
    id: 'edvin', name: 'Edvin', role: 'Postino', ride: 2, fav: 'caffe',
    look: { hair: '#6a4a32', sweater: '#4a5a7a', scarf: '#c8a050', pants: '#2a2a3a', skin: '#f0c0a0', look: { hat: { kind: 'cap', color: '#2a3a6a' }, beard: '#7a5a3a', coat: '#2a3a5a' } },
    wish: { type: 'stove' },
    musings: ['Diciannove. No, diciotto e mezza.', 'Chissà se al numero sette c\'è ancora il cane.', 'Che bella calligrafia.', 'Pioggia, neve, vento: il postino arriva.'],
    smalltalk: ['Questo treno non ha una cassetta delle lettere. Peccato.', 'Ogni stazione ha un odore diverso, sai?', 'Il gatto mi ha rubato un francobollo. Lo perdono.'],
    chapters: [
      ['Posta! Ehm, scusa, è l\'abitudine. Non consegno posta da… beh, da un po\'.', 'Mi sono perso nella tormenta tre giorni fa, con la borsa ancora piena.', 'Diciannove lettere. Gli indirizzi si sono sciolti con la neve.'],
      ['Le ho lette, sai. Solo quelle che il freddo aveva già aperto.', 'Una era di una nonna a sua nipote. Diceva soltanto: tieni le mani al caldo, il resto viene da sé.', 'Se le asciugassi vicino a un bel fuoco, forse tornerebbero leggibili. Ma non voglio disturbare.'],
      ['Guarda: l\'inchiostro torna fuori, piano piano.', 'Valle dei Corvi, numero sette. Ponte di Brina, la casa rossa.', 'Le consegnerò tutte, una per una. Grazie per il fuoco.'],
    ],
    farewell: ['{to}. La prima lettera è per qui.', 'In fondo alla borsa c\'era un disco senza mittente. Credo fosse destinato a questo treno. Ora è tuo.'],
    again: 'Diciannove su diciannove! Le ho consegnate tutte. Ora porto solo cartoline.',
    gift: { kind: 'song', color: '#2a3a6a', label: 'Un disco senza mittente', track: 5 },
  },
  {
    id: 'lin', name: 'Lin', role: 'Pittrice', ride: 2, fav: 'te',
    look: { hair: '#1a1416', sweater: '#3d6b8a', scarf: '#f2ede2', pants: '#3a3a42', skin: '#f2d0b0', look: { hat: { kind: 'beret', color: '#e8a0b0' } } },
    wish: { type: 'paint' },
    musings: ['Ocra, un tocco di ocra.', 'Quell\'ombra è viola. Giuro.', 'La neve non è mai bianca.', 'Se socchiudo gli occhi, la montagna diventa una macchia perfetta.'],
    smalltalk: ['Le luci di questa carrozza fanno sembrare tutto un quadro olandese.', 'Il tuo gatto ha la posa di un modello professionista.', 'Per dipingere bene bisogna guardare più a lungo di quanto si dipinge.'],
    chapters: [
      ['Dipingo la neve da vent\'anni e non sono ancora riuscita a farla bianca.', 'Viene sempre azzurra, o rosa, o grigia.', 'Viaggio per cercare un colore. Non so ancora quale.'],
      ['Ho visto il cavalletto in salotto. È tuo?', 'Non ti chiedo un capolavoro. Solo una cosa piccola: quello che vedi dal finestrino.', 'Mi piacerebbe vedere come guardi tu.'],
      ['Oh. Hai messo il blu nelle ombre.', 'Vedi? Non serviva cercare lontano. Il colore che cercavo è quello di qualcuno che guarda con calma.', 'Lo terrò negli occhi.'],
    ],
    farewell: ['{to}. Dicono che d\'estate i campi qui siano gialli di girasoli. Tornerò a vederli.', 'Ti lascio dei semi: un po\' di giallo in mezzo a tutto questo bianco.'],
    again: 'Ho finalmente dipinto la neve bianca. Poi ci ho aggiunto un po\' di rosa. Non ce la faccio.',
    gift: { kind: 'seed', color: '#f2c43a', label: 'Semi di girasole', plant: 'girasole' },
  },
  {
    id: 'bruno', name: 'Bruno', role: 'Guardiano del faro', ride: 3, fav: 'sidro',
    look: { hair: '#e8e8e8', sweater: '#4a4a5a', scarf: '#c8504a', pants: '#3a3a42', skin: '#e8b8a0', look: { hat: { kind: 'beanie', color: '#2a3a5a' }, beard: '#f2f2f2', coat: '#3a3a4a' } },
    wish: { type: 'garden' },
    musings: ['Uno, due, tre, quattro, cinque. Luce.', 'Vento da nord.', 'Le stelle sono fari che nessuno spegne.', 'Chissà se il limone mi ha perdonato.'],
    smalltalk: ['Il fuoco della tua stufa è il faro di questo treno.', 'Il gatto dorme sempre vicino al calore. Animale saggio.', 'Mai fidarsi di un mare troppo calmo. Della neve, invece, sì.'],
    chapters: [
      ['Trentadue anni su uno scoglio, a tenere accesa una luce. Poi l\'hanno resa automatica.', 'Un lampo ogni cinque secondi. Ce l\'ho ancora negli occhi.', 'Adesso vado dai miei nipoti. Mi hanno detto che hanno un orto.'],
      ['Sul faro avevo un solo albero: un limone in un vaso, al riparo dal vento.', 'Ogni mattina gli parlavo. I gabbiani mi prendevano per matto.', 'Hai una serra, vero? Mi piacerebbe vederti dare l\'acqua alle piante. Mi farebbe compagnia.'],
      ['Ecco. Così. Senza fretta, che le radici non scappano.', 'Una luce e una pianta sono la stessa cosa: devi esserci ogni giorno.', 'Tu ci sei. Si vede.'],
    ],
    farewell: ['{to}. I miei nipoti mi aspettano con un cartello, guarda!', 'Tieni: semi del mio limone. In una serra calda come la tua darà frutti anche d\'inverno.'],
    again: 'L\'orto dei nipoti è un disastro. Sono felicissimo.',
    gift: { kind: 'seed', color: '#f2d23a', label: 'Semi di limone', plant: 'limone' },
  },
  {
    id: 'oskar', name: 'Oskar', role: 'Viaggiatore silenzioso', ride: 2, fav: 'menta',
    look: { hair: '#c8b890', sweater: '#6a5a4a', scarf: '#5a6a5a', pants: '#3a3a3a', skin: '#f0d0b8', look: { hat: { kind: 'brim', color: '#3a3430' }, coat: '#5a4a3a' } },
    wish: { type: 'read' },
    musings: ['…', 'Bella, la neve.', 'Una pagina al giorno.', 'Shh. Il gatto dorme.'],
    smalltalk: ['Mh. Si sta bene.', 'Il tè. Buono.', 'Le rotaie. Mi piacciono.'],
    chapters: [
      ['Grazie.', '…', 'Scusa. Non parlo molto. Ma mi piace sentire gli altri parlare.'],
      ['Prima di partire leggevo sempre. Poi ho smesso. Non so perché.', 'Tu hai una biblioteca, qui.', 'Leggi qualcosa, se ti va. Poi me lo racconti.'],
      ['Ah.', 'Sì. Questo mi piace.', 'Forse ricomincio anch\'io. Una pagina al giorno.'],
    ],
    farewell: ['{to}. È qui.', 'Ho lasciato una cosa. La canzone che fischiava mio padre la sera, mentre metteva l\'acqua per il tè.'],
    again: 'Pagina trentadue. Volevo dirtelo.',
    gift: { kind: 'song', color: '#5a4a3a', label: 'La canzone del tè', track: 4 },
  },
];

export const TRAVELER_BY_ID = Object.fromEntries(TRAVELERS.map((t) => [t.id, t]));

// brani, ricette e semi che arrivano solo grazie ai viaggiatori
export const LOCKED = {
  tracks: [2, 4, 5],
  recipes: ['torta'],
  plants: ['girasole', 'limone'],
};
