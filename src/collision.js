import { PHYSICS } from './config.js';

const EPS = PHYSICS.rayEpsilon;

/**
 * Computes intersection between a ray (ox, oy) + t*(dx, dy) and a line segment (x1, y1)-(x2, y2).
 * Returns null or { t, u, x, y, nx, ny } with unit normal facing the incoming ray.
 */
export function raySegmentIntersect(ox, oy, dx, dy, x1, y1, x2, y2) {
  const sx = x2 - x1;
  const sy = y2 - y1;
  const denom = dx * sy - dy * sx;
  if (Math.abs(denom) < 1e-8) return null;

  const qpx = x1 - ox;
  const qpy = y1 - oy;
  const t = (qpx * sy - qpy * sx) / denom;
  const u = (qpx * dy - qpy * dx) / denom;

  if (t <= EPS || u < -0.0001 || u > 1.0001) return null;

  const len = Math.hypot(sx, sy);
  if (len < 1e-8) return null;

  let nx = -sy / len;
  let ny = sx / len;
  if (dx * nx + dy * ny > 0) {
    nx = -nx;
    ny = -ny;
  }

  return {
    t,
    u: Math.min(1, Math.max(0, u)),
    x: ox + dx * t,
    y: oy + dy * t,
    nx,
    ny,
  };
}

/**
 * Computes closest intersection between a ray and a circle (cx, cy, r).
 */
export function rayCircleIntersect(ox, oy, dx, dy, cx, cy, r) {
  const fx = ox - cx;
  const fy = oy - cy;
  const a = dx * dx + dy * dy;
  const b = 2 * (fx * dx + fy * dy);
  const c = fx * fx + fy * fy - r * r;

  const disc = b * b - 4 * a * c;
  if (disc < 0) return null;

  const sqrtDisc = Math.sqrt(disc);
  const t1 = (-b - sqrtDisc) / (2 * a);
  const t2 = (-b + sqrtDisc) / (2 * a);

  let t = null;
  if (t1 > EPS) t = t1;
  else if (t2 > EPS) t = t2;
  if (t === null) return null;

  const x = ox + dx * t;
  const y = oy + dy * t;
  const nx = (x - cx) / r;
  const ny = (y - cy) / r;

  return { t, x, y, nx, ny };
}

/**
 * Computes closest intersection between a ray and an axis-aligned rectangle { x, y, w, h }.
 */
export function rayRectIntersect(ox, oy, dx, dy, rect) {
  const edges = [
    [rect.x, rect.y, rect.x + rect.w, rect.y],
    [rect.x + rect.w, rect.y, rect.x + rect.w, rect.y + rect.h],
    [rect.x + rect.w, rect.y + rect.h, rect.x, rect.y + rect.h],
    [rect.x, rect.y + rect.h, rect.x, rect.y],
  ];

  let closest = null;
  for (const [x1, y1, x2, y2] of edges) {
    const hit = raySegmentIntersect(ox, oy, dx, dy, x1, y1, x2, y2);
    if (hit && (!closest || hit.t < closest.t)) {
      closest = hit;
    }
  }
  return closest;
}

/**
 * Checks whether a finite line segment (ax, ay)-(bx, by) intersects an axis-aligned rectangle.
 * Used for real-time collision against moving frost fractures.
 */
export function segmentIntersectsRect(ax, ay, bx, by, rect) {
  const dx = bx - ax;
  const dy = by - ay;
  const len = Math.hypot(dx, dy);
  if (len < 1e-6) return null;

  // Check if starting point is already inside the rect
  if (ax >= rect.x && ax <= rect.x + rect.w && ay >= rect.y && ay <= rect.y + rect.h) {
    return { t: 0, x: ax, y: ay };
  }

  const hit = rayRectIntersect(ax, ay, dx / len, dy / len, rect);
  if (hit && hit.t <= len) {
    return hit;
  }
  return null;
}

/**
 * Checks ray against outer chamber boundary rectangle.
 */
export function rayBoundsIntersect(ox, oy, dx, dy, bounds) {
  return rayRectIntersect(ox, oy, dx, dy, {
    x: bounds.left,
    y: bounds.top,
    w: bounds.right - bounds.left,
    h: bounds.bottom - bounds.top,
  });
}
