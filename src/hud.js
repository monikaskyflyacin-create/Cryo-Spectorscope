import { ELEMENTS, WAVELENGTHS } from './config.js';

/**
 * Updates DOM HUD elements, lock indicators, feedback toasts, and modal metrics.
 * Caches lock signature to avoid rebuilding DOM nodes on every animation frame.
 */
export class HudController {
  constructor() {
    this.elLevelName = document.getElementById('hud-level-name');
    this.elWavelength = document.getElementById('hud-wavelength');
    this.elAngle = document.getElementById('hud-angle');
    this.elLocksCount = document.getElementById('hud-locks-count');
    this.elLockPills = document.getElementById('hud-lock-pills');
    this.elAttempts = document.getElementById('hud-attempts');
    this.elTimer = document.getElementById('hud-timer');
    this.elScore = document.getElementById('hud-score');
    this.elAccuracy = document.getElementById('hud-accuracy');
    this.elInstructions = document.getElementById('hud-instructions');
    this.elToast = document.getElementById('feedback-toast');

    this.toastTimeout = null;
    this.lastLockSignature = '';
    this.lastLevelId = null;
  }

  formatTime(seconds) {
    const s = Math.max(0, Math.floor(seconds));
    const mins = String(Math.floor(s / 60)).padStart(2, '0');
    const secs = String(s % 60).padStart(2, '0');
    return `${mins}:${secs}`;
  }

  showToast(message, variant = 'info', durationMs = 2200) {
    if (!this.elToast) return;
    this.elToast.textContent = message;
    this.elToast.className = 'feedback-toast visible';
    if (variant === 'error') this.elToast.classList.add('toast-error');
    if (variant === 'success') this.elToast.classList.add('toast-success');

    if (this.toastTimeout) clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => {
      this.elToast.classList.remove('visible');
    }, durationMs);
  }

  update({
    level,
    wavelengthId,
    angleDeg,
    locks,
    attemptsRemaining,
    elapsedSec,
    score,
    accuracy = 100,
    stageLabel = null,
  }) {
    if (this.elLevelName && level) {
      this.elLevelName.textContent = stageLabel
        ? `LVL ${level.id} · ${level.shortName} (${stageLabel})`
        : `LVL ${level.id} · ${level.shortName}`;
    }

    const wave = WAVELENGTHS[wavelengthId] || WAVELENGTHS.red;
    if (this.elWavelength) {
      this.elWavelength.textContent = `${wave.nm} nm ${wave.name.toUpperCase()}`;
      this.elWavelength.style.color = wave.color;
    }

    if (this.elAngle) {
      this.elAngle.textContent = `${angleDeg.toFixed(1)}°`;
    }

    if (this.elLocksCount && locks) {
      const active = locks.filter((l) => l.activated).length;
      this.elLocksCount.textContent = `${active} / ${locks.length}`;
    }

    if (this.elLockPills && locks) {
      const signature = locks.map((l) => `${l.id}:${l.activated ? 1 : 0}`).join('|');
      if (signature !== this.lastLockSignature) {
        this.lastLockSignature = signature;
        this.elLockPills.innerHTML = '';
        for (const lock of locks) {
          const spec = ELEMENTS[lock.element];
          const pill = document.createElement('span');
          pill.className = `lock-pill${lock.activated ? ' active' : ''}`;
          pill.style.borderColor = spec.color;
          pill.style.background = lock.activated ? spec.color : 'transparent';
          pill.style.color = lock.activated ? '#040914' : spec.color;
          pill.title = `${spec.name} (${spec.requiredWavelength})`;
          pill.textContent = spec.symbol;
          this.elLockPills.appendChild(pill);
        }
      }
    }

    if (this.elAttempts) {
      this.elAttempts.textContent = String(attemptsRemaining);
      this.elAttempts.style.color = attemptsRemaining <= 2 ? '#ff4d6d' : '#f0faff';
    }

    if (this.elTimer) {
      this.elTimer.textContent = this.formatTime(elapsedSec);
    }

    if (this.elScore) {
      this.elScore.textContent = String(score);
    }

    if (this.elAccuracy) {
      this.elAccuracy.textContent = `${accuracy}%`;
    }

    if (this.elInstructions && level && this.lastLevelId !== level.id) {
      this.lastLevelId = level.id;
      this.elInstructions.textContent = level.instructions;
    }
  }
}
