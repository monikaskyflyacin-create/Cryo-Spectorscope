import { GAME_STATES, SCORING, WAVELENGTHS } from './config.js';
import { cryoAudio } from './audio.js';
import { CryoRenderer } from './renderer.js';
import { Spectroscope } from './spectroscope.js';
import { InputController } from './input.js';
import { DispersionSystem } from './dispersion.js';
import { LightBeamSystem } from './lightBeam.js';
import { traceLightPath, drawBlockers, drawBumpers } from './reflection.js';
import { ElementalLockManager } from './elementalLocks.js';
import { FrostFractureManager } from './frostFractures.js';
import { HudController } from './hud.js';
import { LevelManager } from './levelManager.js';

/**
 * Core Game controller & requestAnimationFrame loop.
 */
export class CryoGame {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.renderer = new CryoRenderer(this.canvas);
    this.levelManager = new LevelManager();
    this.hud = new HudController();
    this.dispersion = new DispersionSystem('red');
    this.beamSystem = new LightBeamSystem();

    this.state = GAME_STATES.MENU;
    this.currentLevelIndex = 0;
    this.level = null;
    this.spectroscope = null;
    this.lockManager = null;
    this.blockers = [];
    this.bumpers = [];
    this.fractures = [];

    this.attemptsRemaining = 0;
    this.shotsFired = 0;
    this.accurateShots = 0;
    this.elapsedSec = 0;
    this.score = 0;
    this.victoryBurstTimer = 0;
    this.pendingOutcomeTimeout = null;
    this.shiftDown = false;

    this.screens = {
      menu: document.getElementById('screen-menu'),
      levels: document.getElementById('screen-levels'),
      gameplay: document.getElementById('screen-gameplay'),
    };

    this.overlays = {
      pause: document.getElementById('overlay-pause'),
      complete: document.getElementById('overlay-complete'),
      gameover: document.getElementById('overlay-gameover'),
      victory: document.getElementById('overlay-victory'),
    };

    this.input = new InputController(this.canvas, {
      getState: () => this.state,
      onSelectWavelength: (id) => this.selectWavelength(id),
      onRotateStep: (delta) => this.rotateSpectroscope(delta),
      onAimAt: (x, y) => this.aimSpectroscopeAt(x, y),
      onFireBeam: () => this.fireBeam(),
      onRestart: () => this.restartLevel(),
      onTogglePause: () => this.togglePause(),
      onToggleMute: () => this.toggleMute(),
    });

    this.lastTimestamp = 0;
    this.rafId = null;
  }

  init() {
    this.input.attach();
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Shift') this.shiftDown = true;
    });
    window.addEventListener('keyup', (e) => {
      if (e.key === 'Shift') this.shiftDown = false;
    });

    this.bindUIEvents();
    this.refreshMenuSummary();
    this.renderLevelSelect();
    this.showScreen('menu');

    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame((ts) => this.loop(ts));
  }

  bindUIEvents() {
    document.getElementById('btn-play-start')?.addEventListener('click', () => {
      this.startLevel(this.levelManager.getResumeIndex());
    });

    document.getElementById('btn-open-levels')?.addEventListener('click', () => {
      this.renderLevelSelect();
      this.showScreen('levels');
    });

    document.getElementById('btn-reset-save')?.addEventListener('click', () => {
      this.levelManager.resetProgress();
      this.refreshMenuSummary();
      this.renderLevelSelect();
    });

    document.getElementById('btn-levels-back')?.addEventListener('click', () => {
      this.refreshMenuSummary();
      this.showScreen('menu');
    });

    // Pause overlay buttons
    document.getElementById('btn-resume')?.addEventListener('click', () => this.togglePause());
    document.getElementById('btn-pause-restart')?.addEventListener('click', () => this.restartLevel());
    document.getElementById('btn-pause-levels')?.addEventListener('click', () => {
      this.hideAllOverlays();
      this.renderLevelSelect();
      this.showScreen('levels');
    });
    document.getElementById('btn-pause-menu')?.addEventListener('click', () => {
      this.hideAllOverlays();
      this.refreshMenuSummary();
      this.showScreen('menu');
    });

    // Complete overlay buttons
    document.getElementById('btn-next-level')?.addEventListener('click', () => {
      const next = this.currentLevelIndex + 1;
      if (next < this.levelManager.getLevelCount()) {
        this.startLevel(next);
      } else {
        this.showFinalVictory();
      }
    });
    document.getElementById('btn-complete-replay')?.addEventListener('click', () => this.restartLevel());
    document.getElementById('btn-complete-levels')?.addEventListener('click', () => {
      this.hideAllOverlays();
      this.renderLevelSelect();
      this.showScreen('levels');
    });

    // Game Over overlay buttons
    document.getElementById('btn-gameover-retry')?.addEventListener('click', () => this.restartLevel());
    document.getElementById('btn-gameover-levels')?.addEventListener('click', () => {
      this.hideAllOverlays();
      this.renderLevelSelect();
      this.showScreen('levels');
    });
    document.getElementById('btn-gameover-menu')?.addEventListener('click', () => {
      this.hideAllOverlays();
      this.refreshMenuSummary();
      this.showScreen('menu');
    });

    // Victory overlay buttons
    document.getElementById('btn-victory-replay')?.addEventListener('click', () => this.startLevel(0));
    document.getElementById('btn-victory-levels')?.addEventListener('click', () => {
      this.hideAllOverlays();
      this.renderLevelSelect();
      this.showScreen('levels');
    });
    document.getElementById('btn-victory-menu')?.addEventListener('click', () => {
      this.hideAllOverlays();
      this.refreshMenuSummary();
      this.showScreen('menu');
    });
  }

  refreshMenuSummary() {
    const playBtn = document.getElementById('btn-play-start');
    if (!playBtn) return;
    const completed = this.levelManager.getCompletedCount();
    const resumeIdx = this.levelManager.getResumeIndex();
    if (completed === 0 && resumeIdx === 0) {
      playBtn.textContent = 'INITIATE EXPERIMENT';
    } else if (completed >= this.levelManager.getLevelCount()) {
      playBtn.textContent = 'REPLAY FINAL VAULT (4/4)';
    } else {
      playBtn.textContent = `CONTINUE CHAMBER 0${resumeIdx + 1} (${completed}/4)`;
    }
  }

  renderLevelSelect() {
    const grid = document.getElementById('levels-grid');
    const totalEl = document.getElementById('levels-total-score');
    if (totalEl) totalEl.textContent = String(this.levelManager.getTotalBestScore());
    if (!grid) return;

    grid.innerHTML = '';
    this.levelManager.levels.forEach((lvl, idx) => {
      const unlocked = this.levelManager.isUnlocked(idx);
      const completed = this.levelManager.isCompleted(lvl.id);
      const bestScore = this.levelManager.progress.bestScores[lvl.id] || 0;
      const bestTime = this.levelManager.progress.bestTimes[lvl.id];

      const card = document.createElement('div');
      card.className = `level-card ${unlocked ? 'unlocked' : 'locked'}`;

      const badgeClass = completed
        ? 'badge-completed'
        : unlocked
          ? 'badge-unlocked'
          : 'badge-locked';
      const badgeLabel = completed ? 'COMPLETED' : unlocked ? 'UNLOCKED' : 'LOCKED';

      card.innerHTML = `
        <div>
          <div class="level-card-top">
            <span class="level-num">CHAMBER 0${lvl.id} · ${lvl.difficulty.toUpperCase()}</span>
            <span class="level-status-badge ${badgeClass}">${badgeLabel}</span>
          </div>
          <h3>${lvl.name}</h3>
          <p>${lvl.description}</p>
        </div>
        <div>
          <div class="level-meta">
            <span>BEST: ${bestScore}</span>
            <span>TIME: ${bestTime !== undefined ? this.hud.formatTime(bestTime) : '--:--'}</span>
          </div>
          <button class="btn ${unlocked ? 'btn-primary' : 'btn-ghost'}" style="width:100%;margin-top:10px;" ${unlocked ? '' : 'disabled'}>
            ${unlocked ? 'ENTER CHAMBER' : 'LOCKED'}
          </button>
        </div>
      `;

      const btn = card.querySelector('button');
      if (btn && unlocked) {
        btn.addEventListener('click', () => this.startLevel(idx));
      }
      grid.appendChild(card);
    });
  }

  showScreen(name) {
    Object.values(this.screens).forEach((el) => el && el.classList.remove('active'));
    this.screens[name]?.classList.add('active');
    if (name === 'menu') this.state = GAME_STATES.MENU;
    if (name === 'levels') this.state = GAME_STATES.LEVEL_SELECT;
    if (name === 'gameplay') this.state = GAME_STATES.PLAYING;
  }

  hideAllOverlays() {
    Object.values(this.overlays).forEach((el) => el && el.classList.add('hidden'));
  }

  startLevel(index = 0) {
    const levelDef = this.levelManager.getLevel(index);
    if (!levelDef) return;

    if (this.pendingOutcomeTimeout) {
      clearTimeout(this.pendingOutcomeTimeout);
      this.pendingOutcomeTimeout = null;
    }

    this.currentLevelIndex = index;
    this.level = levelDef;
    this.spectroscope = new Spectroscope(levelDef.spectroscope);
    this.dispersion.select(levelDef.initialWavelength || 'red');
    this.dispersion.syncUI();
    this.beamSystem.clear();

    this.bumpers = levelDef.bumpers.map((b) => ({ ...b }));
    this.blockers = (levelDef.blockers || []).map((b) => ({ ...b }));
    this.lockManager = new ElementalLockManager(levelDef.locks);
    this.fractureManager = new FrostFractureManager(levelDef.fractures || []);
    this.fractures = this.fractureManager.fractures;

    this.attemptsRemaining = levelDef.maxAttempts;
    this.shotsFired = 0;
    this.accurateShots = 0;
    this.elapsedSec = 0;
    this.score = 0;

    this.hideAllOverlays();
    this.showScreen('gameplay');
    this.syncHud();
    this.hud.showToast(`CHAMBER 0${levelDef.id}: ${levelDef.name.toUpperCase()}`);
  }

  restartLevel() {
    this.startLevel(this.currentLevelIndex);
  }

  togglePause() {
    if (this.state === GAME_STATES.PLAYING) {
      this.state = GAME_STATES.PAUSED;
      this.overlays.pause?.classList.remove('hidden');
    } else if (this.state === GAME_STATES.PAUSED) {
      this.state = GAME_STATES.PLAYING;
      this.overlays.pause?.classList.add('hidden');
    }
  }

  toggleMute() {
    const muted = cryoAudio.toggleMute();
    const btn = document.getElementById('btn-mute');
    if (btn) btn.textContent = muted ? '🔇' : '🔊';
  }

  selectWavelength(wavelengthId) {
    if (this.state !== GAME_STATES.PLAYING) return;
    if (this.dispersion.select(wavelengthId)) {
      cryoAudio.playWavelengthSelect(wavelengthId);
    }
    this.dispersion.syncUI();
    this.syncHud();
  }

  rotateSpectroscope(deltaDeg) {
    if (!this.spectroscope || this.state !== GAME_STATES.PLAYING) return;
    this.spectroscope.rotateBy(deltaDeg);
    this.syncHud();
  }

  aimSpectroscopeAt(x, y) {
    if (!this.spectroscope || this.state !== GAME_STATES.PLAYING) return;
    this.spectroscope.aimAt(x, y);
    this.syncHud();
  }

  computePreviewTrace() {
    if (!this.spectroscope) return [];
    const origin = this.spectroscope.getNozzlePosition();
    const dir = this.spectroscope.getDirection();
    const trace = traceLightPath({
      origin,
      dir,
      bumpers: this.bumpers,
      blockers: this.blockers,
      locks: this.lockManager.locks,
      fractures: this.fractures,
    });
    return trace.segments;
  }

  fireBeam() {
    if (this.state !== GAME_STATES.PLAYING) return;
    if (this.beamSystem.isFiring()) return;
    if (this.attemptsRemaining <= 0) return;

    const wavelengthId = this.dispersion.selectedId;
    const origin = this.spectroscope.getNozzlePosition();
    const dir = this.spectroscope.getDirection();
    const traceResult = traceLightPath({
      origin,
      dir,
      bumpers: this.bumpers,
      blockers: this.blockers,
      locks: this.lockManager.locks,
      fractures: this.fractures,
    });

    this.shotsFired += 1;
    this.attemptsRemaining -= 1;
    this.spectroscope.triggerFireRecoil();
    cryoAudio.playBeamFire(wavelengthId);

    this.beamSystem.fire({
      wavelengthId,
      traceResult,
      onBounce: (idx, point) => {
        cryoAudio.playBounce(idx);
        this.renderer.spawnBurst(point.x, point.y, WAVELENGTHS[wavelengthId].color, 10, 95);
      },
      onImpact: (outcome) => this.handleBeamImpact(wavelengthId, outcome),
    });

    this.syncHud();
  }

  handleBeamImpact(wavelengthId, outcome) {
    const wave = WAVELENGTHS[wavelengthId];
    const pt = outcome.point;

    if (outcome.type === 'lock' && outcome.target) {
      const result = outcome.target.tryAbsorb(wavelengthId);

      if (result.status === 'activated') {
        this.accurateShots += 1;
        const bounceBonus = Math.max(0, outcome.bounces - 1) * 50;
        this.score += SCORING.lockActivatedPoints + bounceBonus;
        cryoAudio.playLockActivate();
        this.renderer.spawnBurst(pt.x, pt.y, wave.color, 26, 165);
        this.hud.showToast(
          `${result.element.name.toUpperCase()} ENERGIZED! (+${SCORING.lockActivatedPoints + bounceBonus})`,
          'success'
        );

        if (this.lockManager.areAllActivated()) {
          this.handleLevelCompleted();
          return;
        }

        // Check multi-stage containment shields (e.g. Level 4 Stage 1 -> Stage 2)
        this.checkStageShields();
      } else if (result.status === 'already_active') {
        this.hud.showToast(`${outcome.target.spec.name.toUpperCase()} ALREADY ENERGIZED`, 'info');
        this.renderer.spawnBurst(pt.x, pt.y, wave.color, 10, 80);
      } else {
        this.score = Math.max(0, this.score - SCORING.wrongLockPenalty);
        cryoAudio.playMismatch();
        this.renderer.spawnBurst(pt.x, pt.y, '#ff3b5c', 18, 125);
        this.hud.showToast(
          `ABSORPTION MISMATCH! ${result.element.name.toUpperCase()} REQUIRES ${result.required.name.toUpperCase()} (${result.required.nm}nm)`,
          'error',
          2800
        );
      }
    } else if (outcome.type === 'fracture') {
      this.score = Math.max(0, this.score - SCORING.fracturePenalty);
      cryoAudio.playFractureHit();
      this.renderer.spawnBurst(pt.x, pt.y, '#7fe7ff', 24, 170);
      this.hud.showToast('FROST FRACTURE IMPACT! BEAM SHATTERED', 'error');
    } else {
      this.renderer.spawnBurst(pt.x, pt.y, wave.color, 10, 85);
      this.hud.showToast('BEAM DISSIPATED — ADJUST SPECTROSCOPE ANGLE', 'info');
    }

    if (!this.lockManager.areAllActivated() && this.attemptsRemaining <= 0) {
      this.handleGameOver('Frost-Valve energy exhausted before all elemental locks were activated.');
    }

    this.syncHud();
  }

  checkStageShields() {
    if (!this.lockManager) return;
    for (const blocker of this.blockers) {
      if (!blocker.disabled && typeof blocker.unlockOnStage === 'number') {
        if (this.lockManager.areStageLocksActivated(blocker.unlockOnStage)) {
          blocker.disabled = true;
          this.renderer.spawnBurst(
            blocker.x + blocker.w / 2,
            blocker.y + blocker.h / 2,
            '#ff2ef5',
            32,
            190
          );
          this.hud.showToast(
            `STAGE ${blocker.unlockOnStage} COMPLETE — CONTAINMENT SHIELD LOWERED!`,
            'success',
            2800
          );
        }
      }
    }
  }

  handleLevelCompleted() {
    const timeBonus = Math.max(
      0,
      Math.round(SCORING.timeBonusMax - this.elapsedSec * SCORING.timeBonusDecayPerSec)
    );
    const attemptBonus = this.attemptsRemaining * SCORING.unusedAttemptBonus;
    this.score += SCORING.levelClearBase + timeBonus + attemptBonus;

    const accuracy = this.shotsFired > 0 ? Math.round((this.accurateShots / this.shotsFired) * 100) : 100;
    this.levelManager.recordCompletion(this.currentLevelIndex, this.score, this.elapsedSec, accuracy);
    this.syncHud();

    this.pendingOutcomeTimeout = setTimeout(() => {
      cryoAudio.playLevelComplete();
      const isLastLevel = this.currentLevelIndex >= this.levelManager.getLevelCount() - 1;
      if (isLastLevel && this.levelManager.getLevelCount() >= 4) {
        this.showFinalVictory(accuracy);
        return;
      }

      this.state = GAME_STATES.LEVEL_COMPLETE;
      document.getElementById('complete-title').textContent = `${this.level.name.toUpperCase()} CALIBRATED`;
      document.getElementById('complete-score').textContent = String(this.score);
      document.getElementById('complete-time').textContent = this.hud.formatTime(this.elapsedSec);
      document.getElementById('complete-accuracy').textContent = `${accuracy}%`;
      document.getElementById('complete-attempts').textContent = `${this.shotsFired} / ${this.level.maxAttempts}`;

      const nextBtn = document.getElementById('btn-next-level');
      if (nextBtn) {
        nextBtn.style.display = this.currentLevelIndex + 1 < this.levelManager.getLevelCount() ? 'inline-flex' : 'none';
      }
      this.overlays.complete?.classList.remove('hidden');
    }, 650);
  }

  handleGameOver(reason) {
    this.pendingOutcomeTimeout = setTimeout(() => {
      if (this.state !== GAME_STATES.PLAYING) return;
      this.state = GAME_STATES.GAME_OVER;
      cryoAudio.playGameOver();

      const reasonEl = document.getElementById('gameover-reason');
      const locksEl = document.getElementById('gameover-locks');
      const scoreEl = document.getElementById('gameover-score');
      if (reasonEl) reasonEl.textContent = reason;
      if (locksEl) {
        locksEl.textContent = `${this.lockManager.getActivatedCount()} / ${this.lockManager.getTotalCount()}`;
      }
      if (scoreEl) scoreEl.textContent = String(this.score);

      this.overlays.gameover?.classList.remove('hidden');
    }, 550);
  }

  showFinalVictory(accuracy = 100) {
    this.state = GAME_STATES.VICTORY;
    document.getElementById('victory-level-score').textContent = String(this.score);
    document.getElementById('victory-total-score').textContent = String(
      this.levelManager.getTotalBestScore()
    );
    document.getElementById('victory-accuracy').textContent = `${accuracy}%`;
    document.getElementById('victory-chambers').textContent = `${this.levelManager.getLevelCount()} / ${this.levelManager.getLevelCount()}`;
    this.overlays.victory?.classList.remove('hidden');
  }

  syncHud() {
    if (!this.level || !this.spectroscope || !this.lockManager) return;
    const accuracy =
      this.shotsFired > 0 ? Math.round((this.accurateShots / this.shotsFired) * 100) : 100;

    let stageLabel = null;
    if (this.blockers.some((b) => typeof b.unlockOnStage === 'number')) {
      const stage1Done = this.lockManager.areStageLocksActivated(1);
      stageLabel = stage1Done ? 'STAGE 2/2' : 'STAGE 1/2';
    }

    this.hud.update({
      level: this.level,
      wavelengthId: this.dispersion.selectedId,
      angleDeg: this.spectroscope.angleDeg,
      locks: this.lockManager.locks,
      attemptsRemaining: this.attemptsRemaining,
      elapsedSec: this.elapsedSec,
      score: this.score,
      accuracy,
      stageLabel,
    });
  }

  update(dt) {
    this.renderer.update(dt);
    this.dispersion.update(dt);

    if (this.state === GAME_STATES.PLAYING) {
      this.elapsedSec += dt;
      this.input.update(dt, this.shiftDown);
      this.spectroscope?.update(dt);
      this.lockManager?.update(dt);
      this.fractureManager?.update(dt);
      this.beamSystem.update(dt, (beam, prevDist, newDist) =>
        this.fractureManager?.checkWavefrontCollision(beam, prevDist, newDist)
      );
      this.syncHud();
    } else if (this.state === GAME_STATES.VICTORY) {
      this.victoryBurstTimer -= dt;
      if (this.victoryBurstTimer <= 0) {
        this.victoryBurstTimer = 0.28;
        const colors = ['#ff3b5c', '#22f59a', '#00d9ff', '#c44dff'];
        const color = colors[Math.floor(Math.random() * colors.length)];
        this.renderer.spawnBurst(
          120 + Math.random() * 760,
          90 + Math.random() * 440,
          color,
          20,
          170
        );
      }
    }
  }

  render() {
    const isPlayingState =
      this.state === GAME_STATES.PLAYING ||
      this.state === GAME_STATES.PAUSED ||
      this.state === GAME_STATES.LEVEL_COMPLETE ||
      this.state === GAME_STATES.GAME_OVER ||
      this.state === GAME_STATES.VICTORY;

    if (!isPlayingState || !this.level) {
      this.renderer.render({
        level: null,
        selectedWavelength: this.dispersion.selectedId,
      });
      return;
    }

    const previewSegments = this.computePreviewTrace();
    this.renderer.render({
      level: this.level,
      selectedWavelength: this.dispersion.selectedId,
      drawBlockers: (ctx, time) => drawBlockers(ctx, this.blockers, time),
      drawBumpers: (ctx, time) => drawBumpers(ctx, this.bumpers, time),
      drawFractures: (ctx, time) => this.fractureManager?.draw(ctx, time),
      drawLocks: (ctx, time) => this.lockManager.draw(ctx, time),
      drawBeamPreview: (ctx, time) => {
        this.beamSystem.drawPreview(
          ctx,
          previewSegments,
          this.dispersion.selectedId,
          time,
          Boolean(this.level.isTutorial)
        );
      },
      drawBeam: (ctx, time) => this.beamSystem.drawActiveBeam(ctx, time),
      drawSpectroscope: (ctx, time) => {
        this.dispersion.drawDispersionFan(ctx, this.spectroscope, time);
        this.spectroscope.draw(ctx, this.dispersion.selectedId, time);
      },
    });
  }

  loop(timestamp) {
    const dt = Math.min(0.05, Math.max(0.001, (timestamp - this.lastTimestamp) / 1000));
    this.lastTimestamp = timestamp;

    this.update(dt);
    this.render();

    this.rafId = requestAnimationFrame((ts) => this.loop(ts));
  }
}
