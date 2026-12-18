# Snowhaven

> *An endless winter. A home forever.*

Snowhaven è un gestionale cozy in pixel art: una piccola città costruita dentro un treno che attraversa un inverno infinito. Si guarda tutto in sezione, come in un formicaio o in Fallout Shelter: vagoni a più piani, stanze accese, residenti che lavorano, mangiano, leggono e dormono.

Niente fame, niente incendi, niente game over. Le risorse servono solo a costruire, migliorare, scambiare e fare feste. E la città lavora anche a gioco chiuso.

## Giocare

Il gioco gira nel browser, senza installazione né dipendenze.

```sh
git clone https://github.com/mayday-gaming/snowhaven.git
cd snowhaven
python3 -m http.server 8000
# apri http://localhost:8000
```

Serve un piccolo server locale perché il gioco usa i moduli ES. Per pubblicarlo basta GitHub Pages (Settings → Pages → branch `main`, cartella `/`). Su iPhone conviene "Aggiungi alla schermata Home" per giocare a tutto schermo; dopo la prima visita funziona anche offline.

### Comandi

| | Touch | Mouse e tastiera |
|---|---|---|
| Muoversi | trascina | trascina, rotellina, frecce / `A` `D` `W` |
| Zoom | pizzica, tasti in basso | `+` `-`, `Ctrl` + rotellina |
| Raccogliere | tocca il fumetto sopra la stanza, «Raccogli tutto» | clic, `C` |
| Stanza | toccala: si apre un pannello laterale e il treno resta visibile | clic |
| Costruire | «Costruisci», poi tocca uno spazio libero, «+ piano» o «+ vagone» | `B` |
| Residenti, stazione, Zen | icone in alto | `R`, `S`, `Z` |
| Menu / chiudi | icona menu | `Esc` |

## Come si gioca

Sei il custode. Si parte con due vagoni e tre residenti: Elsa in serra, Nils al carro della legna, Rosa al forno. In alto c'è sempre un **obiettivo** con un premio: toccandolo ti porta dove serve (la stanza giusta, la modalità costruzione, la stazione).

- **Stanze**: 17 tipi in quattro famiglie (casa, materie prime, laboratori, benessere). Cuccette e mensa; serra, legnaia, conigliera, apiario; forno, sartoria, candele, tipografia, osservatorio; biblioteca, sala musica, terme, giardino d'inverno, emporio, magazzino. Ogni vagone ha fino a 3 piani da 3 spazi; due stanze uguali vicine si uniscono (fino a 3 spazi) e ogni stanza sale fino al livello 3. Le stanze più ricche si sbloccano con la popolazione.
- **Catene di produzione**: farina → pane, lana → maglioni, cera → candele, legna → libri. Le stanze producono scorte da raccogliere a mano; quando sono piene si fermano ad aspettarti.
- **Residenti**: ognuno ha cinque talenti (cucina, artigianato, natura, studio, musica), un carattere, un mestiere preferito, amicizie con i colleghi e un umore spiegato voce per voce. Chi fa il lavoro che ama rende di più e migliora col tempo.
- **Stazioni**: ogni pochi minuti il treno si ferma. Ci regalano qualcosa, si fanno scambi, si aiuta il villaggio con una richiesta e spesso qualcuno chiede di salire (servono letti liberi).
- **Storie**: otto viaggiatori speciali raccontano la loro storia in tre capitoli, esprimono un desiderio (una stanza da costruire) e lasciano un dono: brani per la radio, libri, ricette che fanno rendere di più forni, serre e giardini.
- **A gioco chiuso** le stanze continuano a produrre (fino a 72 ore) e il treno attraversa qualche stazione; al ritorno un riepilogo dice cosa ti aspetta.
- **Modalità Zen**: l'interfaccia sparisce e la telecamera scorre lenta lungo la città che vive da sola.

## Audio

- Sei brani lofi strumentali originali (tre arrivano in dono dai viaggiatori) (pianoforte a feltro, Rhodes, basso caldo, batteria morbida, fruscio di vinile, wow & flutter), generati e mixati da `tools/music/lofi.c` e normalizzati a −16 LUFS. Si rigenerano con `tools/music/build.sh` (servono `gcc` e `ffmpeg`).
- Ambiente sintetizzato in tempo reale con la Web Audio API: vento, neve sui vetri, pioggia ghiacciata, rotaie sincronizzate con i giunti, crepitio delle stufe, passi, campanelle, raccolta.
- Mixer con volumi indipendenti; la musica resta sempre sopra l'ambiente. L'audio parte al primo tocco, come richiesto da Safari e Chrome su mobile.

## Architettura

```
index.html, css/style.css
src/
  main.js            avvio
  game.js            ciclo, telecamera con zoom e trascinamento, input, recupero offline, rendering
  sim/               dati (stanze, risorse, talenti, costi) e modello della città
  city/              vista in sezione, arredi delle stanze, routine dei residenti, stazioni e storie
  core/              audio, mondo (orologio, meteo, tavolozze), salvataggio, utilità
  render/            cielo, paesaggio a parallasse, neve
  train/             primitive di disegno e arredi in pixel art
  actors/            sprite generati di residenti e gatto
  ui/                HUD della città, pannelli, biblioteca
  data/              viaggiatori, biblioteca, mappamondo
tools/music/         generatore della colonna sonora
```

Tutta la grafica è disegnata dal codice a bassa risoluzione e ingrandita a pixel interi: illuminazione dinamica con mappa di luce, bagliori, riflessi e condensa sui vetri, tende che oscillano, fuoco e candele animati, ciclo giorno/notte continuo. Il salvataggio è automatico in `localStorage` (ogni pochi secondi e alla chiusura della pagina), con esportazione e importazione dalle impostazioni.

## Crediti

Caratteri Cormorant Garamond e Nunito (SIL Open Font License, in `assets/fonts`). Confini del mappamondo: Natural Earth tramite `world-atlas`; nomi dei paesi: `i18n-iso-countries` (MIT).
