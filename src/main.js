// Avvio di Snowhaven.

import { Game } from './game.js';
import { UI } from './ui/hud.js';
import { openAddDecor } from './ui/panels.js';
import { audio } from './core/audio.js';

async function boot() {
  // i caratteri prima del menu, per evitare salti tipografici
  try {
    await Promise.race([
      Promise.all([
        document.fonts.load('500 40px "Cormorant Garamond"'),
        document.fonts.load('italic 500 20px "Cormorant Garamond"'),
        document.fonts.load('600 16px Nunito'),
        document.fonts.load('400 16px Nunito'),
      ]),
      new Promise((r) => setTimeout(r, 1500)),
    ]);
  } catch (e) { /* si prosegue comunque */ }

  const game = new Game();
  const ui = new UI(game);
  game.ui = ui;
  ui.openCustomizeAdd = () => openAddDecor(game, game.player.car);
  window.snowhaven = game; // utile per il debug dalla console
  game.start();
  document.body.classList.remove('loading');
  const loader = document.getElementById('loader');
  loader.classList.add('gone');
  setTimeout(() => loader.remove(), 900);
  ui.showSplash();
  // sblocco audio robusto (iOS vuole touchend o click come gesto)
  const unlock = () => audio.unlock(game.save.settings.volumes, game.save.music.track, game.save.settings.musicOn);
  for (const ev of ['touchend', 'click', 'keydown']) window.addEventListener(ev, unlock, { capture: true, passive: true });

  if ('serviceWorker' in navigator && location.protocol === 'https:' && window.top === window) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

boot();
