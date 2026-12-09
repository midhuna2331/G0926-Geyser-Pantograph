import { Icons, renderBrandBadge } from '../utils/Icons.js';
import { createCircleIconButton, createGoldButton } from './Buttons.js';

/**
 * Gameplay HUD controller matching the Geyser Pantograph UI reference.
 */
export class HUD {
  constructor({ hudLayer, onPause, onSettings, onReset, onComplete }) {
    this.hudLayer = hudLayer;
    this.callbacks = {
      onPause: onPause || (() => {}),
      onSettings: onSettings || (() => {}),
      onReset: onReset || (() => {}),
      onComplete: onComplete || (() => {}),
    };
    this.els = {};
  }

  render(level) {
    this.hudLayer.classList.remove('hidden');
    this.hudLayer.innerHTML = `
      <div class="hud-top-row">
        <div class="hud-brand-wrap">${renderBrandBadge('hud')}</div>

        <div class="hud-stats-cluster">
          <div class="hud-stat-pill panel-metallic" id="hud-score-pill">
            <span class="stat-icon stat-star">${Icons.star}</span>
            <div class="stat-meta">
              <span class="stat-label">Score</span>
              <span class="stat-value" id="hud-score-value">0</span>
            </div>
          </div>

          <div class="hud-stat-pill panel-metallic" id="hud-timer-pill">
            <span class="stat-icon stat-hourglass">${Icons.hourglass}</span>
            <div class="stat-meta">
              <span class="stat-label">Time</span>
              <span class="stat-value stat-time" id="hud-timer-value">01:15</span>
            </div>
          </div>

          <div class="hud-combo-badge" id="hud-combo-badge">
            <div class="combo-ring"></div>
            <span class="combo-label">Combo</span>
            <span class="combo-value" id="hud-combo-value">x1</span>
          </div>
        </div>

        <div class="hud-top-actions" id="hud-top-actions"></div>
      </div>

      <div class="hud-middle-row">
        <aside class="blueprint-panel panel-blueprint" aria-label="Blueprint Preview">
          <div class="blueprint-title">Blueprint</div>
          <canvas id="blueprint-preview-canvas" width="168" height="168"></canvas>
          <div class="blueprint-readout">
            <span>Progress: <strong id="hud-progress-value">0%</strong></span>
            <span>Accuracy: <strong id="hud-accuracy-value">100%</strong></span>
          </div>
        </aside>

        <aside class="level-info-panel panel-metallic" aria-label="Level Information">
          <div class="level-info-head">
            <span class="level-info-icon">${Icons.mountain}</span>
            <span class="level-info-title" id="hud-level-code">${level.code}</span>
          </div>
          <div class="level-info-name" id="hud-level-name">${level.name}</div>
          <div class="level-objective">
            <span class="obj-icon">${Icons.target}</span>
            <p id="hud-guide-text">${level.guideHint}</p>
          </div>
          <div class="level-features-box">
            <div class="features-heading">Features:</div>
            <div class="feature-row">
              <span class="feat-icon feat-cyan">${Icons.clock}</span>
              <span>+10s for Perfect Trace</span>
            </div>
            <div class="feature-row">
              <span class="feat-icon feat-gold">${Icons.star}</span>
              <span>Avoid Steam Eruptions</span>
            </div>
          </div>
          <div class="hud-status-toast" id="hud-status-toast"></div>
        </aside>
      </div>

      <div class="hud-bottom-row">
        <div class="steam-gauge-wrap">
          <div class="steam-dial" aria-label="Steam Pressure Gauge">
            <svg viewBox="0 0 100 100" class="steam-dial-svg">
              <circle cx="50" cy="50" r="45" fill="#0d1e3a" stroke="#e4a938" stroke-width="5"/>
              <path d="M 18 66 A 36 36 0 0 1 32 22" fill="none" stroke="#2be89c" stroke-width="10" stroke-linecap="butt"/>
              <path d="M 32 22 A 36 36 0 0 1 68 22" fill="none" stroke="#ffbe2e" stroke-width="10" stroke-linecap="butt"/>
              <path d="M 68 22 A 36 36 0 0 1 82 66" fill="none" stroke="#ff4646" stroke-width="10" stroke-linecap="butt"/>
              <g id="steam-needle-group" transform="rotate(-115 50 50)">
                <polygon points="48,50 52,50 50,15" fill="#fff5d6" stroke="#421c00" stroke-width="1"/>
                <circle cx="50" cy="50" r="7" fill="#f5b324" stroke="#5c2d00" stroke-width="2"/>
              </g>
              <path d="M37 78c-4 0-7-2.5-7-6 0-3 2.5-5.5 5.5-5.8C37 62.5 41 60 45.5 60c4.8 0 8.5 3 9.5 6.8 3 .3 5.5 2.7 5.5 5.6 0 3.2-2.7 5.6-6 5.6H37z" fill="#e8f6ff"/>
            </svg>
          </div>
          <div class="steam-bar-panel panel-metallic">
            <div class="steam-bar-label">
              <span>Steam Pressure</span>
              <span id="hud-pressure-pct">0%</span>
            </div>
            <div class="steam-bar-track">
              <div class="steam-bar-fill" id="hud-pressure-fill" style="width: 0%"></div>
            </div>
          </div>
        </div>

        <div class="controls-pill panel-metallic interactive">
          <span class="ctrl-hint">
            <span class="ctrl-mouse-icon">${Icons.mouse}</span>
            <span>Drag / Arrows to Move</span>
          </span>
          <span class="ctrl-divider"></span>
          <button type="button" class="ctrl-reset-btn" id="btn-hud-reset" title="Reset Trace (R)">
            <kbd>R</kbd>
            <span>Reset</span>
          </button>
        </div>

        <div class="hud-complete-wrap" id="hud-complete-slot"></div>
      </div>
    `;

    const topActions = this.hudLayer.querySelector('#hud-top-actions');
    topActions.append(
      createCircleIconButton({
        id: 'btn-hud-pause',
        icon: Icons.pause,
        title: 'Pause Game (P)',
        onClick: () => this.callbacks.onPause(),
      }),
      createCircleIconButton({
        id: 'btn-hud-settings',
        icon: Icons.gear,
        title: 'Settings',
        onClick: () => this.callbacks.onSettings(),
      }),
    );

    const completeSlot = this.hudLayer.querySelector('#hud-complete-slot');
    const completeBtn = createGoldButton({
      id: 'btn-complete-shape',
      label: 'Complete the Shape',
      icon: Icons.star,
      className: 'complete-shape-btn',
      onClick: () => this.callbacks.onComplete(),
    });
    completeSlot.appendChild(completeBtn);

    const resetBtn = this.hudLayer.querySelector('#btn-hud-reset');
    resetBtn.addEventListener('click', () => this.callbacks.onReset());

    this.els = {
      scoreValue: this.hudLayer.querySelector('#hud-score-value'),
      timerValue: this.hudLayer.querySelector('#hud-timer-value'),
      timerPill: this.hudLayer.querySelector('#hud-timer-pill'),
      comboBadge: this.hudLayer.querySelector('#hud-combo-badge'),
      comboValue: this.hudLayer.querySelector('#hud-combo-value'),
      progressValue: this.hudLayer.querySelector('#hud-progress-value'),
      accuracyValue: this.hudLayer.querySelector('#hud-accuracy-value'),
      guideText: this.hudLayer.querySelector('#hud-guide-text'),
      statusToast: this.hudLayer.querySelector('#hud-status-toast'),
      needleGroup: this.hudLayer.querySelector('#steam-needle-group'),
      pressurePct: this.hudLayer.querySelector('#hud-pressure-pct'),
      pressureFill: this.hudLayer.querySelector('#hud-pressure-fill'),
      blueprintCanvas: this.hudLayer.querySelector('#blueprint-preview-canvas'),
      completeBtn,
    };
  }

  hide() {
    this.hudLayer.classList.add('hidden');
  }

  updateTimerDisplay(timer) {
    if (!this.els.timerValue) return;
    this.els.timerValue.textContent = timer.format();
    this.els.timerPill?.classList.toggle('timer-urgent', timer.isUrgent());
  }

  flashTimeBonus(seconds = 10) {
    if (!this.els.timerPill) return;
    this.els.timerPill.classList.add('timer-bonus-flash');
    this.setToast(`+${seconds}s Bonus Time!`, 'cyan');
    setTimeout(() => this.els.timerPill?.classList.remove('timer-bonus-flash'), 500);
  }

  updateScoreDisplay(score) {
    if (!this.els.scoreValue) return;
    this.els.scoreValue.textContent = score.getFormatted();
  }

  updateComboDisplay(score, animate = false) {
    if (!this.els.comboValue) return;
    this.els.comboValue.textContent = `x${score.combo}`;
    if (animate && this.els.comboBadge) {
      this.els.comboBadge.classList.remove('combo-pop');
      void this.els.comboBadge.offsetWidth;
      this.els.comboBadge.classList.add('combo-pop');
      setTimeout(() => this.els.comboBadge?.classList.remove('combo-pop'), 240);
    }
  }

  updateTracingDisplay(tracing, minCoverage = 0.85) {
    if (this.els.progressValue) {
      this.els.progressValue.textContent = `${tracing.getCoveragePercent()}%`;
    }
    if (this.els.accuracyValue) {
      this.els.accuracyValue.textContent = `${tracing.accuracy}%`;
    }
    if (this.els.completeBtn) {
      this.els.completeBtn.classList.toggle('pulse-ready', tracing.coverage >= minCoverage);
    }
  }

  updateSteamDisplay(steamPressure) {
    const ratio = steamPressure.getRatio();
    const pct = steamPressure.getPercent();
    if (this.els.pressurePct) {
      this.els.pressurePct.textContent = `${pct}%`;
    }
    if (this.els.pressureFill) {
      this.els.pressureFill.style.width = `${pct}%`;
    }
    if (this.els.needleGroup) {
      // Needle sweeps from -120 deg (0%) to +120 deg (100%)
      const angle = -120 + ratio * 240;
      this.els.needleGroup.setAttribute('transform', `rotate(${angle.toFixed(1)} 50 50)`);
    }
  }

  setToast(message, tone = 'cyan') {
    if (!this.els.statusToast) return;
    this.els.statusToast.textContent = message;
    this.els.statusToast.className = `hud-status-toast visible tone-${tone}`;
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      if (this.els.statusToast) {
        this.els.statusToast.classList.remove('visible');
      }
    }, 2200);
  }
}
