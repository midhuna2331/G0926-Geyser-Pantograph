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
    this.hitCooldown = 0;
    this.ventCursor = 0;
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

  spawnEruptionCycle(boardRect, blueprintNodes = []) {
    if (!boardRect) return [];
    const maxVents = this.levelConfig?.maxConcurrentVents ?? 1;
    const warningDur = this.levelConfig?.warningDuration ?? 2.0;
    const eruptDur = this.levelConfig?.eruptionDuration ?? 2.4;
    const radius = this.levelConfig?.ventRadius ?? 50;

    const spawned = [];
    for (let i = 0; i < maxVents; i += 1) {
      let vx = boardRect.cx;
      let vy = boardRect.cy;
      if (blueprintNodes.length > 0) {
        // Pick deterministic yet varied node areas along the blueprint
        const idx = (this.ventCursor * 7 + i * 11 + 3) % blueprintNodes.length;
        const node = blueprintNodes[idx];
        vx = node.x * 0.78 + boardRect.cx * 0.22;
        vy = node.y * 0.78 + boardRect.cy * 0.22;
      } else {
        const angle = (this.ventCursor * 1.9 + i * Math.PI) % (Math.PI * 2);
        vx = boardRect.cx + Math.cos(angle) * boardRect.radius * 0.55;
        vy = boardRect.cy + Math.sin(angle) * boardRect.radius * 0.55;
      }
      this.ventCursor += 1;
      const vent = {
        x: vx,
        y: vy,
        radius,
        phase: 'warning',
        timer: warningDur,
        maxTimer: warningDur,
        eruptionDuration: eruptDur,
        hitTriggered: false,
      };
      this.eruptions.push(vent);
      spawned.push(vent);
    }
    return spawned;
  }

  update(dt, isTracingActive = false, boardRect = null, blueprintNodes = []) {
    if (this.hitCooldown > 0) {
      this.hitCooldown = Math.max(0, this.hitCooldown - dt);
    }

    const activeBonus = isTracingActive ? 1.35 : 0.9;
    this.pressure = Math.min(this.maxPressure, this.pressure + this.rate * activeBonus * dt);

    let event = null;
    if (this.eruptions.length === 0 && this.pressure >= 78 && boardRect) {
      this.spawnEruptionCycle(boardRect, blueprintNodes);
      event = 'warning_started';
    }

    for (let i = this.eruptions.length - 1; i >= 0; i -= 1) {
      const vent = this.eruptions[i];
      vent.timer -= dt;
      if (vent.timer <= 0) {
        if (vent.phase === 'warning') {
          vent.phase = 'erupting';
          vent.timer = vent.eruptionDuration;
          vent.maxTimer = vent.eruptionDuration;
          this.ventPressure(58);
          event = 'erupted';
        } else {
          this.eruptions.splice(i, 1);
        }
      }
    }

    return {
      pressure: this.pressure,
      status: this.getStatus(),
      event,
    };
  }

  checkStylusCollision(x, y) {
    if (this.hitCooldown > 0) return false;
    for (const vent of this.eruptions) {
      if (vent.phase !== 'erupting') continue;
      if (Math.hypot(x - vent.x, y - vent.y) <= vent.radius) {
        this.hitCooldown = 1.05;
        return true;
      }
    }
    return false;
  }

  ventPressure(dropAmount = 58) {
    this.pressure = Math.max(15, this.pressure - dropAmount);
  }

  render(ctx, time = 0) {
    if (this.eruptions.length === 0) return;
    ctx.save();

    for (const vent of this.eruptions) {
      if (vent.phase === 'warning') {
        const progress = 1 - vent.timer / vent.maxTimer;
        const pulse = 0.78 + Math.sin(time * 14) * 0.22;

        // Hazard ring fill
        ctx.fillStyle = `rgba(255, 118, 28, ${(0.18 + progress * 0.24).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(vent.x, vent.y, vent.radius, 0, Math.PI * 2);
        ctx.fill();

        // Pulsing outer warning ring
        ctx.strokeStyle = `rgba(255, 72, 42, ${pulse.toFixed(2)})`;
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 5]);
        ctx.beginPath();
        ctx.arc(vent.x, vent.y, vent.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Countdown fill arc
        ctx.strokeStyle = '#ffd25a';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(vent.x, vent.y, vent.radius * 0.62, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2);
        ctx.stroke();

        // Exclamation badge
        ctx.fillStyle = '#fff1d6';
        ctx.font = 'bold 20px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('!', vent.x, vent.y);
      } else if (vent.phase === 'erupting') {
        const lifeRatio = vent.timer / vent.maxTimer;
        const puffScale = 0.92 + Math.sin(time * 24) * 0.1;

        // Pressurized steam cloud + upward geyser plume obstructing board
        const plumeGrad = ctx.createRadialGradient(
          vent.x,
          vent.y,
          6,
          vent.x,
          vent.y,
          vent.radius * 1.15 * puffScale,
        );
        plumeGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
        plumeGrad.addColorStop(0.45, 'rgba(116, 248, 255, 0.85)');
        plumeGrad.addColorStop(0.8, 'rgba(24, 198, 255, 0.45)');
        plumeGrad.addColorStop(1, 'rgba(24, 198, 255, 0)');

        ctx.fillStyle = plumeGrad;
        ctx.beginPath();
        ctx.arc(vent.x, vent.y, vent.radius * 1.15 * puffScale, 0, Math.PI * 2);
        ctx.fill();

        // Rising vertical geyser jet
        const jetH = 120 * Math.min(1, lifeRatio * 2.5);
        const jetGrad = ctx.createLinearGradient(vent.x, vent.y, vent.x, vent.y - jetH);
        jetGrad.addColorStop(0, 'rgba(195, 252, 255, 0.88)');
        jetGrad.addColorStop(1, 'rgba(124, 250, 255, 0)');
        ctx.fillStyle = jetGrad;
        ctx.beginPath();
        ctx.moveTo(vent.x - vent.radius * 0.42, vent.y);
        ctx.lineTo(vent.x - vent.radius * 0.72, vent.y - jetH);
        ctx.lineTo(vent.x + vent.radius * 0.72, vent.y - jetH);
        ctx.lineTo(vent.x + vent.radius * 0.42, vent.y);
        ctx.closePath();
        ctx.fill();

        // Danger rim
        ctx.strokeStyle = 'rgba(255, 92, 64, 0.85)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(vent.x, vent.y, vent.radius, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    ctx.restore();
  }
}
