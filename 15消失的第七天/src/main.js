/**
 * 應用程式進入點
 */

import { Game } from './core/Game.js';

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('game-canvas');
  if (!canvas) return;
  const game = new Game(canvas);
  window.__GAME__ = game;
  game.init();
});
