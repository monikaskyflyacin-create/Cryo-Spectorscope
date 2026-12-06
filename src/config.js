/**
 * Global game configuration, color palette, wavelength physics, and scoring rules
 * for Cryo Spectroscope – The Frozen Experiment.
 */

export const CANVAS_WIDTH = 1000;
export const CANVAS_HEIGHT = 620;

export const CHAMBER_BOUNDS = {
  left: 36,
  top: 36,
  right: 964,
  bottom: 584,
};

export const STORAGE_KEY = 'cryo_spectroscope_save_v1';

export const PALETTE = {
  darkNavy: '#050b18',
  deepLab: '#09152b',
  panelBg: 'rgba(10, 22, 46, 0.88)',
  iceBlue: '#7fe7ff',
  cyan: '#00e5ff',
  purple: '#9d4edd',
  magenta: '#ff2ef5',
  white: '#f0faff',
  frostWall: 'rgba(140, 225, 255, 0.28)',
  frostBorder: '#6ee7ff',
  warning: '#ff4d6d',
  success: '#22f59a',
};

/**
 * Four spectral wavelengths dispersed by the Frost-Valve Spectroscope.
 * Each maps 1-to-1 to an Elemental Lock absorption signature.
 */
export const WAVELENGTHS = {
  red: {
    id: 'red',
    key: '1',
    name: 'Red',
    nm: 650,
    element: 'fire',
    color: '#ff3b5c',
    coreColor: '#ffd6de',
    glowColor: 'rgba(255, 59, 92, 0.7)',
    spectrumPos: 0.84,
    label: '650 nm · Thermal Band',
  },
  green: {
    id: 'green',
    key: '2',
    name: 'Green',
    nm: 532,
    element: 'earth',
    color: '#22f59a',
    coreColor: '#d9ffef',
    glowColor: 'rgba(34, 245, 154, 0.7)',
    spectrumPos: 0.56,
    label: '532 nm · Crystalline Band',
  },
  blue: {
    id: 'blue',
    key: '3',
    name: 'Blue',
    nm: 470,
    element: 'water',
    color: '#00d9ff',
    coreColor: '#dcfaff',
    glowColor: 'rgba(0, 217, 255, 0.75)',
    spectrumPos: 0.32,
    label: '470 nm · Glacial Band',
  },
  violet: {
    id: 'violet',
    key: '4',
    name: 'Violet',
    nm: 405,
    element: 'air',
    color: '#c44dff',
    coreColor: '#f5dcff',
    glowColor: 'rgba(196, 77, 255, 0.75)',
    spectrumPos: 0.14,
    label: '405 nm · Ionized Band',
  },
};

export const WAVELENGTH_ORDER = ['red', 'green', 'blue', 'violet'];

export const ELEMENTS = {
  fire: {
    id: 'fire',
    name: 'Fire Lock',
    symbol: 'Δ',
    requiredWavelength: 'red',
    color: '#ff4d6d',
    accent: '#ff9e5e',
    description: 'Absorbs 650 nm Red band',
  },
  earth: {
    id: 'earth',
    name: 'Earth Lock',
    symbol: '◈',
    requiredWavelength: 'green',
    color: '#22f59a',
    accent: '#80ffcb',
    description: 'Absorbs 532 nm Green band',
  },
  water: {
    id: 'water',
    name: 'Water Lock',
    symbol: '≈',
    requiredWavelength: 'blue',
    color: '#00d9ff',
    accent: '#8cf0ff',
    description: 'Absorbs 470 nm Blue band',
  },
  air: {
    id: 'air',
    name: 'Air Lock',
    symbol: '◎',
    requiredWavelength: 'violet',
    color: '#c44dff',
    accent: '#ff6bff',
    description: 'Absorbs 405 nm Violet band',
  },
};

export const PHYSICS = {
  maxBounces: 10,
  rayEpsilon: 0.05,
  beamWavefrontSpeed: 2100, // px per second
  beamLingerDuration: 0.75, // seconds after finishing propagation
  rotateStepDeg: 1.0,
  rotateFineStepDeg: 0.25,
  rotateSpeedDegPerSec: 68,
};

export const SCORING = {
  lockActivatedPoints: 300,
  levelClearBase: 500,
  unusedAttemptBonus: 120,
  timeBonusMax: 450,
  timeBonusDecayPerSec: 4,
  wrongLockPenalty: 40,
  fracturePenalty: 60,
};

export const GAME_STATES = {
  MENU: 'MENU',
  LEVEL_SELECT: 'LEVEL_SELECT',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  LEVEL_COMPLETE: 'LEVEL_COMPLETE',
  GAME_OVER: 'GAME_OVER',
  VICTORY: 'VICTORY',
};
