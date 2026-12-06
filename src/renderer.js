import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  CHAMBER_BOUNDS,
  PALETTE,
  WAVELENGTHS,
  WAVELENGTH_ORDER,
} from './config.js';

/**
 * Procedural Canvas 2D renderer for Cryo Spectroscope – The Frozen Experiment.
 * Renders the futuristic cryogenic vault, ambient frost particles, crystalline structures,
 * absorption spectrum monitor, and all puzzle entities.
 */
export class CryoRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.time = 0;

    // Ambient frost particles
    this.frostParticles = Array.from({ length: 58 }, (_, i) => ({
      x: (i * 97) % CANVAS_WIDTH,
      y: (i * 53) % CANVAS_HEIGHT,
      r: 0.9 + (i % 4) * 0.65,
      vx: -8 + (i % 7) * 2.5,
      vy: 10 + (i % 5) * 4.2,
      alpha: 0.16 + (i % 5) * 0.08,
    }));

    // Procedural burst/spark particles for beams, lock activation, and fracture shatters
    this.fxParticles = [];

    // Decorative corner crystal clusters
    this.cornerCrystals = [
      { x: 42, y: 42, angle: 0.7, scale: 1.0 },
      { x: 958, y: 42, angle: 2.4, scale: 0.9 },
      { x: 42, y: 578, angle: -0.7, scale: 0.95 },
      { x: 958, y: 578, angle: -2.4, scale: 1.05 },
    ];
  }

  spawnBurst(x, y, color, count = 18, speed = 130) {
    for (let i = 0; i < count; i += 1) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = speed * (0.4 + Math.random() * 0.8);
      this.fxParticles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        r: 1.6 + Math.random() * 2.5,
        color,
      });
    }
  }

  update(dt) {
    this.time += dt;

    for (const p of this.frostParticles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y > CANVAS_HEIGHT + 8) {
        p.y = -8;
        p.x = Math.random() * CANVAS_WIDTH;
      }
      if (p.x < -8) p.x = CANVAS_WIDTH + 8;
      if (p.x > CANVAS_WIDTH + 8) p.x = -8;
    }

    for (let i = this.fxParticles.length - 1; i >= 0; i -= 1) {
      const fp = this.fxParticles[i];
      fp.x += fp.vx * dt;
      fp.y += fp.vy * dt;
      fp.vx *= 0.96;
      fp.vy *= 0.96;
      fp.life -= dt;
      if (fp.life <= 0) {
        this.fxParticles.splice(i, 1);
      }
    }
  }

  render(state) {
    const ctx = this.ctx;
    ctx.save();
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    this.drawVaultEnvironment(ctx, state);
    this.drawFrostParticles(ctx);
    this.drawAbsorptionMonitor(ctx, state);

    if (state.level) {
      if (state.drawBlockers) state.drawBlockers(ctx, this.time);
      if (state.drawBumpers) state.drawBumpers(ctx, this.time);
      if (state.drawFractures) state.drawFractures(ctx, this.time);
      if (state.drawLocks) state.drawLocks(ctx, this.time);
      if (state.drawBeamPreview) state.drawBeamPreview(ctx, this.time);
      if (state.drawBeam) state.drawBeam(ctx, this.time);
      if (state.drawSpectroscope) state.drawSpectroscope(ctx, this.time);
    }

    this.drawFxParticles(ctx);
    this.drawChamberGlassFrame(ctx);

    ctx.restore();
  }

  drawVaultEnvironment(ctx, state) {
    // Deep cryogenic vault gradient
    const bgGrad = ctx.createRadialGradient(
      CANVAS_WIDTH * 0.5,
      CANVAS_HEIGHT * 0.45,
      40,
      CANVAS_WIDTH * 0.5,
      CANVAS_HEIGHT * 0.5,
      CANVAS_WIDTH * 0.68
    );
    bgGrad.addColorStop(0, '#0c1d3d');
    bgGrad.addColorStop(0.55, '#071228');
    bgGrad.addColorStop(1, '#030814');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Subtle scientific grid inside chamber
    const { left, top, right, bottom } = CHAMBER_BOUNDS;
    ctx.strokeStyle = 'rgba(127, 231, 255, 0.055)';
    ctx.lineWidth = 1;
    for (let x = left; x <= right; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x, bottom);
      ctx.stroke();
    }
    for (let y = top; y <= bottom; y += 40) {
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(right, y);
      ctx.stroke();
    }

    // Purple laboratory equipment conduits & cryo manifolds in background
    ctx.save();
    ctx.strokeStyle = 'rgba(157, 78, 221, 0.16)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(left + 40, top);
    ctx.lineTo(left + 40, top + 46);
    ctx.lineTo(left + 120, top + 46);
    ctx.moveTo(right - 40, bottom);
    ctx.lineTo(right - 40, bottom - 46);
    ctx.lineTo(right - 140, bottom - 46);
    ctx.stroke();

    // Cryo reactor rings (ambient scientific depth)
    const ringAlpha = 0.08 + 0.03 * Math.sin(this.time * 1.4);
    ctx.strokeStyle = `rgba(0, 229, 255, ${ringAlpha})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(CANVAS_WIDTH * 0.5, CANVAS_HEIGHT * 0.5, 190, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(157, 78, 221, 0.12)';
    ctx.setLineDash([8, 12]);
    ctx.beginPath();
    ctx.arc(CANVAS_WIDTH * 0.5, CANVAS_HEIGHT * 0.5, 235, this.time * 0.08, this.time * 0.08 + Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Decorative corner ice crystals
    for (const c of this.cornerCrystals) {
      this.drawCrystalCluster(ctx, c.x, c.y, c.angle, c.scale);
    }

    // Optional level-specific vault watermark
    if (state.level) {
      ctx.save();
      ctx.fillStyle = 'rgba(127, 231, 255, 0.06)';
      ctx.font = '700 22px Orbitron, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`SECTOR 0${state.level.id} // ${state.level.codeName || 'CRYO VAULT'}`, left + 18, bottom - 16);

      if (Array.isArray(state.level.tutorialHints)) {
        ctx.fillStyle = 'rgba(127, 231, 255, 0.62)';
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        for (const hint of state.level.tutorialHints) {
          ctx.fillText(hint.text, hint.x, hint.y);
        }
      }
      ctx.restore();
    }
  }

  drawCrystalCluster(ctx, x, y, angle, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);

    const shards = [
      { dx: 0, dy: 0, w: 10, h: 34, rot: -0.25 },
      { dx: 8, dy: 2, w: 8, h: 24, rot: 0.2 },
      { dx: -9, dy: 4, w: 7, h: 20, rot: -0.55 },
    ];
    for (const s of shards) {
      ctx.save();
      ctx.translate(s.dx, s.dy);
      ctx.rotate(s.rot);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-s.w * 0.5, s.h * 0.72);
      ctx.lineTo(0, s.h);
      ctx.lineTo(s.w * 0.5, s.h * 0.72);
      ctx.closePath();
      ctx.fillStyle = 'rgba(127, 231, 255, 0.14)';
      ctx.strokeStyle = 'rgba(127, 231, 255, 0.42)';
      ctx.lineWidth = 1;
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  drawFrostParticles(ctx) {
    for (const p of this.frostParticles) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(210, 245, 255, ${p.alpha})`;
      ctx.fill();
    }
  }

  drawAbsorptionMonitor(ctx, state) {
    // Glowing absorption spectrum readout inside top-right lab header strip
    const boxW = 216;
    const boxH = 44;
    const bx = CHAMBER_BOUNDS.right - boxW - 12;
    const by = CHAMBER_BOUNDS.top + 10;

    ctx.save();
    ctx.fillStyle = 'rgba(5, 13, 30, 0.78)';
    ctx.strokeStyle = 'rgba(127, 231, 255, 0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(bx, by, boxW, boxH, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(142, 169, 201, 0.9)';
    ctx.font = '600 9px "JetBrains Mono", monospace';
    ctx.fillText('ABSORPTION SPECTRUM', bx + 10, by + 13);

    // Spectrum bar
    const barX = bx + 10;
    const barY = by + 20;
    const barW = boxW - 20;
    const barH = 14;
    const grad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
    grad.addColorStop(0, 'rgba(196, 77, 255, 0.22)');
    grad.addColorStop(0.32, 'rgba(0, 217, 255, 0.22)');
    grad.addColorStop(0.56, 'rgba(34, 245, 154, 0.22)');
    grad.addColorStop(0.86, 'rgba(255, 59, 92, 0.22)');
    grad.addColorStop(1, 'rgba(255, 59, 92, 0.08)');
    ctx.fillStyle = grad;
    ctx.fillRect(barX, barY, barW, barH);

    // Draw absorption bands and highlight active wavelength
    for (const id of WAVELENGTH_ORDER) {
      const w = WAVELENGTHS[id];
      const lx = barX + w.spectrumPos * barW;
      const isSelected = state.selectedWavelength === id;
      ctx.strokeStyle = isSelected ? '#ffffff' : w.color;
      ctx.lineWidth = isSelected ? 3 : 2;
      if (isSelected) {
        ctx.shadowColor = w.color;
        ctx.shadowBlur = 10;
      } else {
        ctx.shadowBlur = 0;
      }
      ctx.beginPath();
      ctx.moveTo(lx, barY - 2);
      ctx.lineTo(lx, barY + barH + 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawFxParticles(ctx) {
    for (const fp of this.fxParticles) {
      const alpha = Math.max(0, fp.life / fp.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = fp.color;
      ctx.shadowColor = fp.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(fp.x, fp.y, fp.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawChamberGlassFrame(ctx) {
    const { left, top, right, bottom } = CHAMBER_BOUNDS;
    const w = right - left;
    const h = bottom - top;

    ctx.save();
    // Outer cryo housing wall
    ctx.strokeStyle = 'rgba(110, 231, 255, 0.35)';
    ctx.lineWidth = 4;
    ctx.strokeRect(left, top, w, h);

    // Inner specular frozen glass edge
    ctx.strokeStyle = 'rgba(240, 250, 255, 0.45)';
    ctx.lineWidth = 1;
    ctx.strokeRect(left + 3, top + 3, w - 6, h - 6);

    // Corner containment clamps
    const clamp = 18;
    ctx.strokeStyle = PALETTE.purple;
    ctx.lineWidth = 3;
    const corners = [
      [left, top, 1, 1],
      [right, top, -1, 1],
      [left, bottom, 1, -1],
      [right, bottom, -1, -1],
    ];
    for (const [cx, cy, sx, sy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + sy * clamp);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + sx * clamp, cy);
      ctx.stroke();
    }
    ctx.restore();
  }
}
