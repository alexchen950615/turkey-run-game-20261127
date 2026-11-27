// Deterministic screenshot setups, driven through the game's own state
// machine: ?shot=title | play | caught | escaped. Each is a real render of
// the game's code in the browser, not a mock-up.

import { createGame } from './game.js';

const canvas = document.getElementById('game');
const game = createGame(canvas);
game.start();

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  // Let one frame run so the canvas exists, then jump to the setup.
  requestAnimationFrame(() => {
    game.applyShot(shot);
    document.title = `Turkey Run — shot ${shot}`;
    window.__shotReady = true;
  });
}

window.__game = game;
