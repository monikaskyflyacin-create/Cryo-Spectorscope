import assert from 'node:assert/strict';
import { Spectroscope } from '../src/spectroscope.js';
import { traceLightPath } from '../src/reflection.js';
import { ElementalLockManager } from '../src/elementalLocks.js';
import { FrostFractureManager } from '../src/frostFractures.js';
import { level1 } from '../src/levels/level1.js';
import { level2 } from '../src/levels/level2.js';
import { level3 } from '../src/levels/level3.js';
import { level4 } from '../src/levels/level4.js';

function verifyLevel(level) {
  console.log(`\n=== Verifying Level ${level.id}: ${level.name} ===`);
  const spec = new Spectroscope(level.spectroscope);
  const lockMgr = new ElementalLockManager(level.locks);
  const fractureMgr = new FrostFractureManager(level.fractures || []);
  const blockers = (level.blockers || []).map((b) => ({ ...b }));

  // 1. Verify NO direct shortcut from spectroscope to any lock (bounces === 0 should never activate a lock)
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

  // 2. Verify every predefined solution step hits its exact lock with >= minBounces and matching wavelength
  for (const step of level.solution) {
    if (typeof step.safeTimeSec === 'number') {
      fractureMgr.setTime(step.safeTimeSec);
    } else {
      fractureMgr.setTime(0);
    }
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
    assert.equal(
      absorb.status,
      'activated',
      `Level ${level.id} wavelength ${step.wavelength} failed to activate ${step.targetElement}`
    );

    // Disable multi-stage shields once their stage locks are all activated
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

verifyLevel(level1);
verifyLevel(level2);
verifyLevel(level3);
verifyLevel(level4);
console.log('\nALL VERIFIED LEVELS PASSED!');
