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

## Il treno

Nove vagoni, tutti esplorabili e interattivi:

- **Vagone panoramico**: vetrate e lucernari, poltrone, coperte, cannocchiale per le costellazioni.
- **Camera da letto**: dormire fino al mattino o alla sera (il tempo scorre davvero), diario personale, guardaroba.
- **Bagno**: vasca da riempire, vapore, schiuma, candele, specchio che si appanna.
- **Atelier creativo**: pittura pixel su tela (i quadri si appendono nei vagoni), lavoro a maglia (sciarpe, plaid, cuscini), decorazioni di carta e cera.
- **Salotto**: stufa da attizzare, divano, coperta, radio d'epoca che cambia brano, libreria.
- **Cucina**: dodici ricette preparate passo per passo (bollitore, pentola, forno), da servire sui tavoli di ogni vagone.
- **Serra**: dodici piante che crescono col tempo reale, anche a gioco chiuso, e non appassiscono mai; il raccolto finisce nelle ricette.
- **Biblioteca del mondo**: 40 voci originali in 10 sale (astronomia, storia, geografia, natura, filosofia, scienza, arte, letteratura, tecnologia, culture del mondo), ricerca, segnalibri, mappamondo interattivo con schede dei paesi, volumi scritti o importati dal giocatore.
- **Locomotiva**: velocità, fischio, luci, livrea, percorso (foreste, montagne, laghi, villaggi), meteo e scorrere del tempo.

Ogni vagone si arreda: colori e motivi delle pareti, legno, tessuti, tappeti, tende, calore e intensità della luce, lucine, mobili e decorazioni da spostare trascinandoli.

## Audio

- Sei brani lofi strumentali originali (pianoforte a feltro, Rhodes, basso caldo, batteria morbida, fruscio di vinile, wow & flutter), generati e mixati da `tools/music/lofi.c` e normalizzati a −16 LUFS. Si rigenerano con `tools/music/build.sh` (servono `gcc` e `ffmpeg`).
- Ambiente sintetizzato in tempo reale con la Web Audio API: vento, neve sui vetri, pioggia ghiacciata, rotaie sincronizzate con i giunti, crepitio della stufa, scricchiolii del legno, passi, fusa, pagine, bollitore.
- Mixer con volumi indipendenti; la musica resta sempre sopra l'ambiente. L'audio parte al primo tocco, come richiesto da Safari e Chrome su mobile.

## Architettura

```
index.html, css/style.css
src/
  main.js            avvio
  game.js            ciclo, rendering, telecamera, input
  actions.js         interazioni con oggetti, gatto, arredamento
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
