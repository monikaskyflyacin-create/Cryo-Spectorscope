import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { Spectroscope } from '../src/spectroscope.js';
import { traceLightPath, reflectVector } from '../src/reflection.js';
import { ElementalLockManager } from '../src/elementalLocks.js';
import { FrostFractureManager } from '../src/frostFractures.js';
import { DispersionSystem } from '../src/dispersion.js';
import { LevelManager } from '../src/levelManager.js';
import { level1 } from '../src/levels/level1.js';
import { level2 } from '../src/levels/level2.js';
import { level3 } from '../src/levels/level3.js';
import { level4 } from '../src/levels/level4.js';

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };
}

function testReflectionPhysics() {
  console.log('=== Testing Vector Reflection & Dispersion ===');
  const r1 = reflectVector(0, -1, 0.70710678, 0.70710678);
  assert.ok(Math.abs(r1.x - 1) < 1e-5 && Math.abs(r1.y) < 1e-5, '45° reflection should redirect upward ray right');
  const norm = Math.hypot(r1.x, r1.y);
  assert.ok(Math.abs(norm - 1) < 1e-6, 'Reflected vector must remain unit length');

  const disp = new DispersionSystem('red');
  assert.equal(disp.doesMatchElement('fire', 'red'), true);
  assert.equal(disp.doesMatchElement('water', 'red'), false);
  assert.equal(disp.doesMatchElement('water', 'blue'), true);
  assert.equal(disp.doesMatchElement('earth', 'green'), true);
  assert.equal(disp.doesMatchElement('air', 'violet'), true);
  console.log('  [PASS] Vector reflection and spectral absorption signatures verified.');
}

function verifyLevel(level) {
  console.log(`\n=== Verifying Level ${level.id}: ${level.name} ===`);
  const spec = new Spectroscope(level.spectroscope);
  const lockMgr = new ElementalLockManager(level.locks);
  const fractureMgr = new FrostFractureManager(level.fractures || []);
  const blockers = (level.blockers || []).map((b) => ({ ...b }));

  // 1. Verify NO direct shortcut from spectroscope to any lock
  for (const lock of level.locks) {
    spec.aimAt(lock.x, lock.y);
    const directTrace = traceLightPath({
      origin: spec.getNozzlePosition(),
      dir: spec.getDirection(),
      bumpers: level.bumpers,
      blockers,
      locks: lockMgr.locks,
      fractures: fractureMgr.fractures,
    });
    const directHit =
      directTrace.outcome.type === 'lock' &&
      directTrace.outcome.target.id === lock.id &&
      directTrace.bounces === 0;
    assert.equal(
      directHit,
      false,
      `Level ${level.id}: Lock ${lock.id} has an illegal direct shortcut!`
    );
  }
  console.log(`  [PASS] No direct shortcuts to any of ${level.locks.length} locks.`);

  // 2. Verify wrong wavelength rejection on first lock
  const firstStep = level.solution[0];
  const wrongWave = firstStep.wavelength === 'red' ? 'blue' : 'red';
  const targetLock = lockMgr.locks.find((l) => l.element === firstStep.targetElement);
  const mismatch = targetLock.tryAbsorb(wrongWave);
  assert.equal(mismatch.status, 'mismatch');
  assert.equal(targetLock.activated, false);
  console.log(`  [PASS] Incorrect wavelength (${wrongWave}) rejected by ${targetLock.element} lock.`);

  // 3. Verify every predefined solution step hits its exact lock with >= minBounces
  for (const step of level.solution) {
    fractureMgr.setTime(typeof step.safeTimeSec === 'number' ? step.safeTimeSec : 0);
    spec.setAngle(step.angleDeg);
    const trace = traceLightPath({
      origin: spec.getNozzlePosition(),
      dir: spec.getDirection(),
      bumpers: level.bumpers,
      blockers,
      locks: lockMgr.locks,
      fractures: fractureMgr.fractures,
    });

    assert.equal(
      trace.outcome.type,
      'lock',
      `Level ${level.id} angle ${step.angleDeg}° expected lock hit, got ${trace.outcome.type}`
    );
    assert.equal(
      trace.outcome.target.element,
      step.targetElement,
      `Level ${level.id} angle ${step.angleDeg}° hit ${trace.outcome.target.element} instead of ${step.targetElement}`
    );
    assert.ok(
      trace.bounces >= (step.minBounces || 1),
      `Level ${level.id} step ${step.targetElement} expected >=${step.minBounces} bounces, got ${trace.bounces}`
    );

    const absorb = trace.outcome.target.tryAbsorb(step.wavelength);
    assert.equal(absorb.status, 'activated');

    // Re-hitting an already activated lock reports already_active
    const repeat = trace.outcome.target.tryAbsorb(step.wavelength);
    assert.equal(repeat.status, 'already_active');

    for (const blocker of blockers) {
      if (!blocker.disabled && typeof blocker.unlockOnStage === 'number') {
        if (lockMgr.areStageLocksActivated(blocker.unlockOnStage)) {
          blocker.disabled = true;
        }
      }
    }
    console.log(
      `  [PASS] ${step.angleDeg}° | ${step.wavelength} -> ${step.targetElement} (${trace.bounces} bounce(s))`
    );
  }

  assert.equal(lockMgr.areAllActivated(), true, `Level ${level.id}: Not all locks activated!`);
  console.log(`  [PASS] All ${level.locks.length} locks activated in Level ${level.id}.`);
}

function testMovingFracturesAndWavefront() {
  console.log('\n=== Testing Moving Frost Fracture Collision & Timing ===');
  const fm = new FrostFractureManager(level3.fractures);
  const spec = new Spectroscope(level3.spectroscope);
  spec.setAngle(216);

  // Confirm fracture blocks during part of oscillation cycle
  let hitCount = 0;
  for (let t = 0; t < 4; t += 0.25) {
    fm.setTime(t);
    const trace = traceLightPath({
      origin: spec.getNozzlePosition(),
      dir: spec.getDirection(),
      bumpers: level3.bumpers,
      blockers: level3.blockers,
      locks: level3.locks,
      fractures: fm.fractures,
    });
    if (trace.outcome.type === 'fracture') hitCount += 1;
  }
  assert.ok(hitCount > 0, 'Moving fracture must intercept beam during oscillation');

  // Confirm wavefront collision helper detects intersection cleanly
  fm.setTime(0);
  const hit = fm.checkWavefrontCollision(
    {
      segments: [{ x1: 100, y1: 270, x2: 240, y2: 270, length: 140 }],
    },
    0,
    140
  );
  assert.ok(hit && hit.fracture.id === 'l3-f1', 'Wavefront collision should detect l3-f1');
  console.log('  [PASS] Moving frost fracture oscillation and wavefront collision verified.');
}

function testProgressionPersistence() {
  console.log('\n=== Testing Level Progression & localStorage Persistence ===');
  globalThis.localStorage = createMemoryStorage();
  const mgr = new LevelManager();

  assert.equal(mgr.isUnlocked(0), true);
  assert.equal(mgr.isUnlocked(1), false);

  mgr.recordCompletion(0, 1450, 32, 100);
  assert.equal(mgr.isCompleted(1), true);
  assert.equal(mgr.isUnlocked(1), true);
  assert.equal(mgr.getResumeIndex(), 1);

  const reloaded = new LevelManager();
  assert.equal(reloaded.isCompleted(1), true);
  assert.equal(reloaded.isUnlocked(1), true);
  assert.equal(reloaded.getTotalBestScore(), 1450);

  reloaded.resetProgress();
  assert.equal(reloaded.isUnlocked(1), false);
  assert.equal(reloaded.getTotalBestScore(), 0);
  console.log('  [PASS] Save, unlock, reload, and reset flows verified.');
}

function testHtmlDomContracts() {
  console.log('\n=== Testing HTML/DOM Element Contracts ===');
  const html = fs.readFileSync(path.resolve('index.html'), 'utf8');
  const requiredIds = [
    'screen-menu',
    'screen-levels',
    'screen-gameplay',
    'game-canvas',
    'hud-level-name',
    'hud-wavelength',
    'hud-angle',
    'hud-locks-count',
    'hud-lock-pills',
    'hud-attempts',
    'hud-timer',
    'hud-score',
    'hud-accuracy',
    'hud-instructions',
    'feedback-toast',
    'overlay-pause',
    'overlay-complete',
    'overlay-gameover',
    'overlay-victory',
    'btn-play-start',
    'btn-open-levels',
    'btn-fire-beam',
  ];
  for (const id of requiredIds) {
    assert.ok(html.includes(`id="${id}"`), `index.html missing required element id="${id}"`);
  }
  console.log(`  [PASS] All ${requiredIds.length} required DOM contracts verified in index.html.`);
}

testReflectionPhysics();
verifyLevel(level1);
verifyLevel(level2);
verifyLevel(level3);
verifyLevel(level4);
testMovingFracturesAndWavefront();
testProgressionPersistence();
testHtmlDomContracts();
console.log('\nALL AUTOMATED TESTS PASSED!');
