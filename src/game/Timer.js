/**
 * Countdown timer with bonus seconds and MM:SS formatting.
 */
export class Timer {
  constructor(initialSeconds = 75) {
    this.initialSeconds = initialSeconds;
    this.remaining = initialSeconds;
    this.elapsed = 0;
    this.expired = false;
  }

  reset(seconds = this.initialSeconds) {
    this.initialSeconds = seconds;
    this.remaining = seconds;
    this.elapsed = 0;
    this.expired = false;
  }

  update(dt) {
    if (this.expired || dt <= 0) return false;
    this.elapsed += dt;
    this.remaining = Math.max(0, this.remaining - dt);
    if (this.remaining <= 0) {
      this.expired = true;
      return true;
    }
    return false;
  }

  addBonus(seconds = 10) {
    if (this.expired || seconds <= 0) return;
    this.remaining += seconds;
  }

  isUrgent() {
    return this.remaining > 0 && this.remaining <= 15;
  }

  format() {
    const total = Math.ceil(this.remaining);
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
}
