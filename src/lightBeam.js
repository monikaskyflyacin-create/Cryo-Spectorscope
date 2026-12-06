import { PHYSICS, WAVELENGTHS } from './config.js';

/**
 * Vector-based light beam renderer and animated wavefront pulse controller.
 */
export class LightBeamSystem {
  constructor() {
    this.activeBeam = null;
  }

  isFiring() {
    return Boolean(this.activeBeam && this.activeBeam.phase !== 'done');
  }

  clear() {
    this.activeBeam = null;
  }

  /**
   * Launches an animated laser pulse along a pre-traced vector path.
   */
  fire({ wavelengthId, traceResult, onBounce, onImpact }) {
    const segments = traceResult.segments || [];
    let totalLength = 0;
    const cumulative = [];
    for (const seg of segments) {
      const dx = seg.x2 - seg.x1;
      const dy = seg.y2 - seg.y1;
      const len = Math.hypot(dx, dy);
      seg.length = len;
      totalLength += len;
      cumulative.push(totalLength);
    }

    this.activeBeam = {
      wavelengthId,
      segments,
      cumulative,
      totalLength,
      distanceTraveled: 0,
      bouncesTriggered: 0,
      impactTriggered: false,
      lingerTimer: PHYSICS.beamLingerDuration,
      phase: segments.length > 0 ? 'propagating' : 'done',
      outcome: traceResult.outcome,
      onBounce,
      onImpact,
    };
  }

  /**
   * Truncates an active propagating beam if a moving frost fracture intercepts the wavefront.
   */
  interruptAt(segmentIndex, hitPoint, hitObject) {
    if (!this.activeBeam || this.activeBeam.phase !== 'propagating') return;
    const beam = this.activeBeam;
    const kept = beam.segments.slice(0, segmentIndex + 1);
    const last = { ...kept[segmentIndex] };
    last.x2 = hitPoint.x;
    last.y2 = hitPoint.y;
    last.length = Math.hypot(last.x2 - last.x1, last.y2 - last.y1);
    last.hitType = 'fracture';
    last.hitObject = hitObject;
    kept[segmentIndex] = last;

    let total = 0;
    const cumulative = [];
    for (const s of kept) {
      total += s.length;
      cumulative.push(total);
    }

    beam.segments = kept;
    beam.cumulative = cumulative;
    beam.totalLength = total;
    beam.distanceTraveled = total;
    beam.outcome = { type: 'fracture', point: hitPoint, target: hitObject };
    beam.phase = 'lingering';

    if (!beam.impactTriggered) {
      beam.impactTriggered = true;
      beam.onImpact?.(beam.outcome);
    }
  }

  update(dt, dynamicCheckFn = null) {
    const beam = this.activeBeam;
    if (!beam) return;

    if (beam.phase === 'propagating') {
      const prevDist = beam.distanceTraveled;
      beam.distanceTraveled = Math.min(
        beam.totalLength,
        beam.distanceTraveled + PHYSICS.beamWavefrontSpeed * dt
      );

      // Check dynamic moving obstacles along the newly traversed wavefront slice
      if (dynamicCheckFn) {
        const hit = dynamicCheckFn(beam, prevDist, beam.distanceTraveled);
        if (hit) {
          this.interruptAt(hit.segmentIndex, hit.point, hit.fracture);
          return;
        }
      }

      // Trigger bounce effects as wavefront crosses each reflector vertex
      while (
        beam.bouncesTriggered < beam.segments.length - 1 &&
        beam.distanceTraveled >= beam.cumulative[beam.bouncesTriggered]
      ) {
        const seg = beam.segments[beam.bouncesTriggered];
        beam.onBounce?.(beam.bouncesTriggered, { x: seg.x2, y: seg.y2 });
        beam.bouncesTriggered += 1;
      }

      if (beam.distanceTraveled >= beam.totalLength) {
        beam.phase = 'lingering';
        if (!beam.impactTriggered) {
          beam.impactTriggered = true;
          beam.onImpact?.(beam.outcome);
        }
      }
    } else if (beam.phase === 'lingering') {
      beam.lingerTimer -= dt;
      if (beam.lingerTimer <= 0) {
        beam.phase = 'done';
        this.activeBeam = null;
      }
    }
  }

  /**
   * Draws a dashed directional preview guide (longer with reflections in tutorial mode).
   */
  drawPreview(ctx, previewSegments, wavelengthId, time, isTutorial = false) {
    if (!previewSegments || previewSegments.length === 0) return;
    const wave = WAVELENGTHS[wavelengthId] || WAVELENGTHS.red;
    const maxSegments = isTutorial ? Math.min(3, previewSegments.length) : 1;

    ctx.save();
    ctx.setLineDash([7, 8]);
    ctx.lineDashOffset = -time * 36;

    for (let i = 0; i < maxSegments; i += 1) {
      const seg = previewSegments[i];
      let x2 = seg.x2;
      let y2 = seg.y2;

      // In non-tutorial levels, show only a short alignment vector from the emitter
      if (!isTutorial && i === 0) {
        const dx = seg.x2 - seg.x1;
        const dy = seg.y2 - seg.y1;
        const len = Math.hypot(dx, dy);
        const cap = Math.min(len, 150);
        if (len > 0) {
          x2 = seg.x1 + (dx / len) * cap;
          y2 = seg.y1 + (dy / len) * cap;
        }
      }

      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = wave.color;
      ctx.globalAlpha = isTutorial ? Math.max(0.22, 0.52 - i * 0.14) : 0.42;
      ctx.lineWidth = 2;
      ctx.stroke();

      if (isTutorial && i < maxSegments - 1) {
        ctx.beginPath();
        ctx.arc(x2, y2, 4, 0, Math.PI * 2);
        ctx.fillStyle = wave.coreColor;
        ctx.fill();
      }
    }

    ctx.restore();
  }

  drawActiveBeam(ctx, time) {
    const beam = this.activeBeam;
    if (!beam || beam.segments.length === 0) return;

    const wave = WAVELENGTHS[beam.wavelengthId] || WAVELENGTHS.red;
    const fade =
      beam.phase === 'lingering'
        ? Math.max(0, beam.lingerTimer / PHYSICS.beamLingerDuration)
        : 1;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    let remaining = beam.distanceTraveled;
    const drawnPoints = [];

    for (let i = 0; i < beam.segments.length && remaining > 0; i += 1) {
      const seg = beam.segments[i];
      const frac = seg.length > 0 ? Math.min(1, remaining / seg.length) : 1;
      const ex = seg.x1 + (seg.x2 - seg.x1) * frac;
      const ey = seg.y1 + (seg.y2 - seg.y1) * frac;

      if (i === 0) drawnPoints.push({ x: seg.x1, y: seg.y1 });
      drawnPoints.push({ x: ex, y: ey, isVertex: frac === 1 && i < beam.segments.length - 1 });

      remaining -= seg.length;
    }

    if (drawnPoints.length >= 2) {
      const tracePath = () => {
        ctx.beginPath();
        ctx.moveTo(drawnPoints[0].x, drawnPoints[0].y);
        for (let i = 1; i < drawnPoints.length; i += 1) {
          ctx.lineTo(drawnPoints[i].x, drawnPoints[i].y);
        }
      };

      // Outer spectral aura
      tracePath();
      ctx.strokeStyle = wave.color;
      ctx.globalAlpha = 0.28 * fade;
      ctx.lineWidth = 14;
      ctx.shadowColor = wave.color;
      ctx.shadowBlur = 22;
      ctx.stroke();

      // Main beam body
      tracePath();
      ctx.globalAlpha = 0.85 * fade;
      ctx.lineWidth = 5.5;
      ctx.shadowBlur = 14;
      ctx.stroke();

      // Incandescent core
      tracePath();
      ctx.strokeStyle = wave.coreColor;
      ctx.globalAlpha = 0.98 * fade;
      ctx.lineWidth = 2.1;
      ctx.shadowBlur = 6;
      ctx.stroke();

      // Animated reflection nodes
      for (const pt of drawnPoints) {
        if (pt.isVertex) {
          const r = 5 + 1.5 * Math.sin(time * 18);
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
          ctx.fillStyle = wave.coreColor;
          ctx.globalAlpha = 0.9 * fade;
          ctx.fill();
        }
      }

      // Bright wavefront tip
      const tip = drawnPoints[drawnPoints.length - 1];
      ctx.beginPath();
      ctx.arc(tip.x, tip.y, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = fade;
      ctx.shadowColor = wave.color;
      ctx.shadowBlur = 18;
      ctx.fill();
    }

    ctx.restore();
  }
}
