import test from 'node:test';
import assert from 'node:assert/strict';

import { LEVELS, getLevelById } from '../src/game/Levels.js';
import { Timer } from '../src/game/Timer.js';
import { Score } from '../src/game/Score.js';
import { Blueprint } from '../src/game/Blueprint.js';
import { Tracing, distanceToSegment } from '../src/game/Tracing.js';
import { SteamPressure } from '../src/game/SteamPressure.js';
import { Pantograph } from '../src/game/Pantograph.js';
import { Storage } from '../src/utils/Storage.js';

test('Levels define 10 distinct playable levels with valid blueprints and escalating pressure', () => {
  assert.equal(LEVELS.length, 10);
  for (let i = 1; i <= 10; i += 1) {
    const lvl = getLevelById(i);
    assert.equal(lvl.id, i);
    assert.ok(lvl.nodes.length >= 12);
    assert.ok(lvl.code.includes(`/ 10`));
    if (i > 1) {
      const prev = getLevelById(i - 1);
      assert.ok(lvl.pressureRate > prev.pressureRate);
    }
    // Verify each level's blueprint can be traced to 100% completion
    const bp = new Blueprint(lvl);
    bp.updateLayout(1280, 720);
    const tracing = new Tracing(bp, lvl);
    for (const seg of bp.segments) {
      tracing.evaluateSample((seg.a.x + seg.b.x) / 2, (seg.a.y + seg.b.y) / 2);
      tracing.evaluateSample(seg.b.x, seg.b.y);
    }
    assert.equal(tracing.validateCompletion().valid, true);
    assert.equal(tracing.getCoveragePercent(), 100);
  }
});

test('Timer counts down, formats MM:SS, adds +10s bonus, and expires at 0', () => {
  const timer = new Timer(45);
  assert.equal(timer.format(), '00:45');
  assert.equal(timer.isUrgent(), false);

  assert.equal(timer.update(35), false);
  assert.equal(timer.format(), '00:10');
  assert.equal(timer.isUrgent(), true);

  timer.addBonus(10);
  assert.equal(timer.format(), '00:20');
  assert.equal(timer.isUrgent(), false);

  assert.equal(timer.update(25), true);
  assert.equal(timer.expired, true);
  assert.equal(timer.remaining, 0);
});

test('Score scales with combo, breaks on failure, and calculates 1-3 stars', () => {
  const score = new Score();
  assert.equal(score.combo, 1);

  const r1 = score.recordPassResult({ clean: true, basePoints: 140 });
  assert.equal(r1.gained, 140);
  assert.equal(score.combo, 2);

  const r2 = score.recordPassResult({ clean: true, basePoints: 140 });
  assert.equal(r2.gained, 280);
  assert.equal(score.combo, 3);
  assert.equal(score.bestCombo, 3);

  const r3 = score.recordPassResult({ clean: false, basePoints: 140 });
  assert.equal(r3.broke, true);
  assert.equal(score.combo, 1);
  assert.equal(score.bestCombo, 3);

  const lvl1 = getLevelById(1);
  assert.equal(Score.calculateStars({ score: 300, accuracy: 70, bestCombo: 1, levelConfig: lvl1 }), 1);
  assert.equal(Score.calculateStars({ score: 700, accuracy: 80, bestCombo: 2, levelConfig: lvl1 }), 2);
  assert.equal(Score.calculateStars({ score: 1200, accuracy: 92, bestCombo: 3, levelConfig: lvl1 }), 3);
});

test('Blueprint and Tracing compute accuracy, capture nodes, and validate completion', () => {
  const lvl1 = getLevelById(1);
  const bp = new Blueprint(lvl1);
  bp.updateLayout(1280, 720);
  assert.equal(bp.segments.length, lvl1.nodes.length);

  const segDist = distanceToSegment(5, 5, 0, 0, 10, 0);
  assert.equal(segDist.dist, 5);
  assert.equal(segDist.t, 0.5);

  const tracing = new Tracing(bp, lvl1);
  assert.equal(tracing.validateCompletion().valid, false);

  // Trace accurately along all segments
  for (let i = 0; i < bp.segments.length; i += 1) {
    const seg = bp.segments[i];
    const midX = (seg.a.x + seg.b.x) / 2;
    const midY = (seg.a.y + seg.b.y) / 2;
    tracing.evaluateSample(midX, midY);
    tracing.evaluateSample(seg.b.x, seg.b.y);
  }

  const validation = tracing.validateCompletion();
  assert.equal(validation.valid, true);
  assert.equal(validation.coveragePercent, 100);
  assert.ok(validation.accuracy >= 95);
});

test('SteamPressure builds pressure, cycles warning -> eruption, and detects collisions', () => {
  const lvl8 = getLevelById(8);
  const bp = new Blueprint(lvl8);
  bp.updateLayout(1280, 720);
  const steam = new SteamPressure(lvl8);

  steam.pressure = 80;
  const tick1 = steam.update(0.1, true, bp.boardRect, bp.worldNodes);
  assert.equal(tick1.event, 'warning_started');
  assert.equal(steam.eruptions.length, lvl8.maxConcurrentVents);
  assert.equal(steam.eruptions[0].phase, 'warning');

  // Advance past warning duration
  const tick2 = steam.update(lvl8.warningDuration + 0.1, true, bp.boardRect, bp.worldNodes);
  assert.equal(tick2.event, 'erupted');
  assert.equal(steam.eruptions[0].phase, 'erupting');

  const vent = steam.eruptions[0];
  assert.equal(steam.checkStylusCollision(vent.x, vent.y), true);
  // Cooldown prevents duplicate rapid hits
  assert.equal(steam.checkStylusCollision(vent.x, vent.y), false);
});

test('Pantograph clamps bounds and solves finite IK elbow coordinates', () => {
  const p = new Pantograph();
  p.configureForBoard({ x: 300, y: 150, w: 500, h: 400 }, 1280, 720);
  p.setTarget(-500, 9999);
  assert.equal(p.targetX, p.bounds.minX);
  assert.equal(p.targetY, p.bounds.maxY);

  const ik = p.solveIK(p.baseX + 8, p.baseY - 68, 520, 320);
  assert.ok(Number.isFinite(ik.elbowX));
  assert.ok(Number.isFinite(ik.elbowY));
});

test('Storage persists progress, sorted leaderboard, and settings', () => {
  const map = new Map();
  const mockStore = {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, v),
  };
  const storage = new Storage(mockStore);

  storage.recordLevelResult({ levelId: 1, score: 850, stars: 2, accuracy: 84 });
  storage.recordLevelResult({ levelId: 1, score: 600, stars: 1, accuracy: 72 });
  const prog = storage.getProgress();
  assert.equal(prog[1].bestScore, 850);
  assert.equal(prog[1].stars, 2);

  storage.addLeaderboardEntry({ name: 'Alpha', levelId: 1, score: 500, stars: 1, accuracy: 78 });
  storage.addLeaderboardEntry({ name: 'Omega', levelId: 2, score: 1500, stars: 3, accuracy: 94 });
  const lb = storage.getLeaderboard();
  assert.equal(lb.length, 2);
  assert.equal(lb[0].name, 'Omega');

  storage.saveSettings({ muted: true, sfxVolume: 0.35 });
  assert.equal(storage.getSettings().muted, true);
  assert.equal(storage.getSettings().sfxVolume, 0.35);
});
