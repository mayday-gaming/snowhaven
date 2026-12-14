# Snowhaven ❄️

> Un inverno infinito. Una casa che ti aspetta sempre.

Un piccolo gioco 2D laterale, cozy e contemplativo. Tutta la vita si svolge su un treno al sicuro mentre fuori scorrono foreste innevate e montagne.

## Avvio

Non occorrono installazione, librerie, asset esterni o un server per giocare.

1. Clona il repository: `git clone https://github.com/mayday-gaming/snowhaven.git`
2. Apri `index.html` in un browser moderno.

In alternativa, dalla cartella del repository esegui `python3 -m http.server 8000` e apri `http://localhost:8000`. L'audio parte dopo un'interazione con il menu.

## Comandi

- **A / D** o **← / →**: cammina tra i vagoni.
- **E / Spazio**: interagisci con l'oggetto vicino.
- **Mouse / touch**: tocca un oggetto per raggiungerlo e interagire; i pulsanti dei vagoni permettono di scegliere una destinazione.
- **Esc**: chiudi un pannello, esci da Zen o torna al menu.
- **Meteo / Luce**: cambia il paesaggio e il momento della giornata; nelle impostazioni si può riattivare il ciclo automatico.
- **Audio**: mixer indipendente per musica originale procedurale, vento, neve, rotaie e stufa.
- **Zen**: nasconde personaggio e interfaccia di gioco.

## Prima versione giocabile

Nove ambienti: salotto, camera, cucina, serra, biblioteca, panorama, bagno, atelier e locomotiva. Sono presenti animazioni di neve, paesaggio con parallasse, ruote, luci, vapore, fuoco, gatto e movimento del personaggio. Le interazioni comprendono riposo, bevande, cucina, piante, lettura, diario e semplici attività creative.

La biblioteca contiene otto brevi introduzioni tematiche originali e collegamenti di approfondimento esterni. Il diario, le letture, le impostazioni e lo stato del gioco vengono conservati nel localStorage del browser, ove disponibile. Non c'è un account o un salvataggio cloud.

Nessun danno, nemico, carburante, fame obbligatoria, perdita di progressi per inattività o scadenza. La natura è solo uno spettacolo da contemplare.

## Tecnologia e stato

HTML, CSS, JavaScript, Canvas 2D e Web Audio API. Tutta la grafica è disegnata proceduralmente; l'audio è sintetizzato dal codice. Nessun asset di terzi.

Questa è una prima versione, non una release completa. Le attività sono ancora semplici, la biblioteca è iniziale e il mixer usa effetti sintetici. Il salvataggio è locale; i link bibliografici richiedono internet. Il codice JavaScript è stato verificato sintatticamente e con un test simulato di DOM/Canvas; restano da verificare la resa grafica, audio e prestazioni su browser e dispositivi reali.

## Pubblicazione facoltativa

Per pubblicare gratuitamente tramite GitHub Pages, apri Settings → Pages del repository e scegli Deploy from a branch, branch main, cartella / (root). Non è necessario per l'esecuzione locale.
