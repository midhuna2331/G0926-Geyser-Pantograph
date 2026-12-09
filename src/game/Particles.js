/**
 * Particle and floating popup system for trace sparks, node bursts,
 * steam puffs, and floating +10s / +Score feedback.
 */
export class Particles {
  constructor(maxParticles = 180) {
    this.maxParticles = maxParticles;
    this.items = [];
    this.popups = [];
  }

  clear() {
    this.items = [];
    this.popups = [];
  }

  emitSparks(x, y, color = '#47f7ff', count = 6) {
    for (let i = 0; i < count; i += 1) {
      if (this.items.length >= this.maxParticles) this.items.shift();
      const angle = Math.random() * Math.PI * 2;
      const speed = 30 + Math.random() * 90;
      this.items.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 15,
        radius: 1.8 + Math.random() * 2.6,
        life: 0.35 + Math.random() * 0.3,
        maxLife: 0.65,
        color,
        gravity: 90,
      });
    }
  }

  emitNodeBurst(x, y, isGold = false) {
    const color = isGold ? '#ffe066' : '#7cfaff';
    this.emitSparks(x, y, color, isGold ? 20 : 12);
  }

  emitSteamPuff(x, y) {
    for (let i = 0; i < 8; i += 1) {
      if (this.items.length >= this.maxParticles) this.items.shift();
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
      const speed = 40 + Math.random() * 80;
      this.items.push({
        x: x + (Math.random() - 0.5) * 20,
        y: y + (Math.random() - 0.5) * 12,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 6 + Math.random() * 8,
        life: 0.5 + Math.random() * 0.4,
        maxLife: 0.9,
        color: 'rgba(218, 250, 255, 0.85)',
        gravity: -30,
      });
    }
  }

  addPopup(x, y, text, color = '#7cfaff') {
    if (this.popups.length > 16) this.popups.shift();
    this.popups.push({
      x,
      y,
      text,
      color,
      life: 1.15,
      maxLife: 1.15,
    });
  }

  update(dt) {
    for (let i = this.items.length - 1; i >= 0; i -= 1) {
      const p = this.items[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.items.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    for (let i = this.popups.length - 1; i >= 0; i -= 1) {
      const pop = this.popups[i];
      pop.life -= dt;
      if (pop.life <= 0) {
        this.popups.splice(i, 1);
        continue;
      }
      pop.y -= 36 * dt;
    }
  }

  render(ctx) {
    if (this.items.length === 0 && this.popups.length === 0) return;
    ctx.save();

    for (const p of this.items) {
      const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 17px Outfit, sans-serif';
    for (const pop of this.popups) {
      const alpha = Math.max(0, Math.min(1, pop.life / pop.maxLife));
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = 'rgba(7, 17, 36, 0.9)';
      ctx.lineWidth = 4;
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
    }

    ctx.restore();
  }
}
