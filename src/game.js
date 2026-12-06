import { GAME_STATES } from './config.js';
import { CryoRenderer } from './renderer.js';

/**
 * Core Game controller & requestAnimationFrame loop.
 * Coordinates screen navigation, level lifecycle, simulation state, and rendering.
 */
export class CryoGame {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.renderer = new CryoRenderer(this.canvas);
    this.state = GAME_STATES.MENU;
    this.currentLevelIndex = 0;
    this.level = null;
    this.selectedWavelength = 'red';
    this.lastTimestamp = 0;
    this.rafId = null;

    this.screens = {
      menu: document.getElementById('screen-menu'),
      levels: document.getElementById('screen-levels'),
      gameplay: document.getElementById('screen-gameplay'),
    };

    this.overlays = {
      pause: document.getElementById('overlay-pause'),
      complete: document.getElementById('overlay-complete'),
      gameover: document.getElementById('overlay-gameover'),
      victory: document.getElementById('overlay-victory'),
    };
  }

  init() {
    this.bindMenuNavigation();
    this.showScreen('menu');
    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame((ts) => this.loop(ts));
  }

  bindMenuNavigation() {
    const startBtn = document.getElementById('btn-play-start');
    const levelsBtn = document.getElementById('btn-open-levels');
    const backBtn = document.getElementById('btn-levels-back');

    if (startBtn) {
      startBtn.addEventListener('click', () => {
        this.startLevel(this.currentLevelIndex);
      });
    }
    if (levelsBtn) {
      levelsBtn.addEventListener('click', () => {
        this.showScreen('levels');
      });
    }
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        this.showScreen('menu');
      });
    }
  }

  showScreen(name) {
    Object.values(this.screens).forEach((el) => el && el.classList.remove('active'));
    if (this.screens[name]) {
      this.screens[name].classList.add('active');
    }
    if (name === 'menu') this.state = GAME_STATES.MENU;
    if (name === 'levels') this.state = GAME_STATES.LEVEL_SELECT;
    if (name === 'gameplay') this.state = GAME_STATES.PLAYING;
  }

  hideAllOverlays() {
    Object.values(this.overlays).forEach((el) => el && el.classList.add('hidden'));
  }

  startLevel(index = 0) {
    this.currentLevelIndex = index;
    this.hideAllOverlays();
    this.showScreen('gameplay');
  }

  update(dt) {
    this.renderer.update(dt);
  }

  render() {
    this.renderer.render({
      level: this.level,
      selectedWavelength: this.selectedWavelength,
    });
  }

  loop(timestamp) {
    const dt = Math.min(0.05, Math.max(0.001, (timestamp - this.lastTimestamp) / 1000));
    this.lastTimestamp = timestamp;

    this.update(dt);
    this.render();

    this.rafId = requestAnimationFrame((ts) => this.loop(ts));
  }
}
