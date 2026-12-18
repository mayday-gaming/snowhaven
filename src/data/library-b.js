// Biblioteca del mondo, seconda parte: scienza, arte, letteratura, tecnologia, culture del mondo.
// Testi originali scritti per Snowhaven.

export const ARTICLES_B = [
  // ---------------- SCIENZA ----------------
  {
    id: 'neve-bianca', cat: 'scienza', title: 'Perché la neve è bianca', sub: 'Il ghiaccio è trasparente, eppure la neve no',
    tags: ['luce', 'diffusione', 'ghiaccio', 'colore', 'blu'],
    body: [
      'Un cubetto di ghiaccio limpido è quasi trasparente. Un mucchio di neve, che è fatto dello stesso ghiaccio, appare invece di un bianco abbagliante. Il segreto sta nella sua struttura.',
      'La neve è composta da milioni di minuscoli cristalli separati da aria. Ogni volta che la luce passa dall\'aria al ghiaccio, o dal ghiaccio all\'aria, una parte viene riflessa e una parte cambia direzione. Dopo innumerevoli rimbalzi tra le superfici dei cristalli, la luce torna indietro in tutte le direzioni. Poiché tutte le lunghezze d\'onda visibili vengono rimandate in modo simile, il risultato è il bianco.',
      'Il ghiaccio però assorbe pochissimo, ma non zero: assorbe un po\' di più la parte rossa dello spettro. Quando la luce penetra in profondità, per esempio dentro una buca scavata nella neve o in un crepaccio di un ghiacciaio, il rosso viene in parte perso e ciò che resta appare azzurro. Lo stesso accade nel ghiaccio compatto e privo di bolle dei ghiacciai.',
      'Al tramonto la neve si tinge di rosa e d\'arancio perché riflette fedelmente il colore della luce che la illumina. E di notte, sotto la luna, assume quel blu pallido che fa sembrare il paesaggio un sogno.',
    ],
    refs: ['Craig F. Bohren, "Clouds in a Glass of Beer: Simple Experiments in Atmospheric Physics"', 'National Snow and Ice Data Center, "Snow and ice color"'],
  },
  {
    id: 'te-termodinamica', cat: 'scienza', title: 'La fisica di una tazza di tè', sub: 'Come si raffredda una bevanda calda',
    tags: ['calore', 'conduzione', 'convezione', 'evaporazione', 'newton'],
    body: [
      'Una tazza di tè appena versata perde calore in diversi modi contemporaneamente. Il più importante, all\'inizio, è l\'evaporazione: le molecole d\'acqua più energiche sfuggono dalla superficie sotto forma di vapore, portando con sé molta energia. Per questo soffiare sul tè lo raffredda: il soffio allontana l\'aria umida e favorisce nuova evaporazione.',
      'C\'è poi la conduzione: il calore passa dal liquido alla tazza e dalla tazza alle mani o al tavolo. La ceramica spessa conduce male il calore e trattiene a lungo il tepore; una tazza di metallo scotta e si raffredda più in fretta.',
      'Dentro la tazza agisce la convezione: il liquido vicino alla superficie si raffredda, diventa più denso e scende, mentre quello più caldo sale. Si formano correnti lente, a volte visibili quando si aggiunge il latte. Infine ogni oggetto caldo emette radiazione infrarossa, invisibile ai nostri occhi.',
      'Isaac Newton osservò che, entro certi limiti, la velocità con cui un oggetto si raffredda è proporzionale alla differenza tra la sua temperatura e quella dell\'ambiente. Per questo il tè perde calore rapidamente nei primi minuti e poi sempre più lentamente.',
      'Un consiglio pratico: se aggiungi il latte freddo, fallo subito. Il tè più caldo perde calore più in fretta, quindi abbassarne la temperatura all\'inizio rallenta il raffreddamento successivo.',
    ],
    refs: ['Richard Feynman, "La fisica di Feynman", vol. 1, capitoli sulla termodinamica', 'Isaac Newton, "Scala graduum caloris" (1701)'],
  },
  {
    id: 'vapore', cat: 'scienza', title: 'La macchina a vapore', sub: 'Come l\'acqua bollente muove un treno',
    tags: ['vapore', 'watt', 'caldaia', 'pistone', 'locomotiva'],
    body: [
      'Quando l\'acqua bolle e diventa vapore, occupa un volume molto più grande: a pressione atmosferica, circa 1.600 volte quello del liquido. Se il vapore è chiuso in un recipiente, la pressione cresce e può spingere un pistone. È questo il principio di tutte le macchine a vapore.',
      'Le prime macchine pratiche, come quella di Thomas Newcomen del 1712, servivano a pompare l\'acqua dalle miniere. Erano lente e consumavano moltissimo carbone. Lo scozzese James Watt, a partire dal 1769, le migliorò radicalmente con un condensatore separato, che evitava di raffreddare e riscaldare ogni volta il cilindro, e con meccanismi per trasformare il moto avanti e indietro in rotazione.',
      'In una locomotiva il fuoco arde nel focolare. I gas caldi attraversano decine di tubi immersi nell\'acqua della caldaia, la grande botte orizzontale, e la fanno bollire. Il vapore viene raccolto in alto, nel duomo, e inviato ai cilindri, dove spinge i pistoni avanti e indietro. Le bielle collegano i pistoni alle ruote motrici e le fanno girare.',
      'Il vapore usato esce poi dal camino insieme al fumo, con il caratteristico "ciuf-ciuf": ogni sbuffo aumenta il tiraggio del fuoco. Il rendimento era basso, perché solo una piccola parte dell\'energia del combustibile diventava movimento, ma per oltre un secolo il vapore ha mosso il mondo.',
    ],
    refs: ['Museo Nazionale della Scienza e della Tecnologia "Leonardo da Vinci", Milano, padiglione ferroviario', 'Enciclopedia Treccani, voce "Macchina a vapore"'],
  },
  {
    id: 'luce-colori', cat: 'scienza', title: 'Luce e colori del cielo', sub: 'Perché il cielo è blu e il tramonto rosso',
    tags: ['newton', 'prisma', 'rayleigh', 'tramonto', 'spettro'],
    body: [
      'Nel 1666 Isaac Newton fece passare un raggio di sole attraverso un prisma di vetro e lo vide aprirsi in una striscia di colori, dal rosso al violetto. Con un secondo prisma li ricompose in luce bianca. Dimostrò così che la luce bianca è una mescolanza di tutti i colori.',
      'Il cielo è blu per un fenomeno chiamato diffusione di Rayleigh. Le molecole dell\'aria sono molto più piccole della lunghezza d\'onda della luce e la diffondono in tutte le direzioni, ma in modo diverso a seconda del colore: le onde corte, blu e violette, vengono diffuse molto più di quelle lunghe, rosse. Guardando un punto qualsiasi del cielo vediamo questa luce blu deviata verso di noi. Il violetto, pur diffuso ancora di più, è meno abbondante nella luce solare e i nostri occhi sono meno sensibili a quel colore.',
      'All\'alba e al tramonto la luce del Sole attraversa uno spessore d\'aria molto maggiore prima di raggiungerci. Lungo il percorso gran parte del blu viene diffusa altrove, e arrivano soprattutto i toni gialli, arancioni e rossi.',
      'Le nuvole sono bianche o grigie perché le goccioline d\'acqua, molto più grandi delle molecole, diffondono tutti i colori in modo simile. Quando sono spesse lasciano passare poca luce e appaiono grigie dal basso.',
    ],
    refs: ['Isaac Newton, "Opticks" (1704)', 'Agenzia Spaziale Europea, "Why is the sky blue?"'],
  },

  // ---------------- ARTE ----------------
  {
    id: 'bruegel', cat: 'arte', title: 'Bruegel, "Cacciatori nella neve"', sub: 'Un inverno fiammingo del 1565',
    tags: ['bruegel', 'pittura', 'fiandre', 'inverno', 'vienna'],
    body: [
      'Nel 1565 il pittore fiammingo Pieter Bruegel il Vecchio dipinse una serie di quadri dedicati ai periodi dell\'anno per la casa di un ricco mercante di Anversa. Uno dei più famosi è "Cacciatori nella neve", oggi conservato al Kunsthistorisches Museum di Vienna.',
      'In primo piano, a sinistra, tre cacciatori rientrano al villaggio con i cani stanchi; il bottino è magro, una sola volpe. Davanti a una locanda alcune persone attizzano un fuoco. Lo sguardo scende poi lungo il pendio verso una valle ampia, dove su stagni ghiacciati minuscole figure pattinano, giocano, cadono. Sullo sfondo si alzano montagne aguzze, frutto della fantasia del pittore, che le aveva viste durante un viaggio in Italia.',
      'Bruegel costruisce l\'intera scena su una gamma ridottissima di colori: il bianco della neve, il verde grigio del cielo e del ghiaccio, il nero degli alberi e delle figure. Gli alberi spogli, in diagonale, guidano l\'occhio verso la profondità. Il silenzio dell\'inverno sembra quasi udibile.',
      'Il dipinto fu realizzato durante un periodo di inverni particolarmente rigidi in Europa, quella fase che gli storici del clima chiamano Piccola era glaciale. È diventato una delle immagini più amate dell\'inverno, citata anche nel cinema, per esempio da Andrej Tarkovskij in "Solaris".',
    ],
    refs: ['Kunsthistorisches Museum Wien, scheda dell\'opera', 'Manfred Sellink, "Bruegel: The Complete Paintings, Drawings and Prints"'],
  },
  {
    id: 'impressionismo-neve', cat: 'arte', title: 'Gli impressionisti e la neve', sub: 'La neve non è mai solo bianca',
    tags: ['monet', 'la gazza', 'impressionismo', 'ombre colorate', 'pissarro'],
    body: [
      'Per gli impressionisti dipingere la neve era una sfida affascinante. Volevano rendere la luce così come appare all\'occhio, all\'aperto, nel momento in cui la si osserva. E la neve, che riflette ogni sfumatura del cielo, è il soggetto perfetto per mostrare che il bianco non è mai davvero bianco.',
      'Claude Monet dipinse oltre cento paesaggi innevati. Il più celebre è "La gazza", realizzato nell\'inverno 1868-1869 vicino a Étretat, in Normandia, e oggi al Musée d\'Orsay di Parigi. Una piccola gazza nera è posata su un cancello di legno; tutto il resto è neve, attraversata da ombre azzurre e violette e illuminata da riflessi gialli. Il Salon di Parigi lo rifiutò: quelle ombre colorate sembravano un errore.',
      'In realtà Monet aveva osservato bene. In una giornata di sole le zone in ombra non ricevono la luce diretta, gialla, ma quella diffusa dal cielo, che è azzurra. Le ombre sulla neve sono quindi davvero bluastre.',
      'Anche Camille Pissarro, Alfred Sisley e Gustave Caillebotte dipinsero strade, villaggi e tetti imbiancati. Ognuno di questi quadri insegna a guardare: la prossima volta che vedi la neve al sole, cerca il blu nelle ombre.',
    ],
    refs: ['Musée d\'Orsay, scheda de "La Pie" di Claude Monet', 'Charles S. Moffett, "Impressionists in Winter: Effets de Neige"'],
  },
  {
    id: 'hokusai', cat: 'arte', title: 'Hokusai e la Grande onda', sub: 'Una stampa giapponese diventata immagine del mondo',
    tags: ['hokusai', 'ukiyo-e', 'fuji', 'xilografia', 'blu di prussia'],
    body: [
      '"La grande onda presso la costa di Kanagawa" è una xilografia del maestro giapponese Katsushika Hokusai, pubblicata intorno al 1831 come parte della serie "Trentasei vedute del monte Fuji". È probabilmente l\'opera d\'arte giapponese più riprodotta al mondo.',
      'Un\'onda enorme, con la cresta che si apre in artigli di schiuma, incombe su tre barche di rematori. Sullo sfondo, piccolo e immobile, c\'è il Fuji innevato. Il contrasto tra la furia del mare e la calma della montagna, che sembra a sua volta un\'onda lontana, è il cuore della composizione.',
      'Si tratta di una stampa ukiyo-e, le "immagini del mondo fluttuante", destinate a un pubblico ampio e vendute a prezzi accessibili. Ogni colore richiedeva una matrice di legno intagliata separatamente; artisti, intagliatori e stampatori lavoravano insieme. Hokusai sfruttò il blu di Prussia, un pigmento sintetico importato dall\'Europa, intenso e stabile.',
      'Quando, nella seconda metà dell\'Ottocento, le stampe giapponesi arrivarono in Europa, influenzarono profondamente Van Gogh, Monet, Degas e molti altri: fu il fenomeno del giapponismo. Hokusai stesso, che firmava le opere con molti nomi diversi, si definiva in vecchiaia "un vecchio pazzo per la pittura".',
    ],
    refs: ['British Museum, collezione online, "The Great Wave"', 'Timothy Clark, "Hokusai: Beyond the Great Wave"'],
  },
  {
    id: 'maglia', cat: 'arte', title: 'Storia del lavoro a maglia', sub: 'Dai calzini egizi ai maglioni delle isole Shetland',
    tags: ['maglia', 'lana', 'fair isle', 'nordico', 'artigianato'],
    body: [
      'Il lavoro a maglia è più giovane di quanto si pensi. Tecniche simili, come il nalbinding, che usa un solo ago per creare anelli di filo intrecciati, sono molto antiche. I più antichi oggetti realizzati con la vera maglia a due ferri, invece, sono calze di cotone trovate in Egitto e risalenti a un periodo tra l\'XI e il XIV secolo, decorate con motivi colorati molto raffinati.',
      'Dal Mediterraneo la tecnica si diffuse in Europa. Nel Medioevo esistevano corporazioni di magliai, e la maglia era un mestiere spesso maschile. Nel 1589 l\'inglese William Lee inventò un telaio meccanico per calze, uno dei primi passi verso la produzione industriale.',
      'Nei paesi del Nord la maglia divenne parte della vita quotidiana e dell\'identità locale. Nelle isole Fair Isle e Shetland, in Scozia, nacquero maglioni con bande orizzontali di motivi geometrici, lavorati con due colori per riga. In Norvegia è celebre il motivo "selburose", una stella a otto punte nata nel villaggio di Selbu. In Irlanda, sulle isole Aran, si svilupparono maglioni color panna con trecce in rilievo.',
      'La lana è un materiale straordinario: le sue fibre ondulate intrappolano l\'aria e isolano dal freddo, e riesce a trattenere umidità senza dare subito la sensazione di bagnato. Il ritmo regolare dei ferri, poi, ha qualcosa di meditativo: molte persone lo usano per rilassarsi, punto dopo punto.',
    ],
    refs: ['Richard Rutt, "A History of Hand Knitting"', 'Victoria and Albert Museum, collezioni tessili'],
  },

  // ---------------- LETTERATURA ----------------
  {
    id: 'dante', cat: 'letteratura', title: 'Dante e la Divina Commedia', sub: 'Un viaggio nell\'aldilà, che in fondo all\'Inferno trova il ghiaccio',
    tags: ['dante', 'commedia', 'inferno', 'terzina', 'cocito'],
    body: [
      'La Commedia, che Giovanni Boccaccio chiamò "divina", fu scritta da Dante Alighieri probabilmente tra il 1304 e il 1321, durante l\'esilio da Firenze. È composta da tre cantiche, Inferno, Purgatorio e Paradiso, per un totale di cento canti in terzine di endecasillabi a rima incatenata, uno schema inventato da Dante stesso.',
      'Il poeta racconta un viaggio immaginario compiuto nella primavera del 1300. Smarrito in una selva oscura, viene guidato prima da Virgilio, il poeta latino, attraverso l\'Inferno e il Purgatorio, poi da Beatrice nel Paradiso, fino alla visione di Dio.',
      'Molti immaginano l\'Inferno come un luogo di fuoco, ma Dante lo conclude nel gelo. Nel nono e ultimo cerchio i traditori sono imprigionati nel Cocito, un lago ghiacciato. Al centro, Lucifero agita sei ali enormi, e il vento che ne nasce mantiene il lago gelato. Il freddo, per Dante, è l\'immagine della totale assenza di amore.',
      'La Commedia ha avuto un ruolo decisivo nella formazione della lingua italiana: scritta in volgare fiorentino e non in latino, era destinata a un pubblico ampio. Molte sue espressioni sono entrate nel linguaggio quotidiano.',
    ],
    refs: ['Dante Alighieri, "Divina Commedia", Inferno, canti XXXII-XXXIV', 'Società Dantesca Italiana, risorse online'],
  },
  {
    id: 'leopardi', cat: 'letteratura', title: 'Leopardi e "L\'infinito"', sub: 'Una siepe, un colle, e il pensiero che si perde',
    tags: ['leopardi', 'recanati', 'idilli', 'poesia', 'infinito'],
    body: [
      'Giacomo Leopardi nacque a Recanati, nelle Marche, nel 1798. Crebbe nella ricchissima biblioteca del padre Monaldo, dove passò, come scrisse, "sette anni di studio matto e disperatissimo", imparando da solo greco, latino, ebraico e diverse lingue moderne.',
      '"L\'infinito", composto nel 1819 quando aveva vent\'anni, è uno degli idilli, brevi componimenti in endecasillabi sciolti, cioè senza rima. Sono appena quindici versi. Il poeta siede su un colle solitario; una siepe gli impedisce di vedere l\'orizzonte. Proprio quell\'ostacolo spinge la sua immaginazione oltre: immagina spazi sconfinati, silenzi profondissimi, e poi, sentendo il vento tra le piante, il confronto tra quel suono e il silenzio eterno lo porta a pensare al tempo, alle età passate e al presente.',
      'La poesia termina con un\'immagine dolcissima: il pensiero si perde nell\'immensità, e naufragare in quel mare gli è dolce. Il colle esiste davvero: è il monte Tabor, a Recanati, oggi meta di molti visitatori.',
      'Leopardi è anche autore delle "Operette morali" e dello "Zibaldone", un enorme diario di pensieri. Morì a Napoli nel 1837. Guardare la neve dal finestrino di un treno, lasciando che lo sguardo si perda, è forse un piccolo esercizio leopardiano.',
    ],
    refs: ['Giacomo Leopardi, "Canti"', 'Casa Leopardi, Recanati'],
  },
  {
    id: 'treni-romanzi', cat: 'letteratura', title: 'Il treno nei romanzi', sub: 'Da Anna Karenina all\'Orient Express',
    tags: ['tolstoj', 'christie', 'orient express', 'romanzo', 'viaggio'],
    body: [
      'Fin dalla sua comparsa, il treno ha affascinato gli scrittori. Era il simbolo della modernità, della velocità e degli incontri casuali tra sconosciuti chiusi per ore nello stesso scompartimento.',
      'In "Anna Karenina" di Lev Tolstoj, pubblicato a puntate tra il 1875 e il 1877, il treno attraversa tutto il romanzo: Anna e Vronskij si incontrano per la prima volta in una stazione di Mosca, e un incidente ferroviario all\'inizio del libro getta un\'ombra che si allunga fino alla fine.',
      'Il treno più famoso della letteratura è probabilmente l\'Orient Express, la linea di lusso inaugurata nel 1883 che collegava Parigi a Costantinopoli, l\'attuale Istanbul. Agatha Christie lo rese leggendario con "Assassinio sull\'Orient Express" (1934): il treno resta bloccato dalla neve nei Balcani e l\'investigatore Hercule Poirot deve risolvere un delitto tra i passeggeri. L\'idea le venne anche da un vero blocco per neve avvenuto nel 1929.',
      'Molti altri romanzi e racconti si svolgono sui binari, da "Il treno ha fischiato" di Luigi Pirandello, dove un fischio lontano risveglia in un uomo il desiderio di vivere, ai viaggi letterari di Paul Theroux. Il treno è un luogo sospeso: si è in movimento, eppure fermi, con il tempo per pensare.',
    ],
    refs: ['Lev Tolstoj, "Anna Karenina"', 'Agatha Christie, "Assassinio sull\'Orient Express"', 'Luigi Pirandello, "Novelle per un anno"'],
  },
  {
    id: 'haiku', cat: 'letteratura', title: 'L\'haiku', sub: 'Tre versi e una stagione',
    tags: ['haiku', 'basho', 'giappone', 'kigo', 'poesia'],
    body: [
      'L\'haiku è una forma poetica giapponese brevissima. Nella forma classica conta diciassette "more", unità sonore simili alle sillabe, distribuite in tre segmenti di cinque, sette e cinque. Nelle traduzioni e negli haiku scritti in altre lingue questa misura viene spesso adattata.',
      'Due elementi lo caratterizzano. Il primo è il kigo, la parola di stagione: un riferimento, a volte esplicito a volte allusivo, che colloca la poesia in un momento dell\'anno. Neve, gelo, foglie cadute, il primo vento d\'inverno. Il secondo è il kireji, una "parola che taglia", che crea una pausa e mette a confronto due immagini.',
      'Il grande maestro dell\'haiku è Matsuo Bashō (1644-1694). Viaggiò a piedi per il Giappone e raccontò i suoi cammini in diari che alternano prosa e poesia, come "Lo stretto sentiero del profondo Nord". Il suo componimento più famoso descrive un vecchio stagno e il tuffo di una rana: un solo suono che fa sentire tutto il silenzio intorno. Dopo di lui vanno ricordati Yosa Buson e Kobayashi Issa, che scrisse moltissimi haiku teneri e ironici su piccoli animali.',
      'Scrivere un haiku è un esercizio di attenzione. Prova: guarda dal finestrino, scegli una sola cosa, e descrivila in tre righe, senza spiegarla. Puoi scriverla nel diario.',
    ],
    refs: ['Matsuo Bashō, "Lo stretto sentiero del profondo Nord"', 'R. H. Blyth, "Haiku" (4 volumi)'],
  },

  // ---------------- TECNOLOGIA ----------------
  {
    id: 'telegrafo-radio', cat: 'tecnologia', title: 'Dal telegrafo alla radio', sub: 'Messaggi che viaggiano lungo i fili, e poi nell\'aria',
    tags: ['morse', 'marconi', 'telegrafo', 'radio', 'onde'],
    body: [
      'Lungo molte ferrovie correvano i fili del telegrafo, appesi a file di pali. Il telegrafo elettrico permetteva di inviare messaggi a grande distanza in pochi istanti. Lo statunitense Samuel Morse, con Alfred Vail, sviluppò un sistema e un codice fatto di punti e linee. Il 24 maggio 1844 fu inviato il celebre messaggio tra Washington e Baltimora: "What hath God wrought", "Che cosa ha creato Dio".',
      'Il telegrafo rese possibile coordinare i treni su una linea sola, evitando incidenti, e trasformò il giornalismo: le notizie viaggiavano più veloci delle persone. Nel 1866 un cavo sottomarino stabile collegò Europa e America.',
      'Alla fine dell\'Ottocento l\'italiano Guglielmo Marconi riuscì a trasmettere segnali senza fili, usando le onde elettromagnetiche previste da James Clerk Maxwell e dimostrate sperimentalmente da Heinrich Hertz. Nel 1895, nella villa di famiglia vicino a Bologna, inviò un segnale oltre una collina; nel dicembre 1901 ricevette in Canada un segnale trasmesso dall\'Inghilterra, attraverso l\'Atlantico. Nel 1909 condivise il premio Nobel per la fisica con Karl Ferdinand Braun.',
      'Dagli anni Venti la radio entrò nelle case con musica, notizie e racconti. Le prime radio, come quella del salotto, avevano valvole che si scaldavano e brillavano di una luce arancione.',
    ],
    refs: ['Fondazione Guglielmo Marconi, Sasso Marconi', 'Tom Standage, "The Victorian Internet"'],
  },
  {
    id: 'tempo-ferroviario', cat: 'tecnologia', title: 'Gli orologi e il tempo dei treni', sub: 'Come le ferrovie hanno inventato i fusi orari',
    tags: ['fusi orari', 'greenwich', 'orologio', 'ora', 'meridiano'],
    body: [
      'Prima delle ferrovie ogni città seguiva la propria ora solare: mezzogiorno era il momento in cui il Sole raggiungeva il punto più alto nel cielo. Tra due città distanti qualche centinaio di chilometri da est a ovest c\'era una differenza di vari minuti. Finché si viaggiava a cavallo, non era un problema.',
      'Con i treni lo divenne. Gli orari erano incomprensibili e gli incroci tra convogli sulla stessa linea pericolosi. In Gran Bretagna, a partire dal 1847, le compagnie ferroviarie adottarono un\'ora unica per tutta la rete, quella dell\'osservatorio di Greenwich: la "railway time". In pochi anni la seguirono quasi tutte le città.',
      'Negli Stati Uniti, troppo estesi per un\'ora sola, le compagnie ferroviarie introdussero il 18 novembre 1883 un sistema di fusi orari, larghi circa quindici gradi di longitudine ciascuno, quanto la Terra ruota in un\'ora. Nel 1884, alla Conferenza internazionale del meridiano di Washington, Greenwich fu scelto come meridiano di riferimento per il mondo.',
      'L\'Italia adottò un\'ora unica nazionale nel 1866 e poi, nel 1893, il fuso dell\'Europa centrale, un\'ora avanti rispetto a Greenwich. Gli orologi delle stazioni, grandi e precisi, divennero il cuore del tempo pubblico.',
    ],
    refs: ['Royal Observatory Greenwich, "Greenwich Mean Time"', 'Ian R. Bartky, "Selling the True Time"'],
  },
  {
    id: 'computer', cat: 'tecnologia', title: 'Breve storia del computer', sub: 'Da Turing alla Programma 101',
    tags: ['turing', 'eniac', 'transistor', 'olivetti', 'microprocessore'],
    body: [
      'Nel 1936 il matematico britannico Alan Turing descrisse una macchina teorica capace di eseguire qualsiasi calcolo descrivibile come una sequenza di istruzioni. La "macchina di Turing" è ancora oggi il modello fondamentale dell\'informatica.',
      'I primi calcolatori elettronici nacquero durante e subito dopo la Seconda guerra mondiale. L\'ENIAC, completato negli Stati Uniti nel 1945 e presentato al pubblico nel 1946, occupava una grande stanza e usava circa 18.000 valvole termoioniche. Veniva programmato a mano, collegando cavi e azionando interruttori: un lavoro svolto in gran parte da un gruppo di matematiche.',
      'Nel 1947, nei Bell Labs, John Bardeen, Walter Brattain e William Shockley realizzarono il transistor, molto più piccolo, affidabile ed efficiente delle valvole. Poi vennero i circuiti integrati e, nel 1971, il primo microprocessore commerciale, l\'Intel 4004, progettato con un contributo decisivo dell\'italiano Federico Faggin.',
      'Anche l\'Italia ha una storia importante. L\'Olivetti di Ivrea realizzò l\'Elea 9003, uno dei primi calcolatori commerciali interamente a transistor, e nel 1965 presentò la Programma 101, progettata da un gruppo guidato da Pier Giorgio Perotto: una macchina da scrivania programmabile, considerata uno dei primi personal computer.',
    ],
    refs: ['Alan Turing, "On Computable Numbers" (1936)', 'Archivio Storico Olivetti, Ivrea', 'Computer History Museum, Mountain View'],
  },
  {
    id: 'luce-elettrica', cat: 'tecnologia', title: 'Dalla candela alla lampadina', sub: 'Come abbiamo illuminato le notti d\'inverno',
    tags: ['candela', 'lampada a olio', 'edison', 'led', 'illuminazione'],
    body: [
      'Per gran parte della storia umana, le lunghe sere d\'inverno erano illuminate solo dal fuoco. Le lampade a olio esistono da migliaia di anni; le candele di sego, grasso animale, erano economiche ma fumose e maleodoranti, mentre quelle di cera d\'api, più pulite e profumate, erano un lusso.',
      'Nell\'Ottocento arrivarono le lampade a petrolio e l\'illuminazione a gas nelle strade delle città. Poi l\'elettricità. Molti inventori lavorarono alla lampadina a incandescenza: in Inghilterra Joseph Swan, negli Stati Uniti Thomas Edison, che nel 1879 realizzò un modello a filamento di carbonio abbastanza durevole da avere successo commerciale, insieme a un intero sistema per produrre e distribuire l\'energia.',
      'La lampadina a incandescenza produce luce scaldando un filamento fino a farlo brillare: gran parte dell\'energia diventa calore e solo una piccola parte luce. Le lampade fluorescenti e, soprattutto, i LED sono molto più efficienti e durano molto più a lungo.',
      'La "temperatura di colore" descrive il tono di una luce: valori bassi, intorno ai 2.700 kelvin, corrispondono a una luce calda e ambrata, simile a quella delle vecchie lampadine e delle candele; valori alti a una luce fredda e azzurrina. Nell\'arredamento della sera, una luce calda aiuta a rilassarsi. Nel tuo treno puoi regolarla da "Arreda".',
    ],
    refs: ['Jane Brox, "Brilliant: The Evolution of Artificial Light"', 'Museo della Scienza e della Tecnologia di Milano, sezione energia'],
  },

  // ---------------- CULTURE DEL MONDO ----------------
  {
    id: 'hygge', cat: 'culture', title: 'Hygge, lagom e sisu', sub: 'Tre parole nordiche per vivere bene l\'inverno',
    tags: ['danimarca', 'svezia', 'finlandia', 'hygge', 'benessere'],
    body: [
      'Nei paesi nordici l\'inverno è lungo e buio: a Copenaghen, a dicembre, il sole resta sopra l\'orizzonte per circa sette ore. Non sorprende che queste culture abbiano sviluppato parole speciali per descrivere il modo di affrontarlo.',
      'Hygge, in danese, indica un\'atmosfera di intimità e conforto: candele accese, una coperta, una bevanda calda, la compagnia di persone care, nessuna fretta. È più una sensazione che una cosa. I danesi accendono moltissime candele, tra i consumi più alti d\'Europa. La parola ha radici nel norvegese antico, legate all\'idea di benessere e protezione.',
      'Lagom, in svedese, significa "né troppo né troppo poco", la giusta misura. Esprime un ideale di equilibrio e moderazione, nella vita quotidiana come nel lavoro e nei consumi.',
      'Sisu, in finlandese, è difficile da tradurre: indica una forza d\'animo tenace, la capacità di resistere e andare avanti nelle difficoltà, anche quando sembra impossibile. È considerato un tratto del carattere nazionale finlandese.',
      'Insieme, queste tre parole raccontano un modo di stare al mondo: prendersi cura del calore delle piccole cose, non esagerare, e avere pazienza. Fuori può esserci qualsiasi tormenta.',
    ],
    refs: ['Meik Wiking, "Hygge. La via danese alla felicità"', 'Visit Finland, "Sisu"'],
  },
  {
    id: 'sami', cat: 'culture', title: 'Il popolo sámi', sub: 'Gli abitanti originari del grande Nord europeo',
    tags: ['sami', 'lapponia', 'renne', 'joik', 'sápmi'],
    body: [
      'I Sámi sono il popolo indigeno dell\'estremo Nord europeo. Il loro territorio tradizionale, chiamato Sápmi, si estende nel nord di Norvegia, Svezia, Finlandia e nella penisola di Kola, in Russia. In passato venivano chiamati "lapponi", un termine che molti Sámi oggi considerano inappropriato.',
      'L\'allevamento delle renne è l\'attività più nota della cultura sámi, anche se oggi solo una parte della popolazione la pratica. Le mandrie si spostano con le stagioni tra pascoli invernali e estivi, e gli allevatori le seguono. Altre comunità vivevano tradizionalmente di pesca, caccia e raccolta.',
      'Le lingue sámi appartengono alla famiglia uralica, come il finlandese e l\'ungherese. Se ne contano circa nove ancora parlate, alcune da pochissime persone. Molti termini descrivono con straordinaria precisione la neve, il ghiaccio e le renne.',
      'Un elemento caratteristico è lo joik, un canto tradizionale. A differenza di una canzone che parla di qualcuno, uno joik cerca di evocare direttamente una persona, un animale o un luogo. L\'abito tradizionale, il gákti, ha colori e decorazioni che indicano la provenienza di chi lo indossa.',
      'Norvegia, Svezia e Finlandia hanno parlamenti sámi eletti dalla comunità. Il 6 febbraio si celebra la Giornata nazionale del popolo sámi.',
    ],
    refs: ['Sámediggi (Parlamento sámi di Norvegia), materiali informativi', 'Museo Siida di Inari, Finlandia'],
  },
  {
    id: 'te-mondo', cat: 'culture', title: 'Il tè nel mondo', sub: 'Una foglia, mille cerimonie',
    tags: ['tè', 'cina', 'giappone', 'samovar', 'chai'],
    body: [
      'Il tè si ottiene dalle foglie della Camellia sinensis, una pianta originaria dell\'area tra la Cina sud-occidentale e le regioni vicine. In Cina lo si beve da molti secoli; durante la dinastia Tang, nell\'VIII secolo, Lu Yu scrisse il "Canone del tè", il primo trattato dedicato a questa bevanda. Tè verde, bianco, oolong e nero derivano dalla stessa pianta: cambiano la lavorazione e il grado di ossidazione delle foglie.',
      'In Giappone il tè giunse con i monaci buddhisti e diede vita al chanoyu, la cerimonia del tè, perfezionata nel XVI secolo dal maestro Sen no Rikyū. Il tè in polvere, il matcha, viene sbattuto con un frullino di bambù in un\'atmosfera di grande semplicità e attenzione.',
      'In Gran Bretagna il tè arrivò nel Seicento. Attorno al 1840 Anna, duchessa di Bedford, prese l\'abitudine di un tè pomeridiano con dolci per colmare il lungo intervallo tra pranzo e cena: nacque l\'afternoon tea.',
      'In Russia il tè si prepara con il samovar, un grande bollitore che tiene l\'acqua calda per ore, mentre un concentrato di tè resta in una piccola teiera sopra di esso. In Marocco si serve un tè verde con menta fresca e molto zucchero, versato dall\'alto per creare schiuma. In India il chai si cuoce con latte, zucchero e spezie come cardamomo, zenzero e cannella.',
      'Ovunque, offrire una tazza di tè è un gesto di ospitalità.',
    ],
    refs: ['Lu Yu, "Il canone del tè"', 'Kakuzō Okakura, "Il libro del tè" (1906)'],
  },
  {
    id: 'feste-luce', cat: 'culture', title: 'Le feste della luce d\'inverno', sub: 'Candele e fuochi contro le notti più lunghe',
    tags: ['solstizio', 'santa lucia', 'hanukkah', 'diwali', 'yule'],
    body: [
      'Il solstizio d\'inverno, intorno al 21 dicembre nell\'emisfero nord, è il giorno con meno ore di luce dell\'anno. Da allora le giornate tornano ad allungarsi. Non stupisce che in molte culture, in questo periodo, si accendano fuochi, candele e lumi.',
      'In Svezia, il 13 dicembre, si celebra Santa Lucia. In scuole, chiese e case una ragazza vestita di bianco, con una corona di candele sul capo, guida un corteo che canta e porta dolci allo zafferano, i lussekatter. Anche in molte zone d\'Italia Santa Lucia è attesa dai bambini, che ricevono doni.',
      'La festa ebraica di Hanukkah dura otto giorni, di solito a dicembre. Ogni sera si accende una luce in più sul candelabro a nove bracci, la hanukkiah, per ricordare il miracolo dell\'olio che, secondo la tradizione, bastò per otto giorni nel Tempio di Gerusalemme.',
      'Diwali, la festa delle luci celebrata da induisti, giainisti e sikh, cade invece in autunno, tra ottobre e novembre: le case si riempiono di piccole lampade a olio, i diya, per celebrare la vittoria della luce sulle tenebre.',
      'Nei paesi del Nord Europa, l\'antica festa di Yule segnava il ritorno del sole; molte sue usanze, come il ceppo da bruciare nel camino e i rami sempreverdi in casa, sono confluite nelle tradizioni natalizie.',
    ],
    refs: ['Ronald Hutton, "The Stations of the Sun"', 'Istituto Svedese, "Lucia in Sweden"'],
  },
];
