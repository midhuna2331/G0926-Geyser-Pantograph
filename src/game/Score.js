/**
 * Score tracker for G0926 – Geyser Pantograph.
 */
export class Score {
  constructor() {
    this.value = 0;
    this.combo = 1;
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

  addPoints(basePoints) {
    const gained = Math.round(basePoints * this.combo);
    this.value += gained;
    return gained;
  }

  getFormatted() {
    return this.value.toLocaleString('en-US');
  }
}
