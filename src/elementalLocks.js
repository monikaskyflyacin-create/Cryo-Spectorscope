import { ELEMENTS, WAVELENGTHS } from './config.js';

/**
 * Elemental Lock receptor that activates only when struck by its matching spectral wavelength.
 */
export class ElementalLock {
  constructor({ id, element, x, y, radius = 26, stage = 1 }) {
    const spec = ELEMENTS[element];
    if (!spec) {
      throw new Error(`Unknown element type: ${element}`);
    }
    this.id = id || `${element}-${x}-${y}`;
    this.element = element;
    this.spec = spec;
    this.requiredWavelength = spec.requiredWavelength;
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.stage = stage;

    this.activated = false;
    this.disabled = false;
    this.activateAnim = 0;
    this.errorAnim = 0;
  }

  reset() {
    this.activated = false;
    this.activateAnim = 0;
    this.errorAnim = 0;
  }

  /**
   * Tests incoming wavelength against this lock's absorption signature.
   */
  tryAbsorb(wavelengthId) {
    if (this.activated) {
      return { status: 'already_active', lock: this };
    }
    if (wavelengthId === this.requiredWavelength) {
      this.activated = true;
      this.activateAnim = 1.0;
      return { status: 'activated', lock: this, element: this.spec };
    }
    this.errorAnim = 1.0;
    return {
      status: 'mismatch',
      lock: this,
      element: this.spec,
      required: WAVELENGTHS[this.requiredWavelength],
      received: WAVELENGTHS[wavelengthId],
    };
  }

  update(dt) {
    if (this.activateAnim > 0) {
      this.activateAnim = Math.max(0, this.activateAnim - dt * 1.4);
    }
    if (this.errorAnim > 0) {
      this.errorAnim = Math.max(0, this.errorAnim - dt * 2.2);
    }
  }

  draw(ctx, time) {
    const wave = WAVELENGTHS[this.requiredWavelength];
    const shakeX = this.errorAnim > 0 ? Math.sin(this.errorAnim * 36) * 5 : 0;
    const pulse = 0.78 + 0.22 * Math.sin(time * 3.5 + this.x * 0.01);

    ctx.save();
    ctx.translate(this.x + shakeX, this.y);

    // Expanding activation shockwave ring
    if (this.activateAnim > 0) {
      const progress = 1 - this.activateAnim;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius + progress * 34, 0, Math.PI * 2);
      ctx.strokeStyle = wave.color;
      ctx.globalAlpha = this.activateAnim * 0.85;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Mismatch error halo
    if (this.errorAnim > 0) {
      ctx.beginPath();
      ctx.arc(0, 0, this.radius + 10, 0, Math.PI * 2);
      ctx.strokeStyle = '#ff3b5c';
      ctx.globalAlpha = this.errorAnim * 0.8;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Outer orbital ring
    ctx.beginPath();
    ctx.arc(0, 0, this.radius + 5, 0, Math.PI * 2);
    if (!this.activated) {
      ctx.setLineDash([7, 5]);
      ctx.lineDashOffset = -time * 22;
    }
    ctx.strokeStyle = this.errorAnim > 0 ? '#ff3b5c' : wave.color;
    ctx.lineWidth = this.activated ? 3 : 2;
    ctx.shadowColor = wave.color;
    ctx.shadowBlur = this.activated ? 20 : 10 * pulse;
    ctx.stroke();
    ctx.setLineDash([]);

    // Core containment cell
    ctx.beginPath();
    ctx.arc(0, 0, this.radius - 2, 0, Math.PI * 2);
    ctx.fillStyle = this.activated ? wave.glowColor : 'rgba(8, 18, 38, 0.92)';
    ctx.strokeStyle = this.activated ? '#ffffff' : 'rgba(240, 250, 255, 0.45)';
    ctx.lineWidth = 1.8;
    ctx.fill();
    ctx.stroke();

    // Elemental glyph
    ctx.shadowBlur = 0;
    ctx.fillStyle = this.activated ? '#ffffff' : wave.color;
    ctx.font = '700 19px Orbitron, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.spec.symbol, 0, -2);

    // Sub-label beneath lock
    ctx.fillStyle = this.activated ? '#22f59a' : 'rgba(240, 250, 255, 0.82)';
    ctx.font = '600 9.5px "JetBrains Mono", monospace';
    ctx.fillText(
      this.activated ? `${this.element.toUpperCase()} · ON` : `${this.element.toUpperCase()} · ${wave.nm}nm`,
      0,
      this.radius + 17
    );

    ctx.restore();
  }
}

export class ElementalLockManager {
  constructor(lockConfigs = []) {
    this.locks = lockConfigs.map((cfg) => new ElementalLock(cfg));
  }

  reset() {
    this.locks.forEach((l) => l.reset());
  }

  update(dt) {
    this.locks.forEach((l) => l.update(dt));
  }

  draw(ctx, time) {
    this.locks.forEach((l) => l.draw(ctx, time));
  }

  getActivatedCount() {
    return this.locks.filter((l) => l.activated).length;
  }

  getTotalCount() {
    return this.locks.length;
  }

  areAllActivated() {
    return this.locks.length > 0 && this.locks.every((l) => l.activated);
  }

  areStageLocksActivated(stage) {
    const stageLocks = this.locks.filter((l) => l.stage === stage);
    return stageLocks.length > 0 && stageLocks.every((l) => l.activated);
  }
}
