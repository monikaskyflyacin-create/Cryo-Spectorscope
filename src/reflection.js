import { CHAMBER_BOUNDS, PHYSICS } from './config.js';
import {
  rayBoundsIntersect,
  rayCircleIntersect,
  rayRectIntersect,
  raySegmentIntersect,
} from './collision.js';

/**
 * Reflects a unit direction vector (dx, dy) across unit normal (nx, ny): R = D - 2(D·N)N
 */
export function reflectVector(dx, dy, nx, ny) {
  const dot = dx * nx + dy * ny;
  const rx = dx - 2 * dot * nx;
  const ry = dy - 2 * dot * ny;
  const len = Math.hypot(rx, ry) || 1;
  return { x: rx / len, y: ry / len };
}

/**
 * Resolves a bumper definition into explicit segment endpoints { x1, y1, x2, y2 }.
 */
export function getBumperSegment(bumper) {
  if (typeof bumper.x1 === 'number' && typeof bumper.y1 === 'number') {
    return { x1: bumper.x1, y1: bumper.y1, x2: bumper.x2, y2: bumper.y2 };
  }
  const rad = ((bumper.angleDeg || 0) * Math.PI) / 180;
  const half = (bumper.length || 120) / 2;
  const cx = bumper.x;
  const cy = bumper.y;
  return {
    x1: cx - Math.cos(rad) * half,
    y1: cy - Math.sin(rad) * half,
    x2: cx + Math.cos(rad) * half,
    y2: cy + Math.sin(rad) * half,
  };
}

/**
 * Traces a light ray from origin in direction dir through angled bumper walls,
 * cryo blockers, frost fractures, elemental locks, and chamber walls.
 */
export function traceLightPath({
  origin,
  dir,
  bumpers = [],
  blockers = [],
  locks = [],
  fractures = [],
  bounds = CHAMBER_BOUNDS,
  maxBounces = PHYSICS.maxBounces,
}) {
  const len = Math.hypot(dir.x, dir.y) || 1;
  let ox = origin.x;
  let oy = origin.y;
  let dx = dir.x / len;
  let dy = dir.y / len;

  const segments = [];
  let bounces = 0;
  let lastBumperId = null;
  let outcome = { type: 'wall', point: { x: ox, y: oy }, target: null, bounces: 0 };

  for (let step = 0; step <= maxBounces; step += 1) {
    let bestHit = null;

    const consider = (hit, type, target) => {
      if (!hit) return;
      if (!bestHit || hit.t < bestHit.t) {
        bestHit = { ...hit, type, target };
      }
    };

    // 1. Chamber glass boundaries
    consider(rayBoundsIntersect(ox, oy, dx, dy, bounds), 'wall', null);

    // 2. Cryo blockers (including active multi-stage containment barriers)
    for (const blocker of blockers) {
      if (blocker.disabled) continue;
      consider(rayRectIntersect(ox, oy, dx, dy, blocker), 'blocker', blocker);
    }

    // 3. Frost fractures (static or moving)
    for (const fracture of fractures) {
      if (fracture.disabled) continue;
      const box = typeof fracture.getBounds === 'function' ? fracture.getBounds() : fracture;
      consider(rayRectIntersect(ox, oy, dx, dy, box), 'fracture', fracture);
    }

    // 4. Elemental locks
    for (const lock of locks) {
      if (lock.disabled) continue;
      consider(
        rayCircleIntersect(ox, oy, dx, dy, lock.x, lock.y, lock.radius || 26),
        'lock',
        lock
      );
    }

    // 5. Angled bumper walls
    for (const bumper of bumpers) {
      if (bumper.id && bumper.id === lastBumperId) continue;
      const seg = getBumperSegment(bumper);
      consider(raySegmentIntersect(ox, oy, dx, dy, seg.x1, seg.y1, seg.x2, seg.y2), 'bumper', bumper);
    }

    if (!bestHit) break;

    segments.push({
      x1: ox,
      y1: oy,
      x2: bestHit.x,
      y2: bestHit.y,
      hitType: bestHit.type,
      hitObject: bestHit.target,
      hitPoint: { x: bestHit.x, y: bestHit.y },
    });

    if (bestHit.type === 'bumper') {
      if (bounces >= maxBounces) {
        outcome = {
          type: 'max_bounces',
          point: { x: bestHit.x, y: bestHit.y },
          target: bestHit.target,
          bounces,
        };
        break;
      }

      const reflected = reflectVector(dx, dy, bestHit.nx, bestHit.ny);
      bounces += 1;
      lastBumperId = bestHit.target.id || null;
      ox = bestHit.x + reflected.x * PHYSICS.rayEpsilon * 2;
      oy = bestHit.y + reflected.y * PHYSICS.rayEpsilon * 2;
      dx = reflected.x;
      dy = reflected.y;
      continue;
    }

    outcome = {
      type: bestHit.type,
      point: { x: bestHit.x, y: bestHit.y },
      target: bestHit.target,
      bounces,
    };
    break;
  }

  return { segments, bounces, outcome };
}

/**
 * Renders angled bumper walls and solid cryo blockers onto the canvas.
 */
export function drawBlockers(ctx, blockers = [], time = 0) {
  for (const b of blockers) {
    if (b.disabled) continue;
    ctx.save();
    const isShield = Boolean(b.isStageShield);
    const pulse = 0.65 + 0.35 * Math.sin(time * 4.5);

    ctx.fillStyle = isShield ? 'rgba(157, 78, 221, 0.22)' : 'rgba(13, 25, 52, 0.94)';
    ctx.strokeStyle = isShield
      ? `rgba(255, 46, 245, ${0.55 + 0.35 * pulse})`
      : 'rgba(157, 78, 221, 0.6)';
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 6);
    ctx.fill();
    ctx.stroke();

    // Diagonal hazard/insulation hatch inside blocker
    ctx.strokeStyle = isShield ? 'rgba(255, 46, 245, 0.25)' : 'rgba(127, 231, 255, 0.1)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(b.x + 6, b.y + 6);
    ctx.lineTo(b.x + b.w - 6, b.y + b.h - 6);
    ctx.moveTo(b.x + b.w - 6, b.y + 6);
    ctx.lineTo(b.x + 6, b.y + b.h - 6);
    ctx.stroke();

    if (b.label) {
      ctx.fillStyle = isShield ? '#ff8cff' : 'rgba(142, 169, 201, 0.72)';
      ctx.font = '600 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2);
    }
    ctx.restore();
  }
}

export function drawBumpers(ctx, bumpers = [], time = 0) {
  for (const bumper of bumpers) {
    const { x1, y1, x2, y2 } = getBumperSegment(bumper);
    const shimmer = 0.75 + 0.25 * Math.sin(time * 3 + x1 * 0.02);

    ctx.save();
    // Outer ice-blue crystal glow
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = `rgba(0, 229, 255, ${0.35 * shimmer})`;
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.shadowColor = '#00e5ff';
    ctx.shadowBlur = 14;
    ctx.stroke();

    // Reflective mirror core
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = '#d9f8ff';
    ctx.lineWidth = 4;
    ctx.shadowBlur = 6;
    ctx.stroke();

    // Purple cryogenic anchor nodes at bumper endpoints
    for (const [px, py] of [
      [x1, y1],
      [x2, y2],
    ]) {
      ctx.beginPath();
      ctx.arc(px, py, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#151e3d';
      ctx.strokeStyle = '#9d4edd';
      ctx.lineWidth = 2;
      ctx.shadowBlur = 0;
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }
}
