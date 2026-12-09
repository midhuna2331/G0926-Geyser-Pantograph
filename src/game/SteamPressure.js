/**
 * Steam pressure gauge state and geyser eruption hazard manager.
 */
export class SteamPressure {
  constructor(levelConfig) {
    this.levelConfig = levelConfig;
    this.reset(levelConfig);
  }

  reset(levelConfig = this.levelConfig) {
    this.levelConfig = levelConfig;
    this.pressure = 12;
    this.maxPressure = 100;
    this.rate = levelConfig?.pressureRate ?? 4.5;
    this.eruptions = [];
    this.cycleActive = false;
  }

  getRatio() {
    return Math.max(0, Math.min(1, this.pressure / this.maxPressure));
  }

  getPercent() {
    return Math.round(this.pressure);
  }

  getStatus() {
    if (this.pressure >= 82) return 'critical';
    if (this.pressure >= 58) return 'warning';
    return 'normal';
  }

  update(dt, isTracingActive = false, boardRect = null) {
    const activeBonus = isTracingActive ? 1.35 : 0.9;
    this.pressure = Math.min(this.maxPressure, this.pressure + this.rate * activeBonus * dt);

    // Hook for eruption lifecycle in Commit 23
    if (this.eruptions.length === 0 && this.pressure >= 76 && boardRect) {
      this.onPressureThresholdReached?.(boardRect);
    }

    return {
      pressure: this.pressure,
      status: this.getStatus(),
    };
  }

  ventPressure(dropAmount = 52) {
    this.pressure = Math.max(15, this.pressure - dropAmount);
  }
}
