/**
 * Articulated steam-powered pantograph arm with 2-link inverse kinematics
 * and copper/bronze mechanical rendering.
 */
export class Pantograph {
  constructor() {
    this.baseX = 180;
    this.baseY = 440;
    this.x = 360;
    this.y = 260;
    this.targetX = 360;
    this.targetY = 260;
    this.active = false;
    this.scorchTimer = 0;
    this.upperLen = 220;
    this.foreLen = 220;
    this.bounds = { minX: 120, maxX: 700, minY: 80, maxY: 520 };
  }

  configureForBoard(boardRect, canvasWidth, canvasHeight) {
    // Anchor base pedestal on the lower-left beside the tracing board
    this.baseX = Math.max(92, boardRect.x - Math.min(105, canvasWidth * 0.08));
    this.baseY = Math.min(canvasHeight - 108, boardRect.y + boardRect.h - 24);

    const pad = 22;
    this.bounds = {
      minX: boardRect.x - pad,
      maxX: boardRect.x + boardRect.w + pad,
      minY: boardRect.y - pad,
      maxY: boardRect.y + boardRect.h + pad,
    };

    const shoulderX = this.baseX + 8;
    const shoulderY = this.baseY - 68;
    const corners = [
      [this.bounds.minX, this.bounds.minY],
      [this.bounds.maxX, this.bounds.minY],
      [this.bounds.minX, this.bounds.maxY],
      [this.bounds.maxX, this.bounds.maxY],
    ];
    const maxCornerDist = Math.max(
      ...corners.map(([cx, cy]) => Math.hypot(cx - shoulderX, cy - shoulderY)),
    );
    const maxReach = maxCornerDist + 24;
    this.upperLen = maxReach * 0.52;
    this.foreLen = maxReach * 0.5;
  }

  snapTo(x, y) {
    const clamped = this.clampToBounds(x, y);
    this.x = clamped.x;
    this.y = clamped.y;
    this.targetX = clamped.x;
    this.targetY = clamped.y;
  }

  setTarget(x, y) {
    const clamped = this.clampToBounds(x, y);
    this.targetX = clamped.x;
    this.targetY = clamped.y;
  }

  moveBy(dx, dy) {
    this.setTarget(this.targetX + dx, this.targetY + dy);
  }

  clampToBounds(x, y) {
    return {
      x: Math.max(this.bounds.minX, Math.min(this.bounds.maxX, x)),
      y: Math.max(this.bounds.minY, Math.min(this.bounds.maxY, y)),
    };
  }

  triggerScorch() {
    this.scorchTimer = 0.55;
  }

  update(dt) {
    const lerp = 1 - Math.exp(-26 * dt);
    this.x += (this.targetX - this.x) * lerp;
    this.y += (this.targetY - this.y) * lerp;
    if (this.scorchTimer > 0) {
      this.scorchTimer = Math.max(0, this.scorchTimer - dt);
    }
  }

  solveIK(shoulderX, shoulderY, tipX, tipY) {
    const dx = tipX - shoulderX;
    const dy = tipY - shoulderY;
    const rawDist = Math.hypot(dx, dy) || 1;
    const maxReach = this.upperLen + this.foreLen - 8;
    const minReach = Math.abs(this.upperLen - this.foreLen) + 12;
    const dist = Math.max(minReach, Math.min(maxReach, rawDist));

    const baseAngle = Math.atan2(dy, dx);
    const cosA =
      (this.upperLen * this.upperLen + dist * dist - this.foreLen * this.foreLen) /
      (2 * this.upperLen * dist);
    const clampedCos = Math.max(-1, Math.min(1, cosA));
    // Elbow bends upward (-Math.acos) like a mechanical pantograph gantry
    const elbowAngle = baseAngle - Math.acos(clampedCos);

    const elbowX = shoulderX + Math.cos(elbowAngle) * this.upperLen;
    const elbowY = shoulderY + Math.sin(elbowAngle) * this.upperLen;
    return { elbowX, elbowY };
  }

  render(ctx, time = 0) {
    const shoulderX = this.baseX + 8;
    const shoulderY = this.baseY - 68;
    const jitterX = this.scorchTimer > 0 ? Math.sin(time * 55) * 4 : 0;
    const jitterY = this.scorchTimer > 0 ? Math.cos(time * 48) * 4 : 0;
    const tipX = this.x + jitterX;
    const tipY = this.y + jitterY;

    const { elbowX, elbowY } = this.solveIK(shoulderX, shoulderY, tipX, tipY);

    ctx.save();
    // 1. Pedestal Base Platform (Copper & Bronze)
    this.drawPedestal(ctx, this.baseX, this.baseY, time);

    // 2. Parallel Pantograph Aux Linkage Rod
    const auxOffsetX = -16;
    const auxOffsetY = -12;
    ctx.strokeStyle = '#5c3114';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(shoulderX + auxOffsetX, shoulderY + auxOffsetY);
    ctx.lineTo(elbowX + auxOffsetX * 0.7, elbowY + auxOffsetY * 0.8);
    ctx.lineTo((elbowX + tipX) * 0.5, (elbowY + tipY) * 0.5 - 6);
    ctx.stroke();

    ctx.strokeStyle = '#cf7e3d';
    ctx.lineWidth = 3;
    ctx.stroke();

    // 3. Upper Main Boom Arm
    this.drawLinkArm(ctx, shoulderX, shoulderY, elbowX, elbowY, 20, 14);

    // 4. Forearm Nozzle Boom
    this.drawLinkArm(ctx, elbowX, elbowY, tipX, tipY, 15, 9);

    // 5. Glowing Cyan Mechanical Joints
    this.drawJoint(ctx, shoulderX, shoulderY, 17, time);
    this.drawJoint(ctx, elbowX, elbowY, 13, time);

    // 6. Glowing Cyan Nozzle / Stylus Tip
    this.drawStylusTip(ctx, tipX, tipY, elbowX, elbowY, time);

    ctx.restore();
  }

  drawPedestal(ctx, bx, by, time) {
    // Ground shadow
    ctx.fillStyle = 'rgba(4, 10, 22, 0.5)';
    ctx.beginPath();
    ctx.ellipse(bx, by + 20, 74, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    // Lower tiered bronze disc
    const baseGrad = ctx.createLinearGradient(bx - 64, by, bx + 64, by);
    baseGrad.addColorStop(0, '#633312');
    baseGrad.addColorStop(0.35, '#d68240');
    baseGrad.addColorStop(0.7, '#995220');
    baseGrad.addColorStop(1, '#44220b');

    ctx.fillStyle = baseGrad;
    ctx.strokeStyle = '#251205';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(bx, by + 6, 62, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Mid turret drum
    ctx.fillRect(bx - 42, by - 46, 84, 50);
    ctx.strokeRect(bx - 42, by - 46, 84, 50);

    ctx.beginPath();
    ctx.ellipse(bx, by - 46, 42, 13, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#e29653';
    ctx.fill();
    ctx.stroke();

    // Glowing cyan energy core window on pedestal
    const corePulse = 0.75 + Math.sin(time * 4) * 0.25;
    ctx.save();
    ctx.shadowColor = '#19e6ff';
    ctx.shadowBlur = 16;
    ctx.fillStyle = `rgba(92, 248, 255, ${corePulse.toFixed(2)})`;
    ctx.beginPath();
    ctx.roundRect(bx - 16, by - 28, 32, 16, 6);
    ctx.fill();
    ctx.restore();

    // Vertical shoulder mount stanchion
    ctx.fillStyle = '#9a5220';
    ctx.fillRect(bx - 10, by - 74, 28, 30);
    ctx.strokeRect(bx - 10, by - 74, 28, 30);
  }

  drawLinkArm(ctx, x1, y1, x2, y2, w1, w2) {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const len = Math.hypot(x2 - x1, y2 - y1);
    ctx.save();
    ctx.translate(x1, y1);
    ctx.rotate(angle);

    const grad = ctx.createLinearGradient(0, -w1 / 2, 0, w1 / 2);
    grad.addColorStop(0, '#f3ad64');
    grad.addColorStop(0.45, '#b86327');
    grad.addColorStop(1, '#4c240a');

    ctx.fillStyle = grad;
    ctx.strokeStyle = '#251205';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -w1 / 2);
    ctx.lineTo(len, -w2 / 2);
    ctx.lineTo(len, w2 / 2);
    ctx.lineTo(0, w1 / 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Recessed mechanical slot along arm
    ctx.strokeStyle = 'rgba(30, 14, 4, 0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(14, 0);
    ctx.lineTo(Math.max(18, len - 14), 0);
    ctx.stroke();
    ctx.restore();
  }

  drawJoint(ctx, x, y, radius, time) {
    ctx.save();
    ctx.fillStyle = '#d6833e';
    ctx.strokeStyle = '#2b1507';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.shadowColor = '#19e6ff';
    ctx.shadowBlur = 12;
    ctx.fillStyle = `rgba(110, 250, 255, ${(0.8 + Math.sin(time * 5) * 0.18).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.48, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawStylusTip(ctx, tipX, tipY, elbowX, elbowY, time) {
    const angle = Math.atan2(tipY - elbowY, tipX - elbowX);
    ctx.save();
    ctx.translate(tipX, tipY);
    ctx.rotate(angle);

    // Nozzle collar
    ctx.fillStyle = '#3b4f6e';
    ctx.strokeStyle = '#141e30';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-22, -7);
    ctx.lineTo(-4, -4);
    ctx.lineTo(-4, 4);
    ctx.lineTo(-22, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing stylus emitter tip
    const isHot = this.scorchTimer > 0;
    const glowColor = isHot ? '#ff5447' : '#38f6ff';
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = this.active ? 22 : 12;
    ctx.fillStyle = isHot ? '#ffb3a7' : '#d6feff';
    ctx.beginPath();
    ctx.arc(0, 0, this.active ? 7 : 5.5, 0, Math.PI * 2);
    ctx.fill();

    // Reticle ring when active
    if (this.active) {
      ctx.strokeStyle = glowColor;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, 12 + Math.sin(time * 10) * 2, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}
