import { CANVAS_WIDTH, CANVAS_HEIGHT, GAME_STATES, PHYSICS, WAVELENGTH_ORDER } from './config.js';

/**
 * Unified keyboard and mouse input controller for Cryo Spectroscope.
 */
export class InputController {
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    this.callbacks = callbacks;
    this.keysDown = new Set();
    this.isDragging = false;

    this.onKeyDown = this.handleKeyDown.bind(this);
    this.onKeyUp = this.handleKeyUp.bind(this);
    this.onMouseDown = this.handleMouseDown.bind(this);
    this.onMouseMove = this.handleMouseMove.bind(this);
    this.onMouseUp = this.handleMouseUp.bind(this);
    this.onTouchStart = this.handleTouchStart.bind(this);
    this.onTouchMove = this.handleTouchMove.bind(this);
    this.onTouchEnd = this.handleTouchEnd.bind(this);
  }

  attach() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    this.canvas.addEventListener('mousedown', this.onMouseDown);
    window.addEventListener('mousemove', this.onMouseMove);
    window.addEventListener('mouseup', this.onMouseUp);
    this.canvas.addEventListener('touchstart', this.onTouchStart, { passive: false });
    window.addEventListener('touchmove', this.onTouchMove, { passive: false });
    window.addEventListener('touchend', this.onTouchEnd);
    this.bindUIButtons();
  }

  detach() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    this.canvas.removeEventListener('mousedown', this.onMouseDown);
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('mouseup', this.onMouseUp);
    this.canvas.removeEventListener('touchstart', this.onTouchStart);
    window.removeEventListener('touchmove', this.onTouchMove);
    window.removeEventListener('touchend', this.onTouchEnd);
  }

  bindUIButtons() {
    document.querySelectorAll('.wave-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const wave = btn.getAttribute('data-wave');
        if (wave) this.callbacks.onSelectWavelength?.(wave);
      });
    });

    document.getElementById('btn-fire-beam')?.addEventListener('click', () => {
      this.callbacks.onFireBeam?.();
    });

    document.getElementById('btn-rotate-left')?.addEventListener('click', () => {
      this.callbacks.onRotateStep?.(-PHYSICS.rotateStepDeg);
    });

    document.getElementById('btn-rotate-right')?.addEventListener('click', () => {
      this.callbacks.onRotateStep?.(PHYSICS.rotateStepDeg);
    });

    document.getElementById('btn-restart')?.addEventListener('click', () => {
      this.callbacks.onRestart?.();
    });

    document.getElementById('btn-pause')?.addEventListener('click', () => {
      this.callbacks.onTogglePause?.();
    });

    document.getElementById('btn-mute')?.addEventListener('click', () => {
      this.callbacks.onToggleMute?.();
    });
  }

  toCanvasCoords(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: 0, y: 0 };
    return {
      x: ((clientX - rect.left) / rect.width) * CANVAS_WIDTH,
      y: ((clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
    };
  }

  handleKeyDown(e) {
    const gameState = this.callbacks.getState?.();
    const key = e.key.toLowerCase();

    if (key === 'escape') {
      if (gameState === GAME_STATES.PLAYING || gameState === GAME_STATES.PAUSED) {
        e.preventDefault();
        this.callbacks.onTogglePause?.();
      }
      return;
    }

    if (key === 'r') {
      if (
        gameState === GAME_STATES.PLAYING ||
        gameState === GAME_STATES.PAUSED ||
        gameState === GAME_STATES.GAME_OVER
      ) {
        e.preventDefault();
        this.callbacks.onRestart?.();
      }
      return;
    }

    if (gameState !== GAME_STATES.PLAYING) return;

    if (e.code === 'Space') {
      e.preventDefault();
      if (!e.repeat) {
        this.callbacks.onFireBeam?.();
      }
      return;
    }

    if (key === '1' || key === '2' || key === '3' || key === '4') {
      e.preventDefault();
      const waveId = WAVELENGTH_ORDER[Number(key) - 1];
      if (waveId) this.callbacks.onSelectWavelength?.(waveId);
      return;
    }

    if (key === 'a' || key === 'arrowleft' || key === 'd' || key === 'arrowright') {
      e.preventDefault();
      this.keysDown.add(key);
    }
  }

  handleKeyUp(e) {
    this.keysDown.delete(e.key.toLowerCase());
  }

  handleMouseDown(e) {
    if (this.callbacks.getState?.() !== GAME_STATES.PLAYING) return;
    if (e.button !== 0) return;
    this.isDragging = true;
    const pos = this.toCanvasCoords(e.clientX, e.clientY);
    this.callbacks.onAimAt?.(pos.x, pos.y);
  }

  handleMouseMove(e) {
    if (!this.isDragging) return;
    if (this.callbacks.getState?.() !== GAME_STATES.PLAYING) return;
    const pos = this.toCanvasCoords(e.clientX, e.clientY);
    this.callbacks.onAimAt?.(pos.x, pos.y);
  }

  handleMouseUp() {
    this.isDragging = false;
  }

  handleTouchStart(e) {
    if (this.callbacks.getState?.() !== GAME_STATES.PLAYING) return;
    if (e.touches.length === 0) return;
    e.preventDefault();
    this.isDragging = true;
    const pos = this.toCanvasCoords(e.touches[0].clientX, e.touches[0].clientY);
    this.callbacks.onAimAt?.(pos.x, pos.y);
  }

  handleTouchMove(e) {
    if (!this.isDragging || e.touches.length === 0) return;
    if (this.callbacks.getState?.() !== GAME_STATES.PLAYING) return;
    e.preventDefault();
    const pos = this.toCanvasCoords(e.touches[0].clientX, e.touches[0].clientY);
    this.callbacks.onAimAt?.(pos.x, pos.y);
  }

  handleTouchEnd() {
    this.isDragging = false;
  }

  update(dt, isFine = false) {
    if (this.callbacks.getState?.() !== GAME_STATES.PLAYING) return;

    const left = this.keysDown.has('a') || this.keysDown.has('arrowleft');
    const right = this.keysDown.has('d') || this.keysDown.has('arrowright');
    if (left === right) return;

    const speed = isFine ? PHYSICS.rotateSpeedDegPerSec * 0.25 : PHYSICS.rotateSpeedDegPerSec;
    const delta = (right ? 1 : -1) * speed * dt;
    this.callbacks.onRotateStep?.(delta);
  }
}
