/**
 * Real-time blueprint tracing accuracy detector, segment tracker, and pass evaluator.
 */
export function distanceToSegment(px, py, ax, ay, bx, by) {
  const vx = bx - ax;
  const vy = by - ay;
  const lenSq = vx * vx + vy * vy;
  if (lenSq === 0) {
    return { dist: Math.hypot(px - ax, py - ay), t: 0 };
  }
  const t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / lenSq));
  const projX = ax + t * vx;
  const projY = ay + t * vy;
  return {
    dist: Math.hypot(px - projX, py - projY),
    t,
  };
}

export class Tracing {
  constructor(blueprint, levelConfig) {
    this.blueprint = blueprint;
    this.levelConfig = levelConfig;
    this.reset();
  }

  reset() {
    const segCount = this.blueprint.segments.length;
    this.completedSegments = new Array(segCount).fill(false);
    this.currentSegmentIndex = 0;
    this.currentNodeIndex = 0;
    this.nextTargetNodeIndex = segCount > 0 ? 1 : 0;
    this.playerTrail = [];
    this.onTrack = true;

    this.totalSamples = 0;
    this.accuracySum = 0;
    this.accuracy = 100;

    this.passSamples = 0;
    this.passAccuracySum = 0;
    this.passScorched = false;
    this.lastPassCompleted = -1;
    this.coverage = 0;
  }

  markScorched() {
    this.passScorched = true;
    this.onTrack = false;
  }

  evaluateSample(x, y) {
    const segments = this.blueprint.segments;
    if (segments.length === 0) return { nodeCaptured: false, passEvent: null };

    // Record trail point if moved enough
    const last = this.playerTrail[this.playerTrail.length - 1];
    if (!last || Math.hypot(x - last.x, y - last.y) >= 4) {
      this.playerTrail.push({ x, y });
      if (this.playerTrail.length > 320) {
        this.playerTrail.shift();
      }
    }

    // Active segment check
    const activeIdx = Math.min(this.currentSegmentIndex, segments.length - 1);
    const seg = segments[activeIdx];
    const { dist, t } = distanceToSegment(x, y, seg.a.x, seg.a.y, seg.b.x, seg.b.y);

    const perfectR = this.levelConfig.perfectRadius ?? 14;
    const tol = this.levelConfig.accuracyTolerance ?? 28;

    let sampleAcc = 100;
    if (dist <= perfectR) {
      sampleAcc = 100;
      this.onTrack = true;
    } else if (dist <= tol) {
      const ratio = (dist - perfectR) / Math.max(1, tol - perfectR);
      sampleAcc = 100 - ratio * 38; // 100 down to 62
      this.onTrack = true;
    } else {
      const over = Math.min(1, (dist - tol) / Math.max(1, tol * 1.4));
      sampleAcc = Math.max(0, 52 - over * 52);
      this.onTrack = false;
    }

    if (!last || Math.hypot(x - last.x, y - last.y) >= 2.5) {
      this.totalSamples += 1;
      this.accuracySum += sampleAcc;
      this.accuracy = Math.round(this.accuracySum / this.totalSamples);

      this.passSamples += 1;
      this.passAccuracySum += sampleAcc;
    }

    // Check if target endpoint b of active segment is captured
    let nodeCaptured = false;
    let passEvent = null;
    const distToEnd = Math.hypot(x - seg.b.x, y - seg.b.y);
    const captureRadius = Math.max(16, tol * 0.85);

    if (!this.completedSegments[activeIdx] && (distToEnd <= captureRadius || (t >= 0.9 && dist <= tol))) {
      this.completedSegments[activeIdx] = true;
      nodeCaptured = true;
      const finishedPassIdx = seg.passIndex;

      if (this.currentSegmentIndex < segments.length - 1) {
        this.currentSegmentIndex += 1;
        this.currentNodeIndex = this.currentSegmentIndex;
        this.nextTargetNodeIndex = (this.currentSegmentIndex + 1) % this.blueprint.worldNodes.length;
      } else {
        this.currentNodeIndex = this.blueprint.worldNodes.length;
        this.nextTargetNodeIndex = 0;
      }

      // Check if all segments for finishedPassIdx are complete
      const passSegs = segments.filter((s) => s.passIndex === finishedPassIdx);
      const allPassDone = passSegs.every((s) => this.completedSegments[s.index]);
      if (allPassDone && finishedPassIdx > this.lastPassCompleted) {
        this.lastPassCompleted = finishedPassIdx;
        const passAcc = this.passSamples > 0 ? this.passAccuracySum / this.passSamples : 100;
        const clean = passAcc >= 78 && !this.passScorched;
        passEvent = {
          passIndex: finishedPassIdx,
          passAccuracy: Math.round(passAcc),
          clean,
        };
        this.passSamples = 0;
        this.passAccuracySum = 0;
        this.passScorched = false;
      }
    }

    const doneCount = this.completedSegments.filter(Boolean).length;
    this.coverage = segments.length > 0 ? doneCount / segments.length : 0;

    return { nodeCaptured, passEvent, sampleAcc };
  }

  getCoveragePercent() {
    return Math.round(this.coverage * 100);
  }

  isShapeReady() {
    const threshold = this.levelConfig.minCompletionCoverage ?? 0.85;
    return this.coverage >= threshold;
  }

  validateCompletion() {
    const threshold = this.levelConfig.minCompletionCoverage ?? 0.85;
    const ready = this.coverage >= threshold;
    return {
      valid: ready,
      coveragePercent: this.getCoveragePercent(),
      requiredPercent: Math.round(threshold * 100),
      accuracy: this.accuracy,
    };
  }
}
