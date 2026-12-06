import { segmentIntersectsRect } from './collision.js';

/**
 * Brittle frost fracture obstacle (static or oscillating) that shatters light beams on impact.
 */
export class FrostFracture {
  constructor({
    id,
    x,
    y,
    w = 34,
    h = 74,
    rangeX = 0,
    rangeY = 0,
    speed = 1.6,
    phase = 0,
  }) {
    this.id = id || `frac-${x}-${y}`;
    this.baseX = x;
    this.baseY = y;
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.rangeX = rangeX;
    this.rangeY = rangeY;
    this.speed = speed;
    this.phase = phase;
    this.elapsed = 0;
    this.disabled = false;
    this.hitFlash = 0;
  }

  isMoving() {
    return this.rangeX !== 0 || this.rangeY !== 0;
  }

  setTime(t) {
    this.elapsed = t;
    this.x = this.baseX + Math.sin(t * this.speed + this.phase) * this.rangeX;
    this.y = this.baseY + Math.sin(t * this.speed + this.phase) * this.rangeY;
  }

  update(dt) {
    this.setTime(this.elapsed + dt);
    if (this.hitFlash > 0) {
      this.hitFlash = Math.max(0, this.hitFlash - dt * 2.4);
    }
  }

  triggerHit() {
    this.hitFlash = 1.0;
  }

  getBounds() {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }

  draw(ctx, time) {
    if (this.disabled) return;
    const pulse = 0.6 + 0.4 * Math.sin(time * 6 + this.phase);

    ctx.save();

    // Patrol track guide for moving fractures
    if (this.isMoving()) {
      const cxMin = this.baseX - this.rangeX + this.w / 2;
      const cyMin = this.baseY - this.rangeY + this.h / 2;
      const cxMax = this.baseX + this.rangeX + this.w / 2;
      const cyMax = this.baseY + this.rangeY + this.h / 2;
      ctx.beginPath();
      ctx.moveTo(cxMin, cyMin);
      ctx.lineTo(cxMax, cyMax);
      ctx.strokeStyle = 'rgba(255, 77, 109, 0.25)';
      ctx.setLineDash([4, 6]);
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Warning aura
    ctx.shadowColor = this.hitFlash > 0 ? '#ffffff' : '#ff4d6d';
    ctx.shadowBlur = 10 + 8 * pulse + this.hitFlash * 16;

    // Crystalline frost fracture body
    ctx.fillStyle = this.hitFlash > 0 ? 'rgba(255, 77, 109, 0.45)' : 'rgba(130, 225, 255, 0.22)';
    ctx.strokeStyle = this.hitFlash > 0 ? '#ffffff' : `rgba(255, 77, 109, ${0.65 + 0.3 * pulse})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(this.x, this.y, this.w, this.h, 5);
    ctx.fill();
    ctx.stroke();

    // Jagged internal ice cracks
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(240, 250, 255, 0.85)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(this.x + this.w * 0.2, this.y + 6);
    ctx.lineTo(this.x + this.w * 0.65, this.y + this.h * 0.35);
    ctx.lineTo(this.x + this.w * 0.3, this.y + this.h * 0.65);
    ctx.lineTo(this.x + this.w * 0.78, this.y + this.h - 6);
    ctx.stroke();

    // Warning triangle tag
    ctx.fillStyle = `rgba(255, 77, 109, ${0.75 + 0.25 * pulse})`;
    ctx.font = '700 9px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('⚠', this.x + this.w / 2, this.y - 5);

    ctx.restore();
  }
}

export class FrostFractureManager {
  constructor(configs = []) {
    this.fractures = configs.map((cfg) => new FrostFracture(cfg));
  }

  reset() {
    this.fractures.forEach((f) => {
      f.hitFlash = 0;
      f.setTime(0);
    });
  }

  setTime(t) {
    this.fractures.forEach((f) => f.setTime(t));
  }

  update(dt) {
    this.fractures.forEach((f) => f.update(dt));
  }

  draw(ctx, time) {
    this.fractures.forEach((f) => f.draw(ctx, time));
  }

  /**
   * Checks if any moving fracture intersects the active beam's advancing wavefront slice.
   */
  checkWavefrontCollision(beam, prevDist, newDist) {
    if (!beam || this.fractures.length === 0) return null;

    let segStartDist = 0;
    for (let i = 0; i < beam.segments.length; i += 1) {
      const seg = beam.segments[i];
      const segEndDist = segStartDist + seg.length;

      if (segEndDist >= prevDist && segStartDist <= newDist && seg.length > 0) {
        const localStart = Math.max(0, prevDist - segStartDist) / seg.length;
        const localEnd = Math.min(seg.length, newDist - segStartDist) / seg.length;
        const ax = seg.x1 + (seg.x2 - seg.x1) * localStart;
        const ay = seg.y1 + (seg.y2 - seg.y1) * localStart;
        const bx = seg.x1 + (seg.x2 - seg.x1) * localEnd;
        const by = seg.y1 + (seg.y2 - seg.y1) * localEnd;

        for (const frac of this.fractures) {
          if (frac.disabled) continue;
          const hit = segmentIntersectsRect(ax, ay, bx, by, frac.getBounds());
          if (hit) {
            frac.triggerHit();
            return { segmentIndex: i, point: { x: hit.x, y: hit.y }, fracture: frac };
          }
        }
      }
      segStartDist = segEndDist;
    }
    return null;
  }
}
