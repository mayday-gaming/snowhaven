// Biblioteca del mondo, prima parte: astronomia, storia, geografia, natura, filosofia.
// Testi originali scritti per Snowhaven.

export const ARTICLES_A = [
  // ---------------- ASTRONOMIA ----------------
  {
    id: 'aurore', cat: 'astronomia', title: 'Le aurore polari', sub: 'Perché il cielo del Nord si accende di verde e di viola',
    tags: ['aurora boreale', 'vento solare', 'magnetosfera', 'ossigeno', 'azoto'],
    body: [
      'Le aurore nascono dal Sole. La nostra stella emette di continuo un flusso di particelle cariche, soprattutto elettroni e protoni, chiamato vento solare. Quando questo flusso raggiunge la Terra incontra la magnetosfera, lo scudo magnetico generato dal nucleo del pianeta, che devia gran parte delle particelle.',
      'Una parte dell\'energia, però, viene accumulata nella coda della magnetosfera, il lungo strascico che si allunga dalla parte opposta al Sole. Quando questa energia si libera, gli elettroni vengono accelerati lungo le linee del campo magnetico verso le regioni polari e precipitano nell\'alta atmosfera, tra circa 100 e 300 chilometri di quota.',
      'Lì urtano gli atomi e le molecole dell\'aria e li eccitano: quando tornano allo stato di partenza, liberano l\'energia sotto forma di luce. Il colore dipende dal gas e dall\'altezza. L\'ossigeno atomico, intorno ai 100-200 chilometri, produce il verde tipico delle aurore, con una lunghezza d\'onda di 557,7 nanometri. Più in alto, dove l\'aria è rarefatta, lo stesso ossigeno emette un rosso cupo a 630 nanometri. L\'azoto aggiunge sfumature blu e violacee, spesso visibili sul bordo inferiore delle cortine.',
      'Le aurore si concentrano in due anelli attorno ai poli magnetici, gli ovali aurorali. Per questo si vedono spesso in Norvegia, Finlandia, Islanda, Canada e Alaska nell\'emisfero nord (aurora boreale), e in Antartide, Tasmania e Nuova Zelanda in quello sud (aurora australe). Durante le tempeste geomagnetiche più intense gli ovali si allargano e l\'aurora può comparire anche a latitudini molto più basse, perfino sopra l\'Italia.',
      'Il nome "aurora borealis" fu reso popolare da Galileo Galilei nel Seicento: Aurora era la dea romana del mattino, Borea il vento del nord.',
    ],
    refs: ['Enciclopedia Treccani, voce "Aurora polare"', 'NASA, pagine divulgative sulla meteorologia spaziale (Space Weather)', 'ESA, "Il Sole e le aurore"'],
  },
  {
    id: 'sistema-solare', cat: 'astronomia', title: 'Il Sistema solare', sub: 'Otto pianeti, una stella e un\'enorme quantità di spazio vuoto',
    tags: ['pianeti', 'sole', 'plutone', 'unità astronomica'],
    body: [
      'Il Sistema solare è formato dal Sole e da tutto ciò che gli orbita intorno: otto pianeti, i loro satelliti, i pianeti nani, gli asteroidi e le comete. Si è formato circa 4,6 miliardi di anni fa dal collasso di una nube di gas e polvere; il Sole da solo contiene più del 99,8% della massa dell\'intero sistema.',
      'I quattro pianeti più vicini al Sole, Mercurio, Venere, Terra e Marte, sono rocciosi e relativamente piccoli. Oltre la fascia principale degli asteroidi si trovano i giganti: Giove e Saturno, composti soprattutto di idrogeno ed elio, e Urano e Nettuno, detti giganti ghiacciati perché ricchi di acqua, ammoniaca e metano.',
      'Le distanze si misurano spesso in unità astronomiche (UA): una UA è la distanza media tra la Terra e il Sole, circa 150 milioni di chilometri. La luce del Sole impiega poco più di otto minuti per arrivare fino a noi; per raggiungere Nettuno, a circa 30 UA, ci mette più di quattro ore.',
      'Plutone, scoperto nel 1930 da Clyde Tombaugh, è stato considerato il nono pianeta per oltre settant\'anni. Nel 2006 l\'Unione Astronomica Internazionale ha stabilito una definizione precisa di pianeta: un corpo deve orbitare attorno al Sole, avere una forma quasi sferica e aver "ripulito" la propria orbita da altri oggetti. Plutone non soddisfa l\'ultima condizione ed è stato riclassificato come pianeta nano, insieme a Cerere, Eris e altri.',
      'Più lontano ancora si estendono la fascia di Kuiper, popolata da corpi ghiacciati, e la nube di Oort, un ipotetico guscio di comete che potrebbe arrivare fino a un anno luce dal Sole.',
    ],
    refs: ['NASA, Solar System Exploration', 'Unione Astronomica Internazionale, risoluzione B5 del 2006'],
  },
  {
    id: 'luna', cat: 'astronomia', title: 'La Luna e le sue fasi', sub: 'La compagna silenziosa che illumina le notti di neve',
    tags: ['fasi lunari', 'maree', 'apollo', 'satellite'],
    body: [
      'La Luna è l\'unico satellite naturale della Terra. Orbita a una distanza media di circa 384.400 chilometri e ha un diametro di circa 3.474 chilometri, poco più di un quarto di quello terrestre. Secondo l\'ipotesi oggi più accreditata si formò dai detriti di un enorme impatto tra la giovane Terra e un corpo grande più o meno come Marte.',
      'La Luna non produce luce propria: riflette quella del Sole. Le fasi dipendono da quanta parte della metà illuminata vediamo dalla Terra. Alla luna nuova la faccia illuminata guarda lontano da noi; poi la falce cresce, arriva al primo quarto, alla luna piena e torna a calare. Il ciclo completo delle fasi, il mese sinodico, dura in media circa 29,5 giorni.',
      'Dalla Terra vediamo sempre la stessa faccia della Luna. Non è una coincidenza: la Luna impiega lo stesso tempo a ruotare su sé stessa e a compiere un giro attorno alla Terra. Questo fenomeno si chiama rotazione sincrona ed è il risultato delle forze di marea che, nel corso di milioni di anni, ne hanno rallentato la rotazione.',
      'Le macchie scure visibili a occhio nudo sono i "mari", vaste pianure di lava solidificata; le zone chiare sono altopiani più antichi e pieni di crateri. Il 20 luglio 1969, con la missione Apollo 11, Neil Armstrong e Buzz Aldrin furono i primi esseri umani a camminare sulla Luna, mentre Michael Collins li attendeva in orbita.',
      'La gravità lunare, insieme a quella solare, solleva e abbassa gli oceani terrestri: sono le maree, che si ripetono in genere due volte al giorno.',
    ],
    refs: ['NASA, "Moon: Facts"', 'Agenzia Spaziale Italiana, schede divulgative sulla Luna'],
  },
  {
    id: 'cielo-inverno', cat: 'astronomia', title: 'Le costellazioni d\'inverno', sub: 'Orione, il Triangolo invernale e la stella più brillante del cielo',
    tags: ['orione', 'sirio', 'pleiadi', 'stella polare', 'betelgeuse'],
    body: [
      'Le notti d\'inverno dell\'emisfero nord offrono alcune delle costellazioni più luminose e facili da riconoscere. La regina è Orione, il cacciatore della mitologia greca. Si individua grazie alla Cintura, tre stelle allineate di luminosità simile. In alto a sinistra brilla Betelgeuse, una supergigante rossa enorme e relativamente vicina alla fine della sua vita; in basso a destra Rigel, una supergigante azzurra.',
      'Prolungando la Cintura verso il basso a sinistra si arriva a Sirio, nel Cane Maggiore: è la stella più brillante del cielo notturno. Dista circa 8,6 anni luce ed è in realtà un sistema doppio, con una piccola nana bianca, Sirio B, che le orbita intorno.',
      'Proseguendo la linea della Cintura nella direzione opposta si incontra Aldebaran, l\'occhio arancione del Toro, e poco oltre le Pleiadi, un ammasso di stelle giovani e calde. A occhio nudo se ne distinguono sei o sette; per questo molte culture le chiamano "le sette sorelle".',
      'Betelgeuse, Sirio e Procione, nel Cane Minore, formano il Triangolo invernale. Più in alto, Castore e Polluce segnano le teste dei Gemelli, mentre la brillante Capella domina l\'Auriga.',
      'Tutto il cielo sembra ruotare attorno a un punto vicino alla Stella Polare, nell\'Orsa Minore. La Polare non è particolarmente luminosa, ma si trova quasi esattamente in corrispondenza del polo nord celeste: per secoli ha guidato viaggiatori e naviganti. Per trovarla basta prolungare di circa cinque volte la distanza tra le due stelle finali del "carro" dell\'Orsa Maggiore.',
    ],
    refs: ['Unione Astrofili Italiani, guide al cielo stagionale', 'Ian Ridpath, "Stelle e pianeti" (guida da campo)'],
  },

  // ---------------- STORIA ----------------
  {
    id: 'ferrovia', cat: 'storia', title: 'Breve storia della ferrovia', sub: 'Dalle miniere inglesi alla Transiberiana',
    tags: ['treno', 'stephenson', 'napoli portici', 'transiberiana', 'locomotiva a vapore'],
    body: [
      'Molto prima delle locomotive esistevano già i binari: nelle miniere europee si usavano carrelli spinti a mano o trainati da cavalli lungo guide di legno, poi di ferro. La svolta arrivò con la macchina a vapore. Nel 1804 l\'ingegnere Richard Trevithick fece circolare nel Galles una delle prime locomotive su rotaia.',
      'Il 27 settembre 1825 fu inaugurata in Inghilterra la Stockton and Darlington Railway, la prima ferrovia pubblica a usare locomotive a vapore. Nel 1829, alla gara di Rainhill, la "Rocket" di George e Robert Stephenson dimostrò di essere affidabile e veloce, e l\'anno dopo aprì la linea Liverpool-Manchester, la prima pensata per passeggeri e merci con un orario regolare.',
      'In Italia la prima linea fu la Napoli-Portici, inaugurata il 3 ottobre 1839 nel Regno delle Due Sicilie: circa sette chilometri lungo la costa. Nei decenni successivi le ferrovie si moltiplicarono, cambiando per sempre il modo di misurare le distanze e perfino il tempo, perché obbligarono le città ad accordare gli orologi.',
      'Negli Stati Uniti la prima ferrovia transcontinentale fu completata il 10 maggio 1869 a Promontory Summit, nello Utah. In Russia la Transiberiana, costruita tra il 1891 e il 1916, collega Mosca a Vladivostok con oltre 9.000 chilometri di binari: è ancora oggi la linea ferroviaria più lunga del mondo.',
      'Il vapore ha lasciato il posto al diesel e all\'elettricità nel corso del Novecento, e in molti paesi i treni ad alta velocità superano i 300 chilometri orari. Ma il ritmo dei giunti sulle rotaie, il "tu-tum" che culla i viaggiatori, è rimasto lo stesso.',
    ],
    refs: ['Museo Nazionale Ferroviario di Pietrarsa (Napoli)', 'Christian Wolmar, "Blood, Iron and Gold: How the Railways Transformed the World"'],
  },
  {
    id: 'stampa', cat: 'storia', title: 'La stampa a caratteri mobili', sub: 'Gutenberg, Aldo Manuzio e la moltiplicazione dei libri',
    tags: ['gutenberg', 'manuzio', 'libri', 'tipografia', 'venezia'],
    body: [
      'Fino al Quattrocento in Europa i libri venivano copiati a mano, spesso nei monasteri: ogni volume richiedeva mesi di lavoro. In Cina e in Corea si stampava già da secoli, prima con matrici di legno intagliate e poi con caratteri mobili di argilla e di metallo, ma la tecnica non si era diffusa in Occidente.',
      'Intorno al 1450 a Magonza, in Germania, Johannes Gutenberg mise a punto un sistema completo: caratteri metallici fusi in serie con uno stampo regolabile, un inchiostro a base oleosa che aderiva bene al metallo e un torchio derivato da quelli usati per l\'uva. La sua Bibbia, completata attorno al 1455, è il primo grande libro stampato in Europa con caratteri mobili.',
      'La nuova arte si diffuse con una rapidità sorprendente. Venezia, ricca e piena di commerci, divenne alla fine del secolo una delle capitali europee della stampa. Qui lavorò Aldo Manuzio, che a partire dal 1494 pubblicò edizioni curatissime di classici greci e latini. Nel 1501 introdusse libri di piccolo formato, facili da portare con sé, e un nuovo carattere inclinato, il corsivo, inciso da Francesco Griffo.',
      'I libri a stampa costavano molto meno di quelli manoscritti. Questo favorì la diffusione delle idee del Rinascimento, delle scoperte scientifiche e dei dibattiti religiosi, e contribuì a stabilizzare le lingue nazionali, fissandone l\'ortografia.',
      'Ancora oggi molti termini tipografici, come "maiuscolo" e "minuscolo" o "interlinea", ricordano quel mondo di piombo, inchiostro e torchi.',
    ],
    refs: ['Museo Gutenberg di Magonza', 'Enciclopedia Treccani, voce "Manuzio, Aldo"'],
  },
  {
    id: 'via-della-seta', cat: 'storia', title: 'La Via della Seta', sub: 'Una rete di strade, carovane e idee tra Oriente e Occidente',
    tags: ['marco polo', 'cina', 'carovane', 'commercio', 'samarcanda'],
    body: [
      'Con "Via della Seta" non si indica una strada sola, ma una vasta rete di percorsi terrestri e marittimi che per circa due millenni collegò la Cina al Mediterraneo, passando per l\'Asia centrale, la Persia, l\'India e l\'Arabia. Il nome è relativamente recente: fu il geografo tedesco Ferdinand von Richthofen a coniare il termine "Seidenstraße" nel 1877.',
      'I primi grandi scambi risalgono all\'epoca della dinastia Han, nel II secolo avanti Cristo. Dalla Cina partivano seta, porcellane e carta; verso oriente viaggiavano cavalli, vetro, argento, spezie e tessuti. Poche merci percorrevano l\'intero tragitto: passavano di mano in mano, di oasi in oasi, attraverso città carovaniere come Samarcanda, Bukhara e Kashgar.',
      'Lungo queste strade non viaggiavano solo merci. Il buddhismo arrivò in Cina dall\'India; tecniche come la fabbricazione della carta raggiunsero il mondo islamico e poi l\'Europa; si scambiavano ricette, strumenti musicali, conoscenze astronomiche e mediche.',
      'Il viaggiatore più famoso è il veneziano Marco Polo (1254-1324), che raggiunse la corte del sovrano mongolo Kublai Khan. Il racconto delle sue esperienze, dettato in prigione a Rustichello da Pisa e noto come "Il Milione", fece conoscere a generazioni di europei un Oriente sterminato e meraviglioso.',
      'Con l\'apertura delle grandi rotte oceaniche, dal Cinquecento in poi, le vie carovaniere persero importanza. Restano le città, i caravanserragli lungo i percorsi e un\'idea di mondo connesso che ancora oggi affascina.',
    ],
    refs: ['UNESCO, "Silk Roads Programme"', 'Peter Frankopan, "Le vie della seta"'],
  },
  {
    id: 'rinascimento', cat: 'storia', title: 'Il Rinascimento', sub: 'Quando Firenze guardò all\'antico per inventare il moderno',
    tags: ['firenze', 'medici', 'brunelleschi', 'leonardo', 'umanesimo'],
    body: [
      'Il Rinascimento è la grande stagione culturale che, tra la fine del Trecento e il Cinquecento, partì dall\'Italia e si diffuse in tutta Europa. Il nome stesso esprime l\'idea di una "rinascita": la riscoperta dei testi e dei monumenti dell\'antichità greca e romana, studiati con occhi nuovi dagli umanisti.',
      'Firenze ne fu il cuore. Qui la ricchezza dei banchieri e dei mercanti, e in particolare della famiglia Medici, sostenne artisti e studiosi. Filippo Brunelleschi realizzò la cupola di Santa Maria del Fiore, completata nel 1436 senza le tradizionali impalcature di sostegno, e definì le regole della prospettiva lineare, che permise ai pittori di rappresentare lo spazio in modo convincente.',
      'In pochi decenni lavorarono a Firenze o vi si formarono Donatello, Masaccio, Botticelli, Leonardo da Vinci e Michelangelo. Leonardo incarna l\'ideale dell\'uomo universale: pittore, ingegnere, anatomista, osservatore instancabile della natura, autore di migliaia di pagine di appunti scritti da destra a sinistra.',
      'Il Rinascimento non riguardò solo l\'arte. Rinnovò lo studio della lingua, della filosofia, della politica, pensiamo a Niccolò Machiavelli, e preparò la rivoluzione scientifica dei secoli successivi. La stampa a caratteri mobili moltiplicò i libri e fece circolare le nuove idee molto più rapidamente.',
      'Dall\'Italia, il gusto rinascimentale raggiunse Francia, Spagna, Fiandre e Inghilterra, intrecciandosi con le tradizioni locali.',
    ],
    refs: ['Giorgio Vasari, "Le vite de\' più eccellenti pittori, scultori e architettori" (1550)', 'Galleria degli Uffizi, percorsi online'],
  },

  // ---------------- GEOGRAFIA ----------------
  {
    id: 'taiga', cat: 'geografia', title: 'Taiga e tundra', sub: 'Le grandi terre fredde del Nord',
    tags: ['foresta boreale', 'permafrost', 'conifere', 'siberia', 'canada'],
    body: [
      'Attorno al Polo Nord, a latitudini elevate, si susseguono due grandi ambienti. Più a sud si estende la taiga, o foresta boreale: un\'immensa fascia di conifere che attraversa Canada, Alaska, Scandinavia e Russia. È considerata il bioma terrestre più esteso del pianeta.',
      'Nella taiga gli inverni sono lunghi e rigidi, le estati brevi ma luminose. Dominano abeti, pini, larici e betulle. Il larice è una curiosità: pur essendo una conifera, perde gli aghi ogni autunno, una strategia che lo aiuta a resistere a temperature estreme come quelle della Siberia orientale.',
      'Più a nord gli alberi diventano radi e poi scompaiono: comincia la tundra. Qui il sottosuolo resta gelato tutto l\'anno, anche per centinaia di metri di profondità. È il permafrost. D\'estate si scongela soltanto lo strato superficiale, che diventa una distesa di muschi, licheni, erbe basse, arbusti nani e piccoli laghi.',
      'Questi ambienti ospitano animali adattati al freddo: renne e caribù, alci, volpi artiche, lupi, gufi delle nevi, lemming. Molti uccelli migrano nella tundra solo per la breve estate, quando il sole quasi non tramonta e gli insetti abbondano.',
      'Taiga e tundra custodiscono enormi quantità di carbonio nei suoli, nelle torbiere e nel permafrost. Per questo sono studiate con attenzione: il riscaldamento globale, più rapido nelle regioni artiche, ne sta già modificando gli equilibri.',
    ],
    refs: ['WWF, schede sugli ecosistemi boreali', 'National Snow and Ice Data Center (NSIDC), "Permafrost"'],
  },
  {
    id: 'montagne', cat: 'geografia', title: 'Le montagne più alte', sub: 'Una cima per ogni continente',
    tags: ['everest', 'k2', 'monte bianco', 'himalaya', 'aconcagua'],
    body: [
      'Le catene montuose nascono principalmente dallo scontro tra le placche tettoniche. L\'Himalaya, la catena più alta del mondo, si è sollevata a partire da circa 50 milioni di anni fa, quando la placca indiana ha iniziato a premere contro quella eurasiatica. Il processo non è concluso: queste montagne continuano a crescere di qualche millimetro all\'anno, mentre l\'erosione le consuma.',
      'La vetta più alta della Terra è l\'Everest, chiamato Sagarmatha in Nepal e Chomolungma in Tibet. Una misurazione congiunta di Cina e Nepal, annunciata nel 2020, ne ha stabilito l\'altezza in 8.848,86 metri. Fu raggiunto per la prima volta il 29 maggio 1953 da Edmund Hillary e Tenzing Norgay. Il K2, la seconda montagna del mondo con circa 8.611 metri, fu conquistato nel 1954 da una spedizione italiana con Achille Compagnoni e Lino Lacedelli.',
      'Ogni continente ha la sua cima più alta. In Sud America è l\'Aconcagua, nelle Ande argentine, circa 6.961 metri. In Nord America il Denali, in Alaska, circa 6.190 metri. In Africa il Kilimangiaro, un vulcano isolato in Tanzania, circa 5.895 metri. In Antartide il Massiccio Vinson, oltre 4.800 metri.',
      'In Europa la questione dipende da dove si traccia il confine con l\'Asia: se si include il Caucaso, la vetta più alta è l\'Elbrus, circa 5.642 metri; altrimenti è il Monte Bianco, che supera i 4.800 metri e la cui altezza esatta varia di poco nel tempo per lo spessore della calotta di ghiaccio sulla cima.',
      'Con la quota l\'aria si fa più rarefatta e fredda: in media la temperatura scende di circa 6,5 gradi ogni mille metri. Per questo anche vicino all\'equatore le cime più alte sono coperte di neve.',
    ],
    refs: ['National Geographic, "Mount Everest"', 'CAI, Club Alpino Italiano, storia della spedizione al K2 del 1954'],
  },
  {
    id: 'bajkal', cat: 'geografia', title: 'Il lago Bajkal', sub: 'Il lago più profondo e antico della Terra, d\'inverno di ghiaccio trasparente',
    tags: ['lago', 'siberia', 'ghiaccio', 'russia', 'foca'],
    body: [
      'Nel cuore della Siberia, a nord della Mongolia, si allunga per oltre 600 chilometri il lago Bajkal. È il lago più profondo del pianeta, con una profondità massima di circa 1.640 metri, e probabilmente il più antico: si stima che esista da 25-30 milioni di anni.',
      'Il Bajkal contiene circa un quinto di tutta l\'acqua dolce superficiale liquida della Terra: più dell\'intero sistema dei Grandi Laghi nordamericani messi insieme. La sua acqua è eccezionalmente limpida e povera di sali.',
      'In inverno il lago gela. Da gennaio fino a maggio la superficie si copre di uno strato di ghiaccio che può superare il metro di spessore, così trasparente in certi punti da lasciar vedere il fondale. Il vento spazza via la neve e lascia lastre azzurre, crepe che risuonano come colpi lontani e bolle di metano imprigionate a strati nel ghiaccio. Per decenni, sopra il ghiaccio, sono state perfino tracciate strade temporanee.',
      'Il lago ospita moltissime specie che non vivono in nessun altro luogo, come la nerpa, l\'unica foca al mondo che vive esclusivamente in acqua dolce, e l\'omul, un pesce della famiglia dei salmoni.',
      'Dal 1996 il Bajkal è Patrimonio dell\'umanità UNESCO. Lungo la sua sponda meridionale corre un tratto della Transiberiana, uno dei paesaggi più famosi di tutta la linea.',
    ],
    refs: ['UNESCO World Heritage Centre, "Lake Baikal"', 'Enciclopedia Treccani, voce "Bajkal"'],
  },
  {
    id: 'poli', cat: 'geografia', title: 'Polo Nord e Polo Sud', sub: 'Un oceano ghiacciato e un continente sepolto',
    tags: ['artide', 'antartide', 'amundsen', 'scott', 'banchisa'],
    body: [
      'I due poli si somigliano solo in apparenza. Il Polo Nord si trova in mezzo all\'oceano Artico: sotto il ghiaccio marino, la banchisa, c\'è acqua profonda più di quattromila metri. Il Polo Sud invece si trova su un continente, l\'Antartide, coperto da una calotta di ghiaccio che in alcuni punti supera i quattro chilometri di spessore.',
      'L\'Antartide è il luogo più freddo, secco e ventoso della Terra. Nella stazione russa di Vostok, nel 1983, è stata misurata una temperatura dell\'aria di -89,2 gradi; misure satellitari hanno rilevato superfici ancora più fredde. La calotta antartica contiene la gran parte del ghiaccio di acqua dolce del pianeta.',
      'La corsa al Polo Sud è una delle storie più celebri dell\'esplorazione. Il norvegese Roald Amundsen lo raggiunse il 14 dicembre 1911, usando slitte trainate da cani. Il britannico Robert Falcon Scott vi arrivò il 17 gennaio 1912 e trovò la tenda lasciata dai norvegesi; lui e i suoi compagni morirono durante il viaggio di ritorno.',
      'Nel 1959 dodici paesi firmarono il Trattato Antartico, che riserva il continente alla pace e alla ricerca scientifica. Oggi vi operano decine di basi, tra cui la stazione italiana Mario Zucchelli e la base italo-francese Concordia.',
      'Nell\'Artico vivono orsi polari, trichechi e foche; in Antartide pinguini, foche e albatri. Orsi e pinguini, contrariamente alle illustrazioni, non si incontrano mai in natura.',
    ],
    refs: ['Programma Nazionale di Ricerche in Antartide (PNRA)', 'British Antarctic Survey, risorse divulgative'],
  },

  // ---------------- NATURA ----------------
  {
    id: 'fiocchi', cat: 'natura', title: 'Come nasce un fiocco di neve', sub: 'Sei braccia, infinite forme',
    tags: ['neve', 'cristalli', 'ghiaccio', 'bentley', 'nakaya'],
    body: [
      'Un fiocco di neve comincia la sua vita in una nuvola, attorno a una minuscola particella di polvere o di polline. Quando il vapore acqueo si deposita su di essa a temperature sotto lo zero, gli atomi di idrogeno e ossigeno si dispongono in un reticolo regolare: la struttura cristallina del ghiaccio comune è esagonale. Per questo i cristalli di neve hanno quasi sempre sei lati o sei braccia.',
      'La forma precisa dipende dalla temperatura e dall\'umidità che il cristallo incontra mentre cresce e cade. Intorno ai -2 gradi tendono a formarsi piastrine sottili; verso i -5 aghi e colonne; intorno ai -15 gradi, con molta umidità, crescono le stelle ramificate, i dendriti, quelle che disegniamo sui biglietti d\'inverno. Ogni fiocco attraversa condizioni leggermente diverse, ed è per questo che due fiocchi complessi identici sono considerati praticamente impossibili.',
      'Il primo a fotografare un cristallo di neve fu l\'americano Wilson Bentley, nel 1885, collegando un microscopio a una macchina fotografica nella sua fattoria del Vermont. Ne ritrasse migliaia. Negli anni Trenta il fisico giapponese Ukichiro Nakaya riuscì a far crescere cristalli in laboratorio e a collegare ciascuna forma alle condizioni in cui nasceva. Amava dire che i cristalli di neve sono lettere inviate dal cielo.',
      'La neve fresca è fatta in gran parte di aria: per questo attutisce i suoni e rende così silenzioso un paesaggio appena imbiancato. Lo stesso motivo la rende un ottimo isolante, sotto cui piccoli animali e piante superano l\'inverno.',
    ],
    refs: ['Kenneth G. Libbrecht, "The Snowflake: Winter\'s Secret Beauty"', 'Wilson Bentley e W. J. Humphreys, "Snow Crystals" (1931)'],
  },
  {
    id: 'animali-inverno', cat: 'natura', title: 'Gli animali dell\'inverno', sub: 'Pellicce bianche, letarghi e grandi migrazioni',
    tags: ['ermellino', 'volpe artica', 'letargo', 'marmotta', 'pernice bianca'],
    body: [
      'Per gli animali l\'inverno è una sfida: fa freddo e il cibo scarseggia. Le strategie per superarlo sono molte. Alcuni partono: le rondini volano verso l\'Africa, le gru si spostano verso sud in grandi stormi. Altri restano e cambiano aspetto.',
      'L\'ermellino, la lepre variabile e la pernice bianca sostituiscono il manto estivo, bruno o grigio, con uno bianco che li rende quasi invisibili sulla neve. Il cambiamento è regolato soprattutto dalla durata del giorno: quando le giornate si accorciano, l\'organismo produce i nuovi peli o le nuove piume. La volpe artica ha una pelliccia tra le più isolanti del mondo animale e zampe coperte di pelo.',
      'Altri animali entrano in letargo. La marmotta delle Alpi trascorre l\'inverno in una tana sotterranea con la famiglia: il battito del cuore e la temperatura corporea si abbassano moltissimo, e l\'animale vive delle riserve di grasso accumulate in estate. Anche ghiri e ricci vanno in letargo. L\'orso bruno invece entra in un sonno invernale meno profondo: la temperatura scende di pochi gradi e l\'animale può svegliarsi facilmente.',
      'Uccelli piccoli come la cincia restano attivi tutto l\'inverno: di notte gonfiano le piume e abbassano la temperatura del corpo per risparmiare energia, e di giorno passano quasi tutto il tempo a cercare semi e insetti. Una mangiatoia sul davanzale, per loro, fa davvero la differenza.',
    ],
    refs: ['Parco Nazionale del Gran Paradiso, schede sulla fauna alpina', 'Bernd Heinrich, "Winter World"'],
  },
  {
    id: 'conifere', cat: 'natura', title: 'Abeti, pini e larici', sub: 'Come fanno le conifere a restare verdi sotto la neve',
    tags: ['abete', 'pino', 'larice', 'aghi', 'foresta'],
    body: [
      'Le conifere sono piante antichissime, comparse molto prima delle piante con fiori. Il nome deriva dai coni, le "pigne", che custodiscono i semi. Molte specie sono sempreverdi: non perdono tutte le foglie insieme, ma le rinnovano un po\' alla volta nel corso degli anni.',
      'Le loro foglie sono aghi sottili, coperti da uno strato di cera che limita la perdita d\'acqua. D\'inverno il terreno gelato non lascia assorbire acqua alle radici, quindi risparmiarla è essenziale. Le cellule degli aghi accumulano zuccheri e altre sostanze che agiscono come un antigelo naturale.',
      'Anche la forma aiuta. Molti abeti hanno una chioma a cono, con rami flessibili rivolti verso il basso: la neve tende a scivolare via invece di accumularsi e spezzarli. Il colore scuro, poi, assorbe meglio la poca luce invernale.',
      'Nelle Alpi è facile confondere l\'abete rosso e l\'abete bianco. L\'abete rosso, Picea abies, ha aghi pungenti disposti tutto intorno al rametto e pigne che pendono verso il basso. L\'abete bianco, Abies alba, ha aghi piatti con due strisce chiare sulla pagina inferiore e pigne erette che si sfaldano direttamente sull\'albero.',
      'Il larice è l\'eccezione: è una conifera ma in autunno i suoi aghi diventano dorati e cadono. Così, in inverno, non ha foglie da proteggere dal gelo.',
    ],
    refs: ['Orto Botanico dell\'Università di Padova, schede sulle gimnosperme', 'Alberto Pirola, "Gli alberi delle Alpi"'],
  },
  {
    id: 'gatto', cat: 'natura', title: 'Il gatto domestico', sub: 'Un piccolo felino che ha scelto di vivere con noi',
    tags: ['gatto', 'fusa', 'felis catus', 'egitto', 'domesticazione'],
    body: [
      'Il gatto domestico, Felis catus, discende dal gatto selvatico africano, Felis lybica. La domesticazione cominciò probabilmente nella Mezzaluna Fertile, quando le prime comunità di agricoltori iniziarono a conservare cereali che attiravano i topi. I gatti si avvicinarono ai villaggi per cacciare, e gli esseri umani li accolsero volentieri.',
      'Una sepoltura scoperta a Cipro, datata a circa 9.500 anni fa, conteneva una persona e un gatto vicini: è una delle testimonianze più antiche di questo legame. Nell\'antico Egitto i gatti erano molto amati e associati alla dea Bastet; alcuni venivano persino mummificati.',
      'I gatti dormono molto: in media tra le 12 e le 16 ore al giorno, spesso in brevi sonnellini. Sono animali crepuscolari, più attivi all\'alba e al tramonto. Cercano istintivamente i posti caldi, perché la loro temperatura corporea è più alta della nostra.',
      'Le fusa restano in parte un mistero. Si producono con vibrazioni rapide dei muscoli della laringe, sia inspirando sia espirando, a frequenze tra circa 25 e 150 hertz. I gatti fanno le fusa quando sono contenti, ma anche quando sono stressati o feriti: forse è un modo per calmarsi, e alcuni studi suggeriscono che quelle vibrazioni favoriscano la guarigione.',
      'Quando un gatto ti guarda e chiude lentamente gli occhi, gli etologi parlano di "ammiccamento lento": è un segnale di fiducia. Prova a rispondere allo stesso modo.',
    ],
    refs: ['Carlos A. Driscoll et al., "The Near Eastern Origin of Cat Domestication", Science (2007)', 'Jean-Denis Vigne et al., "Early Taming of the Cat in Cyprus", Science (2004)'],
  },

  // ---------------- FILOSOFIA ----------------
  {
    id: 'stoici', cat: 'filosofia', title: 'Gli Stoici', sub: 'Distinguere ciò che dipende da noi da ciò che non dipende da noi',
    tags: ['stoicismo', 'seneca', 'epitteto', 'marco aurelio', 'zenone'],
    body: [
      'Lo stoicismo nacque ad Atene intorno al 300 avanti Cristo. Il suo fondatore, Zenone di Cizio, insegnava sotto un porticato dipinto, la Stoà Pecile: da qui il nome della scuola. Per oltre cinque secoli lo stoicismo fu una delle filosofie più seguite del mondo greco e romano.',
      'Per gli Stoici l\'universo è ordinato da una ragione, il logos, e l\'essere umano vive bene quando vive secondo ragione. La felicità non dipende dalle cose esterne, come la ricchezza, la salute o la fama, ma dalla virtù: saggezza, giustizia, coraggio e temperanza.',
      'L\'idea forse più famosa la esprime Epitteto, che era nato schiavo: alcune cose dipendono da noi, altre no. Dipendono da noi i nostri giudizi, le intenzioni, le azioni; non dipendono da noi il corpo, i beni, la reputazione, il comportamento degli altri. Gran parte delle nostre sofferenze nasce dal confondere le due categorie.',
      'A Roma lo stoicismo ebbe grandi interpreti. Seneca scrisse lettere all\'amico Lucilio sulla brevità della vita e sull\'uso del tempo. L\'imperatore Marco Aurelio, nel II secolo, annotò per sé stesso, spesso durante le campagne militari, i pensieri raccolti nell\'opera nota come "A sé stesso" o "Pensieri".',
      'Molte tecniche della psicologia contemporanea, come l\'abitudine a osservare e mettere in discussione i propri giudizi, hanno riconosciuto un debito verso gli Stoici. Il loro invito resta semplice: occuparsi di ciò che possiamo cambiare, e accogliere con serenità il resto.',
    ],
    refs: ['Epitteto, "Manuale"', 'Seneca, "Lettere a Lucilio"', 'Marco Aurelio, "Pensieri"'],
  },
  {
    id: 'epicuro', cat: 'filosofia', title: 'Epicuro e il giardino', sub: 'La felicità semplice: amici, pane, acqua e pensieri sereni',
    tags: ['epicureismo', 'atarassia', 'amicizia', 'piacere', 'lucrezio'],
    body: [
      'Epicuro (341-270 avanti Cristo) fondò ad Atene una scuola diversa da tutte le altre: un giardino, il Kepos, aperto anche alle donne e agli schiavi. Lì si viveva in modo semplice, si coltivava l\'orto e si discuteva di filosofia tra amici.',
      'Epicuro è spesso frainteso. "Epicureo" oggi fa pensare ai banchetti e al lusso, ma per lui il piacere più alto era l\'assenza di dolore nel corpo, l\'aponia, e di turbamento nell\'anima, l\'atarassia. Distingueva tra desideri naturali e necessari, come mangiare quando si ha fame o avere un riparo; desideri naturali ma non necessari, come i cibi raffinati; e desideri né naturali né necessari, come la gloria e la ricchezza senza limiti. Solo i primi vanno sempre soddisfatti.',
      'Per liberarsi dalla paura, Epicuro proponeva una sorta di medicina in quattro punti, che i suoi seguaci chiamavano tetrafarmaco: non bisogna temere gli dèi; non bisogna temere la morte, perché quando c\'è lei non ci siamo noi; il bene è facile da procurarsi; il male è facile da sopportare.',
      'Tra tutti i beni, Epicuro considerava l\'amicizia il più grande. A Roma, nel I secolo avanti Cristo, il poeta Lucrezio espose le sue idee nel poema "La natura delle cose", che racconta un universo fatto di atomi e di vuoto.',
      'Una tazza di tè con un amico, una sera tranquilla, nessun bisogno di niente di più: forse Epicuro si sarebbe trovato bene a bordo di questo treno.',
    ],
    refs: ['Epicuro, "Lettera a Meneceo"', 'Lucrezio, "De rerum natura"'],
  },
  {
    id: 'socrate', cat: 'filosofia', title: 'Socrate e l\'arte di fare domande', sub: 'Sapere di non sapere',
    tags: ['socrate', 'platone', 'maieutica', 'dialogo', 'atene'],
    body: [
      'Socrate visse ad Atene nel V secolo avanti Cristo, probabilmente tra il 470 e il 399. Non scrisse nulla: lo conosciamo soprattutto attraverso i dialoghi del suo allievo Platone e gli scritti di Senofonte. Passava le giornate nell\'agorà, la piazza della città, a conversare con chiunque.',
      'Il suo metodo consisteva nel fare domande. Chiedeva ai suoi interlocutori di definire concetti come la giustizia, il coraggio o la bellezza, e poi, domanda dopo domanda, mostrava le contraddizioni delle loro risposte. Questo modo di procedere, che porta a riconoscere la propria ignoranza, si chiama confutazione.',
      'Socrate paragonava sé stesso a una levatrice, come era stata sua madre: non insegnava verità già pronte, ma aiutava gli altri a "partorire" le idee che avevano dentro. Da qui il nome di maieutica. Il punto di partenza era una consapevolezza: sapere di non sapere. Secondo il racconto di Platone, l\'oracolo di Delfi aveva dichiarato che nessuno era più sapiente di Socrate, e lui ne concluse che la sua sapienza consisteva proprio nel riconoscere i propri limiti.',
      'Nel 399 avanti Cristo fu accusato di empietà e di corrompere i giovani, e condannato a morte. Rifiutò di fuggire e bevve la cicuta. Nell\'"Apologia" Platone gli fa pronunciare una delle frasi più celebri della filosofia: una vita senza ricerca non è degna di essere vissuta.',
    ],
    refs: ['Platone, "Apologia di Socrate"', 'Platone, "Teeteto" (sulla maieutica)'],
  },
  {
    id: 'zen', cat: 'filosofia', title: 'Lo zen e la consapevolezza', sub: 'Sedersi, respirare, guardare la neve che cade',
    tags: ['zen', 'buddhismo', 'zazen', 'dogen', 'wabi-sabi'],
    body: [
      'Lo zen è una scuola del buddhismo Mahāyāna nata in Cina, dove si chiamava Chan, tra il VI e il VII secolo, e giunta in Giappone a partire dal XII secolo. Il nome deriva, attraverso il cinese, dalla parola sanscrita dhyāna, che indica la meditazione.',
      'Al centro della pratica c\'è lo zazen, la meditazione seduta. Ci si siede in una postura stabile, con la schiena eretta, e si osserva il respiro, lasciando che i pensieri passino come nuvole senza trattenerli. Il maestro giapponese Dōgen (1200-1253), fondatore della scuola Sōtō, insegnava che sedersi in meditazione non è un mezzo per ottenere qualcosa, ma è già, in sé, la realizzazione.',
      'L\'altra grande scuola giapponese, Rinzai, diffusa da Eisai (1141-1215), usa anche i kōan: domande paradossali, che non si risolvono con il ragionamento, come il celebre "qual è il suono di una mano sola?".',
      'Lo zen ha influenzato profondamente la cultura giapponese: la cerimonia del tè, la calligrafia, i giardini di pietra e sabbia, la poesia haiku. A questa sensibilità si lega l\'estetica del wabi-sabi, che trova bellezza nelle cose semplici, imperfette e transitorie: una tazza un po\' sbeccata, un ramo spoglio, la neve che si scioglie.',
      'Non serve essere monaci per provare. Bastano pochi minuti, seduti comodi, a sentire il respiro e il rumore delle rotaie.',
    ],
    refs: ['Shunryu Suzuki, "Mente zen, mente di principiante"', 'Dōgen, "Shōbōgenzō"'],
  },
];
