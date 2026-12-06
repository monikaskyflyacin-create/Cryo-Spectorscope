import { PHYSICS, WAVELENGTHS } from './config.js';

/**
 * Cryo Spectroscope Array: rotatable dispersion emitter with Frost-Valve aperture.
 */
export class Spectroscope {
  constructor({ x, y, angleDeg = 0, radius = 30 } = {}) {
    this.x = x;
    this.y = y;
    this.angleDeg = this.normalizeAngle(angleDeg);
    this.radius = radius;
    this.recoil = 0;
    this.pulsePhase = 0;
  }

  normalizeAngle(deg) {
    let a = deg % 360;
    if (a < 0) a += 360;
    return Math.round(a * 100) / 100;
  }

  setAngle(deg) {
    this.angleDeg = this.normalizeAngle(deg);
  }

  rotateBy(deltaDeg) {
    this.setAngle(this.angleDeg + deltaDeg);
  }

  aimAt(targetX, targetY) {
    const rad = Math.atan2(targetY - this.y, targetX - this.x);
    this.setAngle((rad * 180) / Math.PI);
  }

  getAngleRad() {
    return (this.angleDeg * Math.PI) / 180;
  }

  getDirection() {
    const rad = this.getAngleRad();
    return { x: Math.cos(rad), y: Math.sin(rad) };
  }

  getNozzlePosition() {
    const dir = this.getDirection();
    const offset = this.radius + 10 - this.recoil * 4;
    return {
      x: this.x + dir.x * offset,
      y: this.y + dir.y * offset,
    };
  }

  triggerFireRecoil() {
    this.recoil = 1;
  }

  update(dt) {
    this.pulsePhase += dt * 3.2;
    if (this.recoil > 0) {
      this.recoil = Math.max(0, this.recoil - dt * 4.5);
    }
  }

  draw(ctx, selectedWavelengthId, time) {
    const wave = WAVELENGTHS[selectedWavelengthId] || WAVELENGTHS.red;
    const rad = this.getAngleRad();
    const pulse = 0.7 + 0.3 * Math.sin(time * 4);

    ctx.save();
    ctx.translate(this.x, this.y);

    // Outer cryogenic mounting ring
    ctx.beginPath();
    ctx.arc(0, 0, this.radius + 8, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(9, 21, 43, 0.92)';
    ctx.strokeStyle = 'rgba(157, 78, 221, 0.7)';
    ctx.lineWidth = 2.5;
    ctx.fill();
    ctx.stroke();

    // Calibration ticks around perimeter
    ctx.strokeStyle = 'rgba(127, 231, 255, 0.32)';
    ctx.lineWidth = 1;
    for (let deg = 0; deg < 360; deg += 15) {
      const r = (deg * Math.PI) / 180;
      const inner = deg % 45 === 0 ? this.radius + 1 : this.radius + 4;
      const outer = this.radius + 7;
      ctx.beginPath();
      ctx.moveTo(Math.cos(r) * inner, Math.sin(r) * inner);
      ctx.lineTo(Math.cos(r) * outer, Math.sin(r) * outer);
      ctx.stroke();
    }

    // Rotating spectroscope turret
    ctx.save();
    ctx.rotate(rad);

    // Emitter barrel (Frost-Valve nozzle)
    const recoilShift = this.recoil * 4;
    ctx.fillStyle = '#122449';
    ctx.strokeStyle = wave.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(10 - recoilShift, -9, this.radius + 4, 18, 4);
    ctx.fill();
    ctx.stroke();

    // Nozzle glowing aperture
    ctx.fillStyle = wave.color;
    ctx.shadowColor = wave.color;
    ctx.shadowBlur = 14 * pulse;
    ctx.beginPath();
    ctx.roundRect(this.radius + 9 - recoilShift, -6, 6, 12, 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Octagonal purple scientific housing
    ctx.beginPath();
    for (let i = 0; i < 8; i += 1) {
      const a = (Math.PI * 2 * i) / 8 + Math.PI / 8;
      const px = Math.cos(a) * (this.radius - 4);
      const py = Math.sin(a) * (this.radius - 4);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = '#151e3d';
    ctx.strokeStyle = '#7fe7ff';
    ctx.lineWidth = 2;
    ctx.fill();
    ctx.stroke();

    // Internal dispersion prism triangle
    ctx.beginPath();
    ctx.moveTo(-10, -11);
    ctx.lineTo(11, 0);
    ctx.lineTo(-10, 11);
    ctx.closePath();
    ctx.fillStyle = 'rgba(127, 231, 255, 0.22)';
    ctx.strokeStyle = '#f0faff';
    ctx.lineWidth = 1.5;
    ctx.fill();
    ctx.stroke();

    // Core spectral jewel
    ctx.beginPath();
    ctx.arc(-1, 0, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = wave.coreColor;
    ctx.shadowColor = wave.color;
    ctx.shadowBlur = 16;
    ctx.fill();

    ctx.restore();

    // Subtle angle readout tag beneath spectroscope
    ctx.fillStyle = 'rgba(240, 250, 255, 0.85)';
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${this.angleDeg.toFixed(1)}°`, 0, this.radius + 23);

    ctx.restore();
  }
}

export function getRotationStep(isFine) {
  return isFine ? PHYSICS.rotateFineStepDeg : PHYSICS.rotateStepDeg;
}
