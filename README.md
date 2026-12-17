# Snowhaven

> *An endless winter. A home forever.*

Snowhaven è un gioco 2D a scorrimento laterale, cozy e contemplativo. Si vive a bordo di un treno che attraversa un inverno infinito: fuori scorrono montagne, foreste, laghi ghiacciati, villaggi, tormente e aurore boreali; dentro c'è sempre caldo, la stufa scoppietta e il gatto dorme sul tappeto.

Nessun nemico, nessun pericolo, nessun game over, nessuna risorsa che si esaurisce, nessuna fretta.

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
| Usare un oggetto | tocca l'oggetto | clic, oppure `E` / `Spazio` vicino all'oggetto |
| Camminare | tocca il pavimento | clic, oppure `A` `D` / frecce |
| Cambiare vagone | scorri a destra o sinistra, frecce in basso | `Q` / `Tab`, tasti `1`–`9` |
| Modalità Zen | icona a foglia | `Z` |
| Mixer audio | icona altoparlante | `M` |
| Menu / chiudi | icona menu | `Esc` |

## L'idea

Sei il custode di Snowhaven, un treno-rifugio che attraversa la tormenta. Ogni pochi minuti il treno rallenta davanti a una piccola stazione sepolta dalla neve. A volte, sul binario, qualcuno aspetta.

Otto viaggiatori (una cartografa, un violoncellista, una fornaia, una studentessa di astronomia, un postino, una pittrice, un guardiano del faro, un uomo silenzioso) salgono, si siedono, vivono a bordo per conto loro e pensano ad alta voce. Se ti siedi con loro raccontano la loro storia in tre capitoli; offrire qualcosa di caldo li fa aprire. Ognuno ha un desiderio gentile (vedere l'aurora, riascoltare una canzone, assaggiare il tuo pane…). Quando scendono lasciano un dono nella vetrina: un brano per la radio, un libro per la biblioteca, una ricetta, dei semi. Più tardi, qualcuno torna a trovarti. Nessun timer: chi aspetta, aspetta per sempre.

## Il treno

Sei vagoni, vicini e ricchi di dettagli:

- **Carrozza degli ospiti**: le panche dei viaggiatori, la vetrina dei ricordi, la tua cuccetta con il diario.
- **Salotto**: stufa, divano, radio con timer di studio e di buonanotte, angolo per pittura, maglia e decorazioni.
- **Cucina**: ricette passo per passo, da servire o da offrire ai viaggiatori.
- **Serra**: piante che crescono col tempo reale e non appassiscono mai.
- **Biblioteca del mondo**: 40 voci originali, i libri donati dai viaggiatori, i tuoi volumi, il mappamondo.
- **Locomotiva**: comandi, fischio, vista panoramica e cannocchiale.

Ogni vagone si arreda: colori, tessuti, luci, mobili e decorazioni.

La **modalità Zen** nasconde l'interfaccia: il custode vive da solo tra i vagoni, legge, sferruzza, cucina, fa compagnia ai viaggiatori, mentre i fumetti raccontano cosa pensa.

## Audio

- Sei brani lofi strumentali originali (tre arrivano a bordo con i viaggiatori) (pianoforte a feltro, Rhodes, basso caldo, batteria morbida, fruscio di vinile, wow & flutter), generati e mixati da `tools/music/lofi.c` e normalizzati a −16 LUFS. Si rigenerano con `tools/music/build.sh` (servono `gcc` e `ffmpeg`).
- Ambiente sintetizzato in tempo reale con la Web Audio API: vento, neve sui vetri, pioggia ghiacciata, rotaie sincronizzate con i giunti, crepitio della stufa, scricchiolii del legno, passi, fusa, pagine, bollitore.
- Mixer con volumi indipendenti; la musica resta sempre sopra l'ambiente. L'audio parte al primo tocco, come richiesto da Safari e Chrome su mobile.

## Architettura

```
index.html, css/style.css
src/
  main.js            avvio
  game.js            ciclo, rendering, telecamera, input
  actions.js         interazioni con oggetti, gatto, arredamento
  journey.js         fermate, stazioni, viaggiatori, desideri e doni
  zen.js             vita autonoma del custode in modalità Zen
  core/              audio, mondo (orologio, meteo, tavolozze), salvataggio, utilità
  render/            cielo, paesaggio a parallasse, neve
  train/             vagoni, arredi in pixel art, illuminazione, vetri
  actors/            sprite generati, personaggio, gatto
  ui/                HUD, pannelli, biblioteca, atelier
  data/              ricette, piante, biblioteca, mappamondo
tools/music/         generatore della colonna sonora
```

Tutta la grafica è disegnata dal codice a bassa risoluzione e ingrandita a pixel interi: illuminazione dinamica con mappa di luce, bagliori, riflessi e condensa sui vetri, tende che oscillano, fuoco e candele animati, ciclo giorno/notte continuo. Il salvataggio è automatico in `localStorage` (ogni pochi secondi e alla chiusura della pagina), con esportazione e importazione dalle impostazioni.

## Crediti

Caratteri Cormorant Garamond e Nunito (SIL Open Font License, in `assets/fonts`). Confini del mappamondo: Natural Earth tramite `world-atlas`; nomi dei paesi: `i18n-iso-countries` (MIT).
