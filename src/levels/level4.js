/**
 * Level 4 – Eternal Spectrum Vault (Very Hard)
 * Multi-stage central energy chamber: energize Stage 1 outer locks (Fire & Water)
 * to drop the Containment Shield, then calibrate multi-bounce paths to Earth & Air.
 */
export const level4 = {
  id: 4,
  name: 'Eternal Spectrum Vault',
  shortName: 'ETERNAL VAULT',
  codeName: 'ETERNAL SPECTRUM VAULT',
  difficulty: 'Very Hard',
  isTutorial: false,
  maxAttempts: 9,
  instructions:
    'STAGE 1: Energize Fire (180°) & Water (0°) outer locks to disable the Magenta Containment Shield. STAGE 2: Bounce beams into the inner Earth & Air core while dodging moving Frost Fractures!',
  description:
    'The central energy chamber of the frozen facility. Features a two-stage containment shield, multi-bounce corridors, and patrolling frost fractures.',
  spectroscope: {
    x: 500,
    y: 105,
    angleDeg: 180,
  },
  initialWavelength: 'red',
  bumpers: [
    // Stage 1 Left Fire corridor (180° -> down -> right)
    { id: 'l4-b1', x: 95, y: 105, length: 120, angleDeg: -45 },
    { id: 'l4-b2', x: 95, y: 480, length: 120, angleDeg: 45 },
    // Stage 1 Right Water corridor (0° -> down -> left -> up)
    { id: 'l4-b3', x: 905, y: 105, length: 120, angleDeg: 45 },
    { id: 'l4-b4', x: 905, y: 535, length: 120, angleDeg: -45 },
    { id: 'l4-b5', x: 775, y: 535, length: 115, angleDeg: 45 },
    // Stage 2 Inner Earth & Air reflectors
    { id: 'l4-b6', x: 215, y: 360, length: 150, angleDeg: 90 },
    { id: 'l4-b7', x: 380, y: 525, length: 150, angleDeg: 0 },
    { id: 'l4-b8', x: 785, y: 360, length: 150, angleDeg: 90 },
    { id: 'l4-b9', x: 620, y: 525, length: 150, angleDeg: 0 },
  ],
  blockers: [
    // Permanent core shields blocking all direct shortcuts from top spectroscope
    { id: 'l4-blk-center', x: 425, y: 205, w: 150, h: 40, label: 'REACTOR CAP' },
    { id: 'l4-blk-left', x: 380, y: 225, w: 42, h: 72, label: 'CORE SHIELD' },
    { id: 'l4-blk-right', x: 578, y: 225, w: 42, h: 72, label: 'CORE SHIELD' },
    // Multi-stage containment cage sealing Stage 2 inner chamber until Stage 1 clears
    {
      id: 'l4-stage-shield-top',
      x: 335,
      y: 398,
      w: 330,
      h: 20,
      label: 'STAGE 1 SHIELD',
      isStageShield: true,
      unlockOnStage: 1,
    },
    {
      id: 'l4-stage-shield-left',
      x: 335,
      y: 398,
      w: 20,
      h: 148,
      isStageShield: true,
      unlockOnStage: 1,
    },
    {
      id: 'l4-stage-shield-right',
      x: 645,
      y: 398,
      w: 20,
      h: 148,
      isStageShield: true,
      unlockOnStage: 1,
    },
  ],
  locks: [
    { id: 'l4-fire', element: 'fire', x: 235, y: 480, radius: 25, stage: 1 },
    { id: 'l4-water', element: 'water', x: 775, y: 435, radius: 25, stage: 1 },
    { id: 'l4-earth', element: 'earth', x: 460, y: 468, radius: 25, stage: 2 },
    { id: 'l4-air', element: 'air', x: 540, y: 468, radius: 25, stage: 2 },
  ],
  fractures: [
    // Moving fracture across Stage 1 Fire vertical shaft
    { id: 'l4-f1', x: 78, y: 275, w: 34, h: 48, rangeX: 55, rangeY: 0, speed: 1.9, phase: 0 },
    // Moving fracture across Stage 1 Water vertical shaft
    { id: 'l4-f2', x: 888, y: 275, w: 34, h: 48, rangeX: 55, rangeY: 0, speed: 2.0, phase: Math.PI },
    // Moving fracture patrolling Stage 2 core floor
    { id: 'l4-f3', x: 484, y: 445, w: 32, h: 68, rangeX: 110, rangeY: 0, speed: 1.65, phase: 0.7 },
  ],
  solution: [
    { angleDeg: 180, wavelength: 'red', targetElement: 'fire', minBounces: 2, safeTimeSec: 0.85 },
    { angleDeg: 0, wavelength: 'blue', targetElement: 'water', minBounces: 3, safeTimeSec: 0.8 },
    { angleDeg: 138, wavelength: 'green', targetElement: 'earth', minBounces: 2, safeTimeSec: 1.5 },
    { angleDeg: 42, wavelength: 'violet', targetElement: 'air', minBounces: 2, safeTimeSec: 3.4 },
  ],
};
