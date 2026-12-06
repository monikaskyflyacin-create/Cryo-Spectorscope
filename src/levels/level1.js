/**
 * Level 1 – Calibration Chamber (Easy)
 * Teaches spectroscope rotation, wavelength selection, and angled bumper reflections.
 */
export const level1 = {
  id: 1,
  name: 'Calibration Chamber',
  shortName: 'CALIBRATION',
  codeName: 'CALIBRATION CHAMBER',
  difficulty: 'Easy',
  isTutorial: true,
  maxAttempts: 8,
  instructions:
    'TUTORIAL: Rotate with A/D (or drag), select Wavelength [1-Red, 2-Green, 3-Blue], and press SPACE to bounce beams off crystal bumpers into all 3 elemental locks.',
  tutorialHints: [
    { x: 150, y: 108, text: '45° PRISM MIRROR' },
    { x: 400, y: 185, text: 'TOP REFLECTOR' },
    { x: 495, y: 565, text: 'FLOOR REFLECTOR' },
    { x: 870, y: 268, text: 'SIDE MIRROR' },
  ],
  description:
    'A controlled cryogenic training vault. Master spectroscope alignment, spectral dispersion, and indirect bumper reflections.',
  spectroscope: {
    x: 150,
    y: 455,
    angleDeg: 315,
  },
  initialWavelength: 'red',
  bumpers: [
    // B1: Top horizontal reflector (routes 315° beam into Fire Lock)
    { id: 'l1-b1', x: 400, y: 205, length: 170, angleDeg: 0 },
    // B2: Upper-left 45° diagonal reflector (routes 270° beam right into Water Lock)
    { id: 'l1-b2', x: 150, y: 145, length: 150, angleDeg: -45 },
    // B3: Lower floor reflector (routes downward beam past Blocker A to B4)
    { id: 'l1-b3', x: 495, y: 545, length: 170, angleDeg: 0 },
    // B4: Right-wall vertical reflector (bounces beam into Earth Lock)
    { id: 'l1-b4', x: 905, y: 370, length: 180, angleDeg: 90 },
  ],
  blockers: [
    // Blocks direct horizontal shots from spectroscope to Fire/Earth locks
    { id: 'l1-blk1', x: 350, y: 395, w: 46, h: 100, label: 'SHIELD' },
    // Blocks direct diagonal shots from spectroscope to Water Lock
    { id: 'l1-blk2', x: 565, y: 205, w: 48, h: 115, label: 'CRYO WALL' },
  ],
  locks: [
    { id: 'l1-fire', element: 'fire', x: 650, y: 455, radius: 26 },
    { id: 'l1-water', element: 'water', x: 820, y: 145, radius: 26 },
    { id: 'l1-earth', element: 'earth', x: 760, y: 394, radius: 26 },
  ],
  fractures: [],
  // Predefined verified solution steps
  solution: [
    { angleDeg: 315, wavelength: 'red', targetElement: 'fire', minBounces: 1 },
    { angleDeg: 270, wavelength: 'blue', targetElement: 'water', minBounces: 1 },
    { angleDeg: 15, wavelength: 'green', targetElement: 'earth', minBounces: 2 },
  ],
};
