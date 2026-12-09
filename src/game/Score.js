/**
 * Score tracker for G0926 – Geyser Pantograph.
 */
export class Score {
  constructor() {
    this.value = 0;
    this.combo = 1;
    this.maxComboCap = 8;
    this.bestCombo = 1;
    this.cleanPasses = 0;
    this.failedPasses = 0;
  }

  reset() {
    this.value = 0;
    this.combo = 1;
    this.bestCombo = 1;
    this.cleanPasses = 0;
    this.failedPasses = 0;
  }

  incrementCombo() {
    this.combo = Math.min(this.maxComboCap, this.combo + 1);
    if (this.combo > this.bestCombo) {
      this.bestCombo = this.combo;
    }
    return this.combo;
  }

  breakCombo() {
    const previous = this.combo;
    this.combo = 1;
    return previous > 1;
  }

  recordPassResult({ clean, basePoints = 100 }) {
    if (clean) {
      this.cleanPasses += 1;
      const gained = this.addPoints(basePoints);
      this.incrementCombo();
      return { clean: true, gained, combo: this.combo };
    }
    this.failedPasses += 1;
    const broke = this.breakCombo();
    const gained = this.addPoints(Math.round(basePoints * 0.35));
    return { clean: false, broke, gained, combo: this.combo };
  }

  addPoints(basePoints) {
    const gained = Math.round(basePoints * this.combo);
    this.value += gained;
    return gained;
  }

  applyCompletionBonus({ accuracy, timeRemaining, levelId = 1 }) {
    const accBonus = Math.round(accuracy * (2.2 + levelId * 0.35));
    const timeBonus = Math.round(Math.max(0, timeRemaining) * (4 + levelId * 0.5));
    const totalBonus = accBonus + timeBonus;
    this.value += totalBonus;
    return { accBonus, timeBonus, totalBonus };
  }

  static calculateStars({ score, accuracy, bestCombo, levelConfig }) {
    const thresholds = levelConfig?.scoreThresholds || { twoStar: 600, threeStar: 1100 };
    if (
      score >= thresholds.threeStar &&
      accuracy >= 86 &&
      (bestCombo >= 3 || accuracy >= 92)
    ) {
      return 3;
    }
    if (score >= thresholds.twoStar && accuracy >= 74) {
      return 2;
    }
    return 1;
  }

  getFormatted() {
    return this.value.toLocaleString('en-US');
  }
}
