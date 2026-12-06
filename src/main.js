import { CryoGame } from './game.js';

window.addEventListener('DOMContentLoaded', () => {
  const game = new CryoGame();
  game.init();
  window.__cryoGame = game;
});
