import { ELEMENTS, WAVELENGTHS, WAVELENGTH_ORDER } from './config.js';

/**
 * Manages Frost-Valve spectral dispersion and wavelength selection.
 */
export class DispersionSystem {
  constructor(initialWavelength = 'red') {
    this.selectedId = WAVELENGTHS[initialWavelength] ? initialWavelength : 'red';
    this.transitionTimer = 0;
  }

  select(wavelengthId) {
    if (!WAVELENGTHS[wavelengthId]) return false;
    if (this.selectedId === wavelengthId) return false;
    this.selectedId = wavelengthId;
    this.transitionTimer = 0.35;
    return true;
  }

  getActiveWavelength() {
    return WAVELENGTHS[this.selectedId];
  }

  getRequiredWavelengthForElement(elementId) {
    const el = ELEMENTS[elementId];
    return el ? WAVELENGTHS[el.requiredWavelength] : null;
  }

  doesMatchElement(elementId, wavelengthId = this.selectedId) {
    const el = ELEMENTS[elementId];
    return Boolean(el && el.requiredWavelength === wavelengthId);
  }

  update(dt) {
    if (this.transitionTimer > 0) {
      this.transitionTimer = Math.max(0, this.transitionTimer - dt);
    }
  }

  syncUI() {
    document.querySelectorAll('.wave-btn').forEach((btn) => {
      const id = btn.getAttribute('data-wave');
      btn.classList.toggle('active', id === this.selectedId);
    });
  }

  /**
   * Renders the subtle refracted spectral dispersion filaments radiating from the spectroscope prism.
   */
  drawDispersionFan(ctx, spectroscope, time) {
    const baseAngle = spectroscope.getAngleRad();
    const nozzle = spectroscope.getNozzlePosition();
    const spreadRad = 0.24;
    const pulse = 0.75 + 0.25 * Math.sin(time * 5);

    ctx.save();
    WAVELENGTH_ORDER.forEach((id, idx) => {
      const w = WAVELENGTHS[id];
      const isSelected = id === this.selectedId;
      const offset = (idx - 1.5) * (spreadRad / 2.2);
      const rayAngle = isSelected ? baseAngle : baseAngle + offset;
      const len = isSelected ? 34 + this.transitionTimer * 26 : 22;

      ctx.beginPath();
      ctx.moveTo(nozzle.x, nozzle.y);
      ctx.lineTo(nozzle.x + Math.cos(rayAngle) * len, nozzle.y + Math.sin(rayAngle) * len);
      ctx.strokeStyle = w.color;
      ctx.globalAlpha = isSelected ? 0.9 * pulse : 0.24;
      ctx.lineWidth = isSelected ? 3 : 1.4;
      ctx.shadowColor = w.color;
      ctx.shadowBlur = isSelected ? 12 : 4;
      ctx.stroke();
    });
    ctx.restore();
  }
}
