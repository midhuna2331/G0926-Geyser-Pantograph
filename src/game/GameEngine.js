import { getLevelById } from './Levels.js';
import { Blueprint } from './Blueprint.js';
import { Pantograph } from './Pantograph.js';
import { Tracing } from './Tracing.js';
import { Timer } from './Timer.js';
import { Score } from './Score.js';
import { SteamPressure } from './SteamPressure.js';
import { Particles } from './Particles.js';

/**
 * Main game loop and gameplay coordinator for G0926 – Geyser Pantograph.
 */
export class GameEngine {
  constructor({ gameCanvas, hud, environment, audio, storage, onLevelComplete, onGameOver, onExitToMenu }) {
    this.canvas = gameCanvas;
    this.ctx = gameCanvas.getContext('2d');
    this.hud = hud;
    this.environment = environment;
    this.audio = audio;
    this.storage = storage;
    this.callbacks = {
      onLevelComplete: onLevelComplete || (() => {}),
      onGameOver: onGameOver || (() => {}),
      onExitToMenu: onExitToMenu || (() => {}),
      onPauseChange: null,
    };

    this.level = getLevelById(1);
    this.blueprint = new Blueprint(this.level);
    this.pantograph = new Pantograph();
    this.tracing = new Tracing(this.blueprint, this.level);
    this.timer = new Timer(this.level.timeLimit);
    this.score = new Score();
    this.steam = new SteamPressure(this.level);
    this.particles = new Particles();

    this.running = false;
    this.paused = false;
    this.time = 0;
    this.pointerDown = false;
    this.hoverAssist = false;
    this.rafId = null;
    this.lastFrameTime = 0;

    this.width = 1280;
    this.height = 720;
    this.keysDown = new Set();
    this.keyboardSpeed = 285;

    this.bindPointerEvents();
    this.bindKeyboardEvents();
  }

  bindKeyboardEvents() {
    this._onKeyDown = (e) => {
      if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
      const key = e.key.toLowerCase();

      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
        if (this.running) e.preventDefault();
      }

      if (key === 'r' && this.running && !this.paused) {
        this.resetTrace();
        return;
      }

      if ((key === 'p' || key === 'escape') && this.running) {
        this.togglePause?.();
        return;
      }

      if (key === 'enter' && this.running && !this.paused) {
        this.attemptCompleteShape?.();
        return;
      }

      this.keysDown.add(key);
    };

    this._onKeyUp = (e) => {
      this.keysDown.delete(e.key.toLowerCase());
    };

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
  }

  handleKeyboardMovement(dt) {
    if (!this.running || this.paused) return false;
    let dx = 0;
    let dy = 0;
    if (this.keysDown.has('arrowleft') || this.keysDown.has('a')) dx -= 1;
    if (this.keysDown.has('arrowright') || this.keysDown.has('d')) dx += 1;
    if (this.keysDown.has('arrowup') || this.keysDown.has('w')) dy -= 1;
    if (this.keysDown.has('arrowdown') || this.keysDown.has('s')) dy += 1;

    if (dx === 0 && dy === 0) return false;

    const len = Math.hypot(dx, dy);
    const speed = this.keysDown.has('shift') ? this.keyboardSpeed * 1.45 : this.keyboardSpeed;
    this.pantograph.moveBy((dx / len) * speed * dt, (dy / len) * speed * dt);
    this.pantograph.active = true;
    this.onStylusMoved(this.pantograph.x, this.pantograph.y, true);
    return true;
  }

  bindPointerEvents() {
    const getPos = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    };

    this._onPointerDown = (e) => {
      if (!this.running || this.paused) return;
      this.pointerDown = true;
      this.pantograph.active = true;
      this.canvas.setPointerCapture?.(e.pointerId);
      const pos = getPos(e);
      this.pantograph.setTarget(pos.x, pos.y);
      this.onStylusMoved(pos.x, pos.y, true);
    };

    this._onPointerMove = (e) => {
      if (!this.running || this.paused) return;
      const pos = getPos(e);
      if (this.pointerDown || this.hoverAssist) {
        this.pantograph.active = true;
        this.pantograph.setTarget(pos.x, pos.y);
        this.onStylusMoved(pos.x, pos.y, true);
      } else {
        // Gentle idle tracking when cursor hovers near board without dragging
        this.pantograph.active = false;
      }
    };

    this._onPointerUp = (e) => {
      this.pointerDown = false;
      if (!this.hoverAssist) {
        this.pantograph.active = false;
      }
      this.canvas.releasePointerCapture?.(e.pointerId);
    };

    this.canvas.addEventListener('pointerdown', this._onPointerDown);
    this.canvas.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerUp);
  }

  onStylusMoved(x, y, isTracing) {
    if (!isTracing || !this.tracing) return;
    const result = this.tracing.evaluateSample(x, y);
    this.hud.updateTracingDisplay(this.tracing, this.level.minCompletionCoverage);
    this.blueprint.renderHologramPreview(this.hud.els.blueprintCanvas, this.tracing);

    if (result.sampleAcc !== undefined && Math.random() < 0.35) {
      this.particles.emitSparks(x, y, this.tracing.onTrack ? '#47f7ff' : '#ff7b47', 2);
    }

    if (result.nodeCaptured) {
      const nodePoints = this.score.addPoints(this.level.id === 2 ? 45 : 35);
      this.hud.updateScoreDisplay(this.score);
      this.audio?.playNodeCapture?.(this.score.combo);
      this.particles.emitNodeBurst(x, y, false);
      this.particles.addPopup(x, y - 16, `+${nodePoints}`, '#7cfaff');
      this.updateGuidedObjective();
    }

    if (result.passEvent) {
      const passRes = this.score.recordPassResult({
        clean: result.passEvent.clean,
        basePoints: this.level.id === 2 ? 180 : 140,
      });
      this.hud.updateScoreDisplay(this.score);
      this.hud.updateComboDisplay(this.score, passRes.clean);

      if (passRes.clean) {
        this.timer.addBonus(10);
        this.hud.updateTimerDisplay(this.timer);
        this.hud.flashTimeBonus(10);
        this.audio?.playCleanPass?.();
        this.particles.emitNodeBurst(x, y, true);
        this.particles.addPopup(x, y - 34, `+10s  COMBO x${passRes.combo}!`, '#ffe066');
        this.hud.setToast(`Clean Pass! +10s & +${passRes.gained} pts (x${passRes.combo})`, 'gold');
      } else {
        this.particles.addPopup(x, y - 24, 'Combo Reset', '#ff7b7b');
        this.hud.setToast('Pass imprecise — Combo reset to x1', 'danger');
      }
    }

    if (result.nodeCaptured && this.tracing.isShapeReady()) {
      this.hud.setToast('Blueprint ready! Click "Complete the Shape"!', 'gold');
    }
  }

  attemptCompleteShape() {
    if (!this.running || this.paused) return;
    const validation = this.tracing.validateCompletion();
    if (!validation.valid) {
      this.hud.setToast(
        `Trace ${validation.requiredPercent}% first (currently ${validation.coveragePercent}%)`,
        'danger',
      );
      this.audio?.playError?.();
      return;
    }

    const bonuses = this.score.applyCompletionBonus({
      accuracy: validation.accuracy,
      timeRemaining: this.timer.remaining,
      levelId: this.level.id,
    });
    this.hud.updateScoreDisplay(this.score);

    const stars = Score.calculateStars({
      score: this.score.value,
      accuracy: validation.accuracy,
      bestCombo: this.score.bestCombo,
      levelConfig: this.level,
    });

    this.running = false;
    cancelAnimationFrame(this.rafId);
    this.audio?.playVictory?.();
    const summary = {
      levelId: this.level.id,
      levelName: this.level.name,
      score: this.score.value,
      stars,
      accuracy: validation.accuracy,
      coverage: validation.coveragePercent,
      bestCombo: this.score.bestCombo,
      cleanPasses: this.score.cleanPasses,
      timeRemaining: Math.ceil(this.timer.remaining),
      bonuses,
    };
    this.callbacks.onLevelComplete(summary);
  }

  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = parent.clientWidth;
    this.height = parent.clientHeight;
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    this.blueprint.updateLayout(this.width, this.height);
    this.pantograph.configureForBoard(this.blueprint.boardRect, this.width, this.height);
    const clamped = this.pantograph.clampToBounds(this.pantograph.x, this.pantograph.y);
    this.pantograph.x = clamped.x;
    this.pantograph.y = clamped.y;
    this.pantograph.targetX = clamped.x;
    this.pantograph.targetY = clamped.y;
  }

  startLevel(levelId) {
    this.level = getLevelById(levelId);
    this.environment?.setTheme(this.level.id);
    this.blueprint = new Blueprint(this.level);
    this.timer.reset(this.level.timeLimit);
    this.score.reset();
    this.steam.reset(this.level);
    this.particles.clear();
    this.keysDown.clear();
    this.pointerDown = false;
    this.pantograph.active = false;

    this.resize();
    this.tracing = new Tracing(this.blueprint, this.level);
    if (this.blueprint.worldNodes.length > 0) {
      const startNode = this.blueprint.worldNodes[0];
      this.pantograph.snapTo(startNode.x, startNode.y);
    }

    this.hud.render(this.level);
    this.hud.updateTimerDisplay(this.timer);
    this.hud.updateScoreDisplay(this.score);
    this.hud.updateComboDisplay(this.score);
    this.hud.updateTracingDisplay(this.tracing, this.level.minCompletionCoverage);
    this.hud.updateSteamDisplay(this.steam);
    this.blueprint.renderHologramPreview(this.hud.els.blueprintCanvas, this.tracing);
    this.updateGuidedObjective();

    this.paused = false;
    this.running = true;
    this.lastFrameTime = performance.now();
    cancelAnimationFrame(this.rafId);
    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  updateGuidedObjective() {
    if (!this.hud?.els?.guideText) return;
    if (this.tracing?.isShapeReady()) {
      this.hud.els.guideText.textContent =
        'Circuit threshold reached! Click "Complete the Shape" or press Enter!';
      return;
    }
    if (this.level.guideSteps && this.tracing) {
      const seg = this.blueprint.segments[this.tracing.currentSegmentIndex];
      const passIdx = seg ? seg.passIndex : 0;
      const stepText = this.level.guideSteps[passIdx] || this.level.guideHint;
      this.hud.els.guideText.textContent = stepText;
    }
  }

  stop() {
    this.running = false;
    this.paused = false;
    cancelAnimationFrame(this.rafId);
    this.ctx.clearRect(0, 0, this.width, this.height);
    this.hud.hide();
  }

  pause() {
    if (!this.running || this.paused) return;
    this.paused = true;
    this.pointerDown = false;
    this.pantograph.active = false;
    this.keysDown.clear();
    this.callbacks.onPauseChange?.(true);
  }

  resume() {
    if (!this.running || !this.paused) return;
    this.paused = false;
    this.lastFrameTime = performance.now();
    this.callbacks.onPauseChange?.(false);
  }

  togglePause() {
    if (this.paused) this.resume();
    else this.pause();
  }

  resetTrace() {
    if (!this.running) return;
    this.tracing.reset();
    if (this.blueprint.worldNodes.length > 0) {
      const startNode = this.blueprint.worldNodes[0];
      this.pantograph.snapTo(startNode.x, startNode.y);
    }
    this.hud.updateTracingDisplay(this.tracing, this.level.minCompletionCoverage);
    this.blueprint.renderHologramPreview(this.hud.els.blueprintCanvas, this.tracing);
    this.hud.setToast('Trace reset to start node', 'cyan');
  }

  loop(now) {
    if (!this.running) return;
    const dt = Math.min((now - this.lastFrameTime) / 1000, 0.05);
    this.lastFrameTime = now;

    if (!this.paused) {
      this.update(dt);
    }
    this.render();
    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  update(dt) {
    this.time += dt;
    this.handleKeyboardMovement(dt);
    this.pantograph.update(dt);
    this.particles.update(dt);

    const expired = this.timer.update(dt);
    this.hud.updateTimerDisplay(this.timer);
    if (expired) {
      this.triggerGameOver('Time Expired! The geothermal shift ended.');
      return;
    }

    const steamTick = this.steam.update(
      dt,
      this.pantograph.active,
      this.blueprint.boardRect,
      this.blueprint.worldNodes,
    );
    this.hud.updateSteamDisplay(this.steam);

    if (steamTick.event === 'warning_started') {
      this.hud.setToast('Steam Surge Incoming! Watch the warning ring!', 'danger');
      this.audio?.playSteamWarning?.();
    } else if (steamTick.event === 'erupted') {
      this.audio?.playSteamEruption?.();
    }

    if (this.steam.checkStylusCollision(this.pantograph.x, this.pantograph.y)) {
      this.pantograph.triggerScorch();
      this.tracing.markScorched();
      const broke = this.score.breakCombo();
      this.hud.updateComboDisplay(this.score);
      this.audio?.playSteamHit?.();
      this.particles.emitSteamPuff(this.pantograph.x, this.pantograph.y);
      this.particles.addPopup(this.pantograph.x, this.pantograph.y - 24, 'STEAM HIT!', '#ff725e');
      this.hud.setToast(
        broke ? 'Hit by Steam Eruption! Combo broken!' : 'Steam Eruption Hazard! Pull back!',
        'danger',
      );
    }
  }

  triggerGameOver(reason = 'Time Expired!') {
    if (!this.running) return;
    this.running = false;
    cancelAnimationFrame(this.rafId);
    this.audio?.playDefeat?.();
    this.callbacks.onGameOver({
      levelId: this.level.id,
      levelName: this.level.name,
      score: this.score.value,
      accuracy: this.tracing?.accuracy ?? 0,
      coverage: this.tracing?.getCoveragePercent() ?? 0,
      bestCombo: this.score.bestCombo,
      reason,
    });
  }

  render() {
    this.ctx.clearRect(0, 0, this.width, this.height);
    this.blueprint.renderBoard(this.ctx, this.tracing, this.time);
    this.steam.render(this.ctx, this.time);
    this.pantograph.render(this.ctx, this.time);
    this.particles.render(this.ctx);
  }
}
