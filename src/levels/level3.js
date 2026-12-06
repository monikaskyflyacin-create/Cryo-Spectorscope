/**
 * Level 3 – Fracture Protocol (Hard)
 * Damaged cryogenic storage facility with moving frost fractures and limited attempts.
 */
export const level3 = {
  id: 3,
  name: 'Fracture Protocol',
  shortName: 'FRACTURE',
  codeName: 'FRACTURE PROTOCOL',
  difficulty: 'Hard',
  isTutorial: false,
  maxAttempts: 7,
  instructions:
    'Time your shots between oscillating Frost Fractures! Only 7 emitter charges available—avoid hitting brittle fractures or wrong locks.',
  description:
    'A damaged cryogenic storage facility with patrolling frost fractures and tight mistake limits.',
  spectroscope: {
    x: 500,
    y: 520,
    angleDeg: 270,
  },
  initialWavelength: 'red',
  bumpers: [
    // Left wing mirrors
    { id: 'l3-l1', x: 64, y: 265, length: 210, angleDeg: 90 },
    { id: 'l3-l2', x: 260, y: 225, length: 120, angleDeg: 0 },
    { id: 'l3-l3', x: 225, y: 85, length: 145, angleDeg: 0 },
    // Right wing mirrors
    { id: 'l3-r1', x: 936, y: 265, length: 210, angleDeg: 90 },
    { id: 'l3-r2', x: 740, y: 225, length: 120, angleDeg: 0 },
    { id: 'l3-r3', x: 775, y: 85, length: 175, angleDeg: 0 },
    { id: 'l3-r4', x: 685, y: 150, length: 115, angleDeg: 90 },
  ],
  blockers: [
    // Central damaged bulkhead blocking all direct shots from bottom spectroscope
    { id: 'l3-blk-main', x: 376, y: 388, w: 248, h: 38, label: 'DAMAGED BULKHEAD' },
    { id: 'l3-blk-left', x: 240, y: 455, w: 36, h: 110, label: 'SHIELD' },
    { id: 'l3-blk-right', x: 724, y: 455, w: 36, h: 110, label: 'SHIELD' },
    // Mid-right divider separating Air and Water chambers without blocking 324°
    { id: 'l3-blk-top', x: 642, y: 195, w: 32, h: 55, label: 'CRYO PILLAR' },
  ],
  locks: [
    { id: 'l3-fire', element: 'fire', x: 315, y: 150, radius: 25 },
    { id: 'l3-earth', element: 'earth', x: 390, y: 285, radius: 25 },
    { id: 'l3-air', element: 'air', x: 610, y: 285, radius: 25 },
    { id: 'l3-water', element: 'water', x: 785, y: 215, radius: 25 },
  ],
  fractures: [
    // Moving fracture patrolling left reflection corridor
    { id: 'l3-f1', x: 155, y: 235, w: 30, h: 72, rangeX: 0, rangeY: 85, speed: 1.7, phase: 0 },
    // Moving fracture patrolling right reflection corridor
    { id: 'l3-f2', x: 815, y: 235, w: 30, h: 72, rangeX: 0, rangeY: 85, speed: 1.85, phase: Math.PI },
    // Static brittle frost fracture guarding center gap
    { id: 'l3-f3', x: 484, y: 120, w: 32, h: 95, rangeX: 0, rangeY: 0, speed: 0, phase: 0 },
  ],
  solution: [
    { angleDeg: 216, wavelength: 'red', targetElement: 'fire', minBounces: 2, safeTimeSec: 0.9 },
    { angleDeg: 205, wavelength: 'green', targetElement: 'earth', minBounces: 2, safeTimeSec: 2.7 },
    { angleDeg: 335, wavelength: 'violet', targetElement: 'air', minBounces: 2, safeTimeSec: 0.85 },
    { angleDeg: 324, wavelength: 'blue', targetElement: 'water', minBounces: 3, safeTimeSec: 2.55 },
  ],
};
