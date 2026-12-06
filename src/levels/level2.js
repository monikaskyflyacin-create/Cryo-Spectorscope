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
    // Upper Fire corridor
    { id: 'l2-b1', x: 155, y: 92, length: 120, angleDeg: -45 },
    { id: 'l2-b2', x: 830, y: 92, length: 130, angleDeg: 45 },
    // Lower Water corridor
    { id: 'l2-b3', x: 155, y: 528, length: 120, angleDeg: 45 },
    { id: 'l2-b4', x: 830, y: 528, length: 130, angleDeg: -45 },
    // Left-wall & central ceiling/floor crystal mirrors for Earth & Air locks
    { id: 'l2-b5', x: 64, y: 205, length: 135, angleDeg: 78 },
    { id: 'l2-b6', x: 525, y: 138, length: 145, angleDeg: 0 },
    { id: 'l2-b7', x: 64, y: 415, length: 135, angleDeg: -78 },
    { id: 'l2-b8', x: 525, y: 482, length: 145, angleDeg: 0 },
  ],
  blockers: [
    // Central crystal core blocking all direct horizontal/diagonal paths to right & inner locks
    { id: 'l2-blk-core', x: 270, y: 175, w: 46, h: 270, label: 'CRYSTAL CORE' },
    // Secondary shield blocking direct diagonal to Earth lock
    { id: 'l2-blk-top', x: 270, y: 128, w: 46, h: 42, label: 'SHIELD' },
    // Secondary shield blocking direct diagonal to Air lock
    { id: 'l2-blk-bot', x: 270, y: 450, w: 46, h: 42, label: 'SHIELD' },
  ],
  locks: [
    { id: 'l2-fire', element: 'fire', x: 830, y: 215, radius: 26 },
    { id: 'l2-water', element: 'water', x: 830, y: 405, radius: 26 },
    { id: 'l2-earth', element: 'earth', x: 660, y: 215, radius: 26 },
    { id: 'l2-air', element: 'air', x: 660, y: 405, radius: 26 },
  ],
  fractures: [],
  solution: [
    { angleDeg: 270, wavelength: 'red', targetElement: 'fire', minBounces: 2 },
    { angleDeg: 90, wavelength: 'blue', targetElement: 'water', minBounces: 2 },
    { angleDeg: 232, wavelength: 'green', targetElement: 'earth', minBounces: 2 },
    { angleDeg: 128, wavelength: 'violet', targetElement: 'air', minBounces: 2 },
  ],
};
