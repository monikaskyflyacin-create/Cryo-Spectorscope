/**
 * Level 2 – Crystal Reflection Lab (Medium)
 * Four elemental locks across a multi-mirror crystal vault with zero direct shortcuts.
 */
export const level2 = {
  id: 2,
  name: 'Crystal Reflection Lab',
  shortName: 'CRYSTAL LAB',
  codeName: 'CRYSTAL REFLECTION LAB',
  difficulty: 'Medium',
  isTutorial: false,
  maxAttempts: 10,
  instructions:
    'Analyze the crystal reflector angles and energize all 4 elemental locks (Fire, Water, Earth, Air). Preview beam is shortened—calculate multi-bounce trajectories!',
  description:
    'A glowing crystal research laboratory demanding multi-bounce calculations across all four wavelengths.',
  spectroscope: {
    x: 155,
    y: 310,
    angleDeg: 0,
  },
  initialWavelength: 'red',
  bumpers: [
    // Upper Fire corridor (270° -> right -> down)
    { id: 'l2-b1', x: 155, y: 88, length: 120, angleDeg: -45 },
    { id: 'l2-b2', x: 830, y: 88, length: 130, angleDeg: 45 },
    // Lower Water corridor (90° -> right -> up)
    { id: 'l2-b3', x: 155, y: 532, length: 120, angleDeg: 45 },
    { id: 'l2-b4', x: 830, y: 532, length: 130, angleDeg: -45 },
    // Left-wall & ceiling/floor crystal mirrors for Earth & Air locks
    { id: 'l2-b5', x: 64, y: 245, length: 130, angleDeg: 90 },
    { id: 'l2-b6', x: 420, y: 120, length: 160, angleDeg: 0 },
    { id: 'l2-b7', x: 64, y: 375, length: 130, angleDeg: 90 },
    { id: 'l2-b8', x: 420, y: 500, length: 160, angleDeg: 0 },
  ],
  blockers: [
    // Central crystal core blocking all direct paths from spectroscope to all 4 locks
    { id: 'l2-blk-core', x: 270, y: 185, w: 46, h: 250, label: 'CRYSTAL CORE' },
    // Decorative outer shields reinforcing upper/lower corridor separation
    { id: 'l2-blk-mid', x: 540, y: 275, w: 40, h: 70, label: 'PRISM BLOCK' },
  ],
  locks: [
    { id: 'l2-fire', element: 'fire', x: 830, y: 215, radius: 26 },
    { id: 'l2-water', element: 'water', x: 830, y: 405, radius: 26 },
    { id: 'l2-earth', element: 'earth', x: 660, y: 228, radius: 26 },
    { id: 'l2-air', element: 'air', x: 660, y: 392, radius: 26 },
  ],
  fractures: [],
  solution: [
    { angleDeg: 270, wavelength: 'red', targetElement: 'fire', minBounces: 2 },
    { angleDeg: 90, wavelength: 'blue', targetElement: 'water', minBounces: 2 },
    { angleDeg: 204, wavelength: 'green', targetElement: 'earth', minBounces: 2 },
    { angleDeg: 156, wavelength: 'violet', targetElement: 'air', minBounces: 2 },
  ],
};
