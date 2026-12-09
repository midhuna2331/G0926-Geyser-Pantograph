/**
 * Blueprint geometry, central mechanical tracing board, and holographic preview renderer.
 */
export class Blueprint {
  constructor(levelConfig) {
    this.levelConfig = levelConfig;
    this.boardRect = { x: 0, y: 0, w: 460, h: 380, cx: 230, cy: 190, radius: 155 };
    this.worldNodes = [];
    this.segments = [];
  }

  updateLayout(canvasWidth, canvasHeight) {
    // Center board comfortably between Blueprint panel (left) and Level Info panel (right)
    const sideReserve = canvasWidth > 820 ? (canvasWidth < 1120 ? 390 : 490) : 48;
    const availW = Math.max(260, canvasWidth - sideReserve);
    const maxW = Math.min(540, availW, canvasWidth * 0.46);
    const maxH = Math.min(430, canvasHeight * 0.56);
    const w = Math.max(250, maxW);
    const h = Math.max(220, Math.min(maxH, w * 0.8));
    const cx = canvasWidth * 0.5;
    const cy = canvasHeight * 0.49;
    const x = cx - w / 2;
    const y = cy - h / 2;
    const radius = Math.min(w, h) * 0.42;

    this.boardRect = { x, y, w, h, cx, cy, radius };
    this.worldNodes = this.levelConfig.nodes.map((node, index) => ({
      index,
      nx: node.x,
      ny: node.y,
      x: cx + node.x * radius,
      y: cy + node.y * radius,
      passIndex: node.passIndex ?? 0,
    }));

    this.segments = [];
    const count = this.worldNodes.length;
    for (let i = 0; i < count; i += 1) {
      const nextIdx = (i + 1) % count;
      if (!this.levelConfig.closedCircuit && nextIdx === 0) break;
      this.segments.push({
        index: i,
        a: this.worldNodes[i],
        b: this.worldNodes[nextIdx],
        passIndex: this.worldNodes[i].passIndex,
      });
    }
  }

  renderBoard(ctx, tracingState = null, time = 0) {
    const { x, y, w, h, cx, cy, radius } = this.boardRect;
    ctx.save();

    // Drop shadow behind board
    ctx.fillStyle = 'rgba(2, 8, 22, 0.55)';
    this.roundRect(ctx, x - 10, y - 6, w + 20, h + 22, 22);
    ctx.fill();

    // Copper/Bronze outer chassis frame
    const frameGrad = ctx.createLinearGradient(x, y, x + w, y + h);
    frameGrad.addColorStop(0, '#c87534');
    frameGrad.addColorStop(0.28, '#8a4c1d');
    frameGrad.addColorStop(0.65, '#d58441');
    frameGrad.addColorStop(1, '#582e11');
    ctx.fillStyle = frameGrad;
    this.roundRect(ctx, x - 14, y - 14, w + 28, h + 28, 18);
    ctx.fill();
    ctx.strokeStyle = '#2a1608';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Glowing cyan bottom rail accent matching reference
    ctx.fillStyle = '#38f6ff';
    ctx.shadowColor = '#19e6ff';
    ctx.shadowBlur = 14;
    ctx.fillRect(x + 28, y + h + 9, w * 0.25, 4);
    ctx.fillRect(x + w - 28 - w * 0.25, y + h + 9, w * 0.25, 4);
    ctx.shadowBlur = 0;

    // Corner bronze brackets & bolts
    const cornerSize = 26;
    const corners = [
      [x - 16, y - 16],
      [x + w - cornerSize + 16, y - 16],
      [x - 16, y + h - cornerSize + 16],
      [x + w - cornerSize + 16, y + h - cornerSize + 16],
    ];
    for (const [bx, by] of corners) {
      ctx.fillStyle = '#e4984e';
      ctx.strokeStyle = '#3b1f0b';
      ctx.lineWidth = 2;
      this.roundRect(ctx, bx, by, cornerSize, cornerSize, 5);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(bx + cornerSize / 2, by + cornerSize / 2, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#ffe29a';
      ctx.fill();
    }

    // Inner stone/parchment tracing surface
    const stoneGrad = ctx.createRadialGradient(cx, cy, 20, cx, cy, Math.max(w, h) * 0.72);
    stoneGrad.addColorStop(0, '#dfd2c0');
    stoneGrad.addColorStop(0.7, '#c7b8a3');
    stoneGrad.addColorStop(1, '#9d8d79');
    ctx.fillStyle = stoneGrad;
    this.roundRect(ctx, x, y, w, h, 10);
    ctx.fill();
    ctx.strokeStyle = '#4a321d';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Subtle etched grid lines on slab
    ctx.strokeStyle = 'rgba(68, 52, 36, 0.08)';
    ctx.lineWidth = 1;
    const step = 28;
    for (let gx = x + step; gx < x + w; gx += step) {
      ctx.beginPath();
      ctx.moveTo(gx, y + 6);
      ctx.lineTo(gx, y + h - 6);
      ctx.stroke();
    }
    for (let gy = y + step; gy < y + h; gy += step) {
      ctx.beginPath();
      ctx.moveTo(x + 6, gy);
      ctx.lineTo(x + w - 6, gy);
      ctx.stroke();
    }

    // Center dashed circle & golden gear emblem
    ctx.strokeStyle = 'rgba(58, 54, 48, 0.65)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    this.drawCenterEmblem(ctx, cx, cy, radius * 0.16, time, tracingState ? tracingState.coverage : 0);

    // Target blueprint dashed path
    if (this.segments.length > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(66, 62, 58, 0.78)';
      ctx.lineWidth = 4;
      ctx.setLineDash([9, 6]);
      ctx.lineJoin = 'round';
      ctx.beginPath();
      this.segments.forEach((seg, idx) => {
        if (idx === 0) ctx.moveTo(seg.a.x, seg.a.y);
        ctx.lineTo(seg.b.x, seg.b.y);
      });
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Render traced segments + active trace trail
    if (tracingState) {
      this.renderTracedOverlay(ctx, tracingState, time);
    } else if (this.worldNodes.length > 0) {
      // Highlight start node
      this.drawNodeBeacon(ctx, this.worldNodes[0].x, this.worldNodes[0].y, time, true);
    }

    ctx.restore();
  }

  renderTracedOverlay(ctx, tracingState, time) {
    // Completed segments in radiant cyan
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (let i = 0; i < this.segments.length; i += 1) {
      const seg = this.segments[i];
      if (tracingState.completedSegments[i]) {
        ctx.strokeStyle = 'rgba(25, 230, 255, 0.45)';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(seg.a.x, seg.a.y);
        ctx.lineTo(seg.b.x, seg.b.y);
        ctx.stroke();

        ctx.strokeStyle = '#9cfcff';
        ctx.lineWidth = 4;
        ctx.stroke();
      }
    }

    // Player stroke trail
    if (tracingState.playerTrail && tracingState.playerTrail.length > 1) {
      ctx.shadowColor = '#19e6ff';
      ctx.shadowBlur = 12;
      ctx.strokeStyle = tracingState.onTrack ? '#47f7ff' : '#ff7b47';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      tracingState.playerTrail.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    // Node markers & guided direction pulse
    if (this.levelConfig.guided && tracingState.currentSegmentIndex < this.segments.length) {
      const activeSeg = this.segments[tracingState.currentSegmentIndex];
      if (activeSeg) {
        const pulse = 0.4 + Math.sin(time * 6) * 0.25;
        ctx.strokeStyle = `rgba(255, 224, 102, ${pulse.toFixed(2)})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(activeSeg.a.x, activeSeg.a.y);
        ctx.lineTo(activeSeg.b.x, activeSeg.b.y);
        ctx.stroke();
      }
    }

    for (let i = 0; i < this.worldNodes.length; i += 1) {
      const node = this.worldNodes[i];
      const isReached = i < tracingState.currentNodeIndex;
      const isTarget = i === tracingState.nextTargetNodeIndex;
      if (isReached) {
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = '#19e6ff';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(node.x, node.y, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      } else if (isTarget) {
        this.drawNodeBeacon(ctx, node.x, node.y, time, true);
      } else if (
        this.levelConfig.multiNodeConduitIndex &&
        i >= this.levelConfig.multiNodeConduitIndex
      ) {
        // Highlight inner multi-node conduit junctions distinctly
        ctx.fillStyle = 'rgba(255, 198, 64, 0.85)';
        ctx.strokeStyle = 'rgba(72, 42, 8, 0.85)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(node.x, node.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (i % 2 === 0) {
        ctx.fillStyle = 'rgba(72, 66, 60, 0.55)';
        ctx.beginPath();
        ctx.arc(node.x, node.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  drawNodeBeacon(ctx, x, y, time, active) {
    const pulse = 1 + Math.sin(time * 6) * 0.22;
    ctx.save();
    ctx.strokeStyle = active ? '#19e6ff' : '#ffd25a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, y, 12 * pulse, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#38f6ff';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawCenterEmblem(ctx, cx, cy, r, time, coverage) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(time * (0.25 + coverage * 1.2));
    ctx.shadowColor = 'rgba(255, 198, 56, 0.8)';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#f5b324';
    ctx.strokeStyle = '#6c3b00';
    ctx.lineWidth = 2;
    ctx.beginPath();
    const teeth = 8;
    for (let i = 0; i < teeth * 2; i += 1) {
      const rad = i % 2 === 0 ? r : r * 0.72;
      const a = (i / (teeth * 2)) * Math.PI * 2;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, r * 0.35, 0, Math.PI * 2);
    ctx.fillStyle = '#fff3b0';
    ctx.fill();
    ctx.restore();
  }

  renderHologramPreview(previewCanvas, tracingState = null) {
    if (!previewCanvas) return;
    const ctx = previewCanvas.getContext('2d');
    const w = previewCanvas.width;
    const h = previewCanvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const r = w * 0.37;

    ctx.clearRect(0, 0, w, h);

    // Blueprint grid
    ctx.strokeStyle = 'rgba(56, 246, 255, 0.14)';
    ctx.lineWidth = 1;
    for (let x = 14; x < w; x += 14) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 14; y < h; y += 14) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Target outline
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 246, 255, 0.45)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    this.levelConfig.nodes.forEach((n, idx) => {
      const px = cx + n.x * r;
      const py = cy + n.y * r;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    if (this.levelConfig.closedCircuit) ctx.closePath();
    ctx.stroke();

    // Lit completed segments
    if (tracingState) {
      ctx.shadowColor = '#19e6ff';
      ctx.shadowBlur = 10;
      ctx.strokeStyle = '#9cfcff';
      ctx.lineWidth = 3.2;
      for (let i = 0; i < this.segments.length; i += 1) {
        if (!tracingState.completedSegments[i]) continue;
        const seg = this.segments[i];
        ctx.beginPath();
        ctx.moveTo(cx + seg.a.nx * r, cy + seg.a.ny * r);
        ctx.lineTo(cx + seg.b.nx * r, cy + seg.b.ny * r);
        ctx.stroke();
      }
      const nextNode = this.worldNodes[tracingState.nextTargetNodeIndex];
      if (nextNode) {
        ctx.fillStyle = '#ffd970';
        ctx.beginPath();
        ctx.arc(cx + nextNode.nx * r, cy + nextNode.ny * r, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Center blueprint ring
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(56, 246, 255, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
}
