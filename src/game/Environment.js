/**
 * Layered fantasy geothermal background renderer.
 * Draws the bright sky, sunlit clouds, layered mountains, stone bridge,
 * erupting cyan geyser plume, and lush canyon foreground on Canvas.
 */
export class Environment {
  constructor() {
    this.time = 0;
    this.levelTheme = 1;
    this.staticCache = null;
    this.cacheKey = '';
    this.clouds = [
      { x: 0.14, y: 0.14, scale: 1.0, speed: 0.004 },
      { x: 0.52, y: 0.1, scale: 1.25, speed: 0.003 },
      { x: 0.82, y: 0.18, scale: 0.85, speed: 0.005 },
    ];
    this.geyserDrops = Array.from({ length: 34 }, (_, i) => ({
      phase: (i / 34) * Math.PI * 2,
      speed: 0.7 + (i % 5) * 0.18,
      spread: ((i % 9) - 4) * 0.012,
    }));
  }

  setTheme(levelId) {
    const id = Number(levelId) || 1;
    let next = 1;
    if (id >= 9) next = 4;
    else if (id >= 7) next = 3;
    else if (id >= 4) next = 2;
    if (next !== this.levelTheme) {
      this.levelTheme = next;
      this.cacheKey = '';
    }
  }

  update(dt) {
    this.time += dt;
    for (const c of this.clouds) {
      c.x += c.speed * dt;
      if (c.x > 1.18) c.x = -0.18;
    }
  }

  ensureStaticCache(width, height) {
    const key = `${width}x${height}x${this.levelTheme}`;
    if (this.staticCache && this.cacheKey === key) return this.staticCache;
    if (typeof document === 'undefined') return null;

    const offscreen = this.staticCache || document.createElement('canvas');
    offscreen.width = Math.max(1, Math.floor(width));
    offscreen.height = Math.max(1, Math.floor(height));
    const octx = offscreen.getContext('2d');
    this.drawSkyAndSun(octx, width, height);
    this.drawMountainLayers(octx, width, height);
    this.drawBridgeAndCanyon(octx, width, height);
    this.staticCache = offscreen;
    this.cacheKey = key;
    return offscreen;
  }

  render(ctx, width, height) {
    const cached = this.ensureStaticCache(width, height);
    if (cached) {
      ctx.drawImage(cached, 0, 0, width, height);
    } else {
      this.drawSkyAndSun(ctx, width, height);
      this.drawMountainLayers(ctx, width, height);
      this.drawBridgeAndCanyon(ctx, width, height);
    }
    this.drawClouds(ctx, width, height);
    this.drawEruptingGeyser(ctx, width, height);
    this.drawMechanicalScenery(ctx, width, height);
    this.drawForegroundFoliage(ctx, width, height);
  }

  drawSkyAndSun(ctx, w, h) {
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.78);
    if (this.levelTheme === 4) {
      sky.addColorStop(0, '#141a4a');
      sky.addColorStop(0.45, '#4b2d73');
      sky.addColorStop(0.82, '#b85b74');
      sky.addColorStop(1, '#ffb076');
    } else if (this.levelTheme === 3) {
      sky.addColorStop(0, '#133d8c');
      sky.addColorStop(0.45, '#3b79cc');
      sky.addColorStop(0.82, '#8cb8f5');
      sky.addColorStop(1, '#ffd4a3');
    } else if (this.levelTheme === 2) {
      sky.addColorStop(0, '#174d9e');
      sky.addColorStop(0.45, '#3e8ae0');
      sky.addColorStop(0.82, '#99d1ff');
      sky.addColorStop(1, '#ffe6b8');
    } else {
      sky.addColorStop(0, '#1655be');
      sky.addColorStop(0.42, '#3d98f2');
      sky.addColorStop(0.78, '#8ed3ff');
      sky.addColorStop(1, '#d8f3ff');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Warm sun halo behind upper left ridge
    const sunX = w * 0.22;
    const sunY = h * 0.24;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, w * 0.34);
    sunGlow.addColorStop(0, 'rgba(255, 248, 200, 0.72)');
    sunGlow.addColorStop(0.35, 'rgba(255, 214, 130, 0.24)');
    sunGlow.addColorStop(1, 'rgba(255, 214, 130, 0)');
    ctx.fillStyle = sunGlow;
    ctx.fillRect(0, 0, w, h * 0.75);
  }

  drawClouds(ctx, w, h) {
    ctx.save();
    for (const c of this.clouds) {
      const cx = c.x * w;
      const cy = c.y * h;
      const r = 34 * c.scale;
      const grad = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
      grad.addColorStop(1, 'rgba(182, 224, 255, 0.55)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.arc(cx + r * 0.9, cy + r * 0.15, r * 0.78, 0, Math.PI * 2);
      ctx.arc(cx - r * 0.95, cy + r * 0.2, r * 0.72, 0, Math.PI * 2);
      ctx.arc(cx + r * 0.35, cy - r * 0.42, r * 0.76, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawMountainLayers(ctx, w, h) {
    // Far misty ridge
    ctx.fillStyle = this.levelTheme === 2 ? '#3e538d' : '#4b79bd';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.64);
    ctx.lineTo(w * 0.12, h * 0.42);
    ctx.lineTo(w * 0.25, h * 0.53);
    ctx.lineTo(w * 0.4, h * 0.37);
    ctx.lineTo(w * 0.58, h * 0.52);
    ctx.lineTo(w * 0.74, h * 0.36);
    ctx.lineTo(w * 0.9, h * 0.48);
    ctx.lineTo(w, h * 0.4);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Mid rocky cliffs with sunlit faces
    const cliffGrad = ctx.createLinearGradient(0, h * 0.42, 0, h * 0.86);
    cliffGrad.addColorStop(0, this.levelTheme === 2 ? '#59426f' : '#4a608e');
    cliffGrad.addColorStop(1, '#1d2d4e');
    ctx.fillStyle = cliffGrad;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.68);
    ctx.lineTo(w * 0.08, h * 0.5);
    ctx.lineTo(w * 0.19, h * 0.57);
    ctx.lineTo(w * 0.31, h * 0.47);
    ctx.lineTo(w * 0.48, h * 0.62);
    ctx.lineTo(w * 0.67, h * 0.54);
    ctx.lineTo(w * 0.84, h * 0.43);
    ctx.lineTo(w * 0.95, h * 0.51);
    ctx.lineTo(w, h * 0.47);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
  }

  drawEruptingGeyser(ctx, w, h) {
    const gx = w * 0.82;
    const baseY = h * 0.66;
    const maxH = h * (this.levelTheme === 2 ? 0.46 : 0.38);
    const pulse = Math.sin(this.time * 3.1) * 0.06 + 0.94;

    ctx.save();
    // Cyan glow behind geyser
    const aura = ctx.createRadialGradient(gx, baseY - maxH * 0.45, 8, gx, baseY - maxH * 0.45, maxH * 0.85);
    aura.addColorStop(0, 'rgba(110, 250, 255, 0.58)');
    aura.addColorStop(0.5, 'rgba(25, 220, 255, 0.22)');
    aura.addColorStop(1, 'rgba(25, 220, 255, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(gx - maxH, baseY - maxH * 1.2, maxH * 2, maxH * 1.4);

    // Main water/steam column
    const colGrad = ctx.createLinearGradient(gx, baseY, gx, baseY - maxH * pulse);
    colGrad.addColorStop(0, 'rgba(0, 198, 255, 0.9)');
    colGrad.addColorStop(0.55, 'rgba(124, 250, 255, 0.88)');
    colGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

    ctx.fillStyle = colGrad;
    ctx.beginPath();
    ctx.moveTo(gx - 22, baseY);
    ctx.quadraticCurveTo(gx - 12, baseY - maxH * 0.55, gx - 34, baseY - maxH * pulse);
    ctx.quadraticCurveTo(gx, baseY - maxH * (pulse + 0.08), gx + 36, baseY - maxH * pulse);
    ctx.quadraticCurveTo(gx + 12, baseY - maxH * 0.55, gx + 22, baseY);
    ctx.closePath();
    ctx.fill();

    // Spray droplets
    for (const d of this.geyserDrops) {
      const t = (this.time * d.speed + d.phase) % 1;
      const py = baseY - t * maxH * 1.08;
      const px = gx + Math.sin(d.phase * 5) * 18 + d.spread * w * t;
      const alpha = (1 - t) * 0.85;
      ctx.fillStyle = `rgba(195, 252, 255, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(px, py, 2.2 + (1 - t) * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawBridgeAndCanyon(ctx, w, h) {
    // Stone & timber bridge on right side matching reference
    const bridgeY = h * 0.62;
    ctx.save();
    ctx.strokeStyle = '#6c4427';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(w * 0.64, bridgeY + 12);
    ctx.quadraticCurveTo(w * 0.82, bridgeY - 22, w, bridgeY + 6);
    ctx.stroke();

    ctx.strokeStyle = '#a46e3c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w * 0.64, bridgeY - 2);
    ctx.quadraticCurveTo(w * 0.82, bridgeY - 36, w, bridgeY - 8);
    ctx.stroke();

    // Bridge vertical posts
    for (let i = 0; i < 9; i += 1) {
      const t = i / 8;
      const bx = w * (0.66 + t * 0.32);
      const curve = Math.sin(t * Math.PI) * 24;
      ctx.beginPath();
      ctx.moveTo(bx, bridgeY + 10 - curve);
      ctx.lineTo(bx, bridgeY - 6 - curve);
      ctx.stroke();
    }

    // Canyon valley floor & rocky ledges
    const floorGrad = ctx.createLinearGradient(0, h * 0.68, 0, h);
    floorGrad.addColorStop(0, '#2a4842');
    floorGrad.addColorStop(0.55, '#1d2d34');
    floorGrad.addColorStop(1, '#101925');
    ctx.fillStyle = floorGrad;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.72);
    ctx.quadraticCurveTo(w * 0.25, h * 0.66, w * 0.5, h * 0.75);
    ctx.quadraticCurveTo(w * 0.78, h * 0.65, w, h * 0.72);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawMechanicalScenery(ctx, w, h) {
    this.drawAirship(ctx, w, h);
    this.drawBackgroundGearsAndPipes(ctx, w, h);
    this.drawAmbientSteamVents(ctx, w, h);
  }

  drawAirship(ctx, w, h) {
    const progress = (this.time * 0.012) % 1.3;
    const ax = w * (0.88 - progress * 0.32);
    const ay = h * 0.25 + Math.sin(this.time * 1.4) * 5;
    const scale = Math.max(0.65, Math.min(1.15, w / 1280));

    ctx.save();
    ctx.translate(ax, ay);
    ctx.scale(scale, scale);

    // Balloon envelope
    const envGrad = ctx.createLinearGradient(0, -22, 0, 18);
    envGrad.addColorStop(0, '#c89b6b');
    envGrad.addColorStop(0.55, '#7c5636');
    envGrad.addColorStop(1, '#412b1b');
    ctx.fillStyle = envGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, 44, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffd27a';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Rib bands
    ctx.strokeStyle = 'rgba(40, 22, 10, 0.55)';
    for (const rx of [-20, 0, 20]) {
      ctx.beginPath();
      ctx.ellipse(rx, 0, 6, 17, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Tail fin
    ctx.fillStyle = '#9a683a';
    ctx.beginPath();
    ctx.moveTo(38, -2);
    ctx.lineTo(54, -12);
    ctx.lineTo(52, 8);
    ctx.closePath();
    ctx.fill();

    // Gondola & suspension lines
    ctx.strokeStyle = '#2d1c10';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-14, 16);
    ctx.lineTo(-10, 27);
    ctx.moveTo(14, 16);
    ctx.lineTo(10, 27);
    ctx.stroke();

    ctx.fillStyle = '#5c361a';
    ctx.fillRect(-14, 26, 28, 8);
    ctx.fillStyle = '#7cfaff';
    ctx.fillRect(-8, 28, 4, 3);
    ctx.fillRect(0, 28, 4, 3);
    ctx.restore();
  }

  drawBackgroundGearsAndPipes(ctx, w, h) {
    const drawCog = (cx, cy, r, teeth, angle, color) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      ctx.fillStyle = color;
      ctx.strokeStyle = '#2e1a0c';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = 0; i < teeth * 2; i += 1) {
        const rad = i % 2 === 0 ? r : r * 0.8;
        const a = (i / (teeth * 2)) * Math.PI * 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
      ctx.fillStyle = '#1b283d';
      ctx.fill();
      ctx.restore();
    };

    drawCog(w * 0.14, h * 0.72, 34, 8, this.time * 0.25, '#8a5226');
    drawCog(w * 0.19, h * 0.77, 22, 6, -this.time * 0.38, '#b56e35');
    drawCog(w * 0.86, h * 0.77, 28, 8, -this.time * 0.22, '#7b4922');

    // Copper steam pipes along left embankment
    ctx.save();
    const pipeGrad = ctx.createLinearGradient(0, h * 0.74, 0, h * 0.79);
    pipeGrad.addColorStop(0, '#e39652');
    pipeGrad.addColorStop(0.5, '#a85a24');
    pipeGrad.addColorStop(1, '#4c260e');
    ctx.fillStyle = pipeGrad;
    ctx.fillRect(0, h * 0.74, w * 0.18, 12);
    ctx.fillStyle = '#d48642';
    ctx.fillRect(w * 0.08, h * 0.735, 8, 15);
    ctx.fillRect(w * 0.14, h * 0.735, 8, 15);
    ctx.restore();
  }

  drawAmbientSteamVents(ctx, w, h) {
    ctx.save();
    const vents = [
      { x: w * 0.09, y: h * 0.72 },
      { x: w * 0.91, y: h * 0.75 },
    ];
    for (let v = 0; v < vents.length; v += 1) {
      const vent = vents[v];
      for (let i = 0; i < 6; i += 1) {
        const t = (this.time * 0.26 + i / 6 + v * 0.33) % 1;
        const px = vent.x + Math.sin(t * 5 + i) * 14;
        const py = vent.y - t * 90;
        const r = 12 + t * 26;
        const alpha = Math.sin(t * Math.PI) * 0.28;
        ctx.fillStyle = `rgba(220, 244, 255, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  drawForegroundFoliage(ctx, w, h) {
    // Left and right rocky outcrops & glowing cyan steam mist
    ctx.save();
    ctx.fillStyle = '#332419';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.78);
    ctx.lineTo(w * 0.22, h * 0.81);
    ctx.lineTo(w * 0.34, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(w, h * 0.76);
    ctx.lineTo(w * 0.76, h * 0.84);
    ctx.lineTo(w * 0.66, h);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Lush emerald bushes on corners
    const drawLeafCluster = (cx, cy, scale) => {
      ctx.fillStyle = '#1b5e43';
      for (let i = 0; i < 5; i += 1) {
        ctx.beginPath();
        ctx.ellipse(
          cx + (i - 2) * 14 * scale,
          cy - Math.abs(i - 2) * -4 * scale,
          18 * scale,
          11 * scale,
          (i - 2) * 0.28,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
    };

    drawLeafCluster(w * 0.04, h * 0.88, 1.3);
    drawLeafCluster(w * 0.94, h * 0.87, 1.35);
    drawLeafCluster(w * 0.68, h * 0.94, 1.0);
    ctx.restore();
  }
}
