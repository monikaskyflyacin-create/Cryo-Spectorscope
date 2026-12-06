import { STORAGE_KEY } from '../config.js';
import { level1 } from './levels/level1.js';
import { level2 } from './levels/level2.js';
import { level3 } from './levels/level3.js';
import { level4 } from './levels/level4.js';

const ALL_LEVELS = [level1, level2, level3, level4];

/**
 * Manages level catalog, unlocking, and localStorage persistence.
 */
export class LevelManager {
  constructor(levels = ALL_LEVELS) {
    this.levels = levels;
    this.progress = this.loadProgress();
  }

  getDefaultProgress() {
    return {
      unlockedUpTo: 0,
      completed: {},
      bestScores: {},
      bestTimes: {},
    };
  }

  loadProgress() {
    if (typeof localStorage === 'undefined') return this.getDefaultProgress();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return this.getDefaultProgress();
      const parsed = JSON.parse(raw);
      return {
        unlockedUpTo: Number(parsed.unlockedUpTo) || 0,
        completed: parsed.completed || {},
        bestScores: parsed.bestScores || {},
        bestTimes: parsed.bestTimes || {},
      };
    } catch {
      return this.getDefaultProgress();
    }
  }

  saveProgress() {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.progress));
    } catch {
      // Ignore storage quota errors
    }
  }

  resetProgress() {
    this.progress = this.getDefaultProgress();
    this.saveProgress();
  }

  getLevelCount() {
    return this.levels.length;
  }

  getLevel(index) {
    return this.levels[index] || null;
  }

  isUnlocked(index) {
    return index <= this.progress.unlockedUpTo;
  }

  isCompleted(levelId) {
    return Boolean(this.progress.completed[levelId]);
  }

  recordCompletion(index, score, elapsedSec) {
    const level = this.getLevel(index);
    if (!level) return;

    this.progress.completed[level.id] = true;
    const prevBest = this.progress.bestScores[level.id] || 0;
    if (score > prevBest) {
      this.progress.bestScores[level.id] = score;
    }

    const prevTime = this.progress.bestTimes[level.id];
    if (prevTime === undefined || elapsedSec < prevTime) {
      this.progress.bestTimes[level.id] = Math.round(elapsedSec);
    }

    if (index + 1 < this.levels.length && this.progress.unlockedUpTo < index + 1) {
      this.progress.unlockedUpTo = index + 1;
    }

    this.saveProgress();
  }

  getTotalBestScore() {
    return Object.values(this.progress.bestScores).reduce((sum, v) => sum + v, 0);
  }
}
