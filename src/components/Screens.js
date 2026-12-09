import { Icons } from '../utils/Icons.js';
import { LEVELS } from '../game/Levels.js';
import { createGoldButton, createNavyButton } from './Buttons.js';

/**
 * Screen and overlay manager for menus, pause, victory, defeat, settings, and leaderboard.
 */
export class ScreenManager {
  constructor({ menuLayer, levelLayer, modalLayer, onPlay, onHowToPlay, onSettings, onLeaderboard }) {
    this.menuLayer = menuLayer;
    this.levelLayer = levelLayer;
    this.modalLayer = modalLayer;
    this.callbacks = {
      onPlay: onPlay || (() => {}),
      onHowToPlay: onHowToPlay || (() => {}),
      onSettings: onSettings || (() => {}),
      onLeaderboard: onLeaderboard || (() => {}),
    };
  }

  showMainMenu(brandMarkup = '') {
    this.levelLayer?.classList.add('hidden');
    this.modalLayer?.classList.add('hidden');
    this.menuLayer.classList.remove('hidden');

    this.menuLayer.innerHTML = `
      <div class="menu-steam-aura" aria-hidden="true">
        <span class="steam-orb orb-1"></span>
        <span class="steam-orb orb-2"></span>
        <span class="steam-orb orb-3"></span>
      </div>
      <section class="panel-metallic menu-card" aria-label="Main Menu">
        <div class="menu-brand-slot">${brandMarkup}</div>
        <p class="menu-tagline">
          Channel geothermal steam through an articulated brass pantograph and trace ancient cyan blueprints before the geysers erupt.
        </p>
        <div class="menu-actions" id="menu-actions-slot"></div>
      </section>
    `;

    const slot = this.menuLayer.querySelector('#menu-actions-slot');
    const playBtn = createGoldButton({
      id: 'btn-main-play',
      label: 'Play Game',
      icon: Icons.play,
      className: 'pulse-ready',
      onClick: () => this.callbacks.onPlay(),
    });

    const subGrid = document.createElement('div');
    subGrid.className = 'menu-sub-actions';
    subGrid.append(
      createNavyButton({
        id: 'btn-main-howto',
        label: 'How to Play',
        icon: Icons.book,
        onClick: () => this.callbacks.onHowToPlay(),
      }),
      createNavyButton({
        id: 'btn-main-leaderboard',
        label: 'Leaderboard',
        icon: Icons.trophy,
        onClick: () => this.callbacks.onLeaderboard(),
      }),
      createNavyButton({
        id: 'btn-main-settings',
        label: 'Settings',
        icon: Icons.gear,
        onClick: () => this.callbacks.onSettings(),
      }),
    );

    slot.append(playBtn, subGrid);
  }

  hideAllScreens() {
    this.menuLayer?.classList.add('hidden');
    this.levelLayer?.classList.add('hidden');
  }

  closeModal() {
    this.modalLayer?.classList.add('hidden');
    if (this.modalLayer) this.modalLayer.innerHTML = '';
  }

  showPauseModal({ levelName, onResume, onRestart, onMainMenu }) {
    this.modalLayer.classList.remove('hidden');
    this.modalLayer.innerHTML = `
      <div class="panel-metallic modal-dialog modal-pause" role="dialog" aria-modal="true" aria-label="Game Paused">
        <span class="section-eyebrow">WORKSHOP STANDBY</span>
        <h2 class="section-title">Game Paused</h2>
        <p class="modal-subtitle">${levelName || 'Current Expedition'}</p>
        <div class="modal-actions-stack" id="pause-actions-slot"></div>
      </div>
    `;
    const slot = this.modalLayer.querySelector('#pause-actions-slot');
    slot.append(
      createGoldButton({
        id: 'btn-pause-resume',
        label: 'Resume Tracing',
        icon: Icons.play,
        onClick: () => {
          this.closeModal();
          onResume?.();
        },
      }),
      createNavyButton({
        id: 'btn-pause-restart',
        label: 'Restart Level',
        icon: Icons.refresh,
        onClick: () => {
          this.closeModal();
          onRestart?.();
        },
      }),
      createNavyButton({
        id: 'btn-pause-menu',
        label: 'Main Menu',
        onClick: () => {
          this.closeModal();
          onMainMenu?.();
        },
      }),
    );
  }

  showLevelCompleteModal(summary, { hasNextLevel, onNextLevel, onReplay, onMainMenu, onSaveScore }) {
    this.modalLayer.classList.remove('hidden');
    const starsHtml = [1, 2, 3]
      .map(
        (idx) => `
          <span class="victory-star ${idx <= summary.stars ? 'earned' : ''}" style="animation-delay: ${(idx - 1) * 0.16}s">
            ${Icons.star}
          </span>
        `,
      )
      .join('');

    this.modalLayer.innerHTML = `
      <div class="panel-metallic modal-dialog modal-victory" role="dialog" aria-modal="true" aria-label="Level Complete">
        <div class="victory-burst" aria-hidden="true"></div>
        <span class="section-eyebrow">BLUEPRINT CALIBRATED</span>
        <h2 class="section-title victory-title">Level ${summary.levelId} Complete!</h2>
        <p class="modal-subtitle">${summary.levelName}</p>

        <div class="victory-stars-row" aria-label="${summary.stars} of 3 stars">
          ${starsHtml}
        </div>

        <div class="result-stats-grid">
          <div class="result-stat">
            <span class="result-label">Final Score</span>
            <strong class="result-val gold">${summary.score.toLocaleString('en-US')}</strong>
          </div>
          <div class="result-stat">
            <span class="result-label">Accuracy</span>
            <strong class="result-val cyan">${summary.accuracy}%</strong>
          </div>
          <div class="result-stat">
            <span class="result-label">Best Combo</span>
            <strong class="result-val">x${summary.bestCombo}</strong>
          </div>
          <div class="result-stat">
            <span class="result-label">Time Left</span>
            <strong class="result-val cyan">${summary.timeRemaining}s</strong>
          </div>
        </div>

        <div class="save-score-row" id="victory-save-row">
          <input type="text" id="input-player-name" class="fantasy-input" maxlength="16" placeholder="Engineer Callsign" value="Artificer" aria-label="Engineer Callsign" />
          <button type="button" id="btn-save-leaderboard" class="btn-navy">Save Score</button>
        </div>

        <div class="modal-actions-row" id="victory-actions-slot"></div>
      </div>
    `;

    const saveBtn = this.modalLayer.querySelector('#btn-save-leaderboard');
    const nameInput = this.modalLayer.querySelector('#input-player-name');
    saveBtn.addEventListener('click', () => {
      const name = (nameInput.value || 'Artificer').trim();
      onSaveScore?.(name, summary);
      saveBtn.textContent = 'Saved!';
      saveBtn.disabled = true;
    });

    const slot = this.modalLayer.querySelector('#victory-actions-slot');
    if (hasNextLevel) {
      slot.appendChild(
        createGoldButton({
          id: 'btn-victory-next',
          label: 'Next Level',
          icon: Icons.play,
          onClick: () => {
            this.closeModal();
            onNextLevel?.();
          },
        }),
      );
    } else {
      slot.appendChild(
        createGoldButton({
          id: 'btn-victory-replay',
          label: 'Play Again',
          icon: Icons.refresh,
          onClick: () => {
            this.closeModal();
            onReplay?.();
          },
        }),
      );
    }

    slot.appendChild(
      createNavyButton({
        id: 'btn-victory-menu',
        label: 'Main Menu',
        onClick: () => {
          this.closeModal();
          onMainMenu?.();
        },
      }),
    );
  }

  showGameOverModal(summary, { onRetry, onMainMenu }) {
    this.modalLayer.classList.remove('hidden');
    this.modalLayer.innerHTML = `
      <div class="panel-metallic modal-dialog modal-defeat" role="dialog" aria-modal="true" aria-label="Game Over">
        <span class="section-eyebrow defeat-eyebrow">PRESSURE OVERLOAD</span>
        <h2 class="section-title defeat-title">Game Over</h2>
        <p class="modal-subtitle">${summary.reason || 'The countdown expired before the blueprint was sealed.'}</p>

        <div class="result-stats-grid">
          <div class="result-stat">
            <span class="result-label">Final Score</span>
            <strong class="result-val gold">${summary.score.toLocaleString('en-US')}</strong>
          </div>
          <div class="result-stat">
            <span class="result-label">Progress</span>
            <strong class="result-val cyan">${summary.coverage}%</strong>
          </div>
          <div class="result-stat">
            <span class="result-label">Accuracy</span>
            <strong class="result-val">${summary.accuracy}%</strong>
          </div>
          <div class="result-stat">
            <span class="result-label">Best Combo</span>
            <strong class="result-val">x${summary.bestCombo}</strong>
          </div>
        </div>

        <div class="modal-actions-row" id="defeat-actions-slot"></div>
      </div>
    `;

    const slot = this.modalLayer.querySelector('#defeat-actions-slot');
    slot.append(
      createGoldButton({
        id: 'btn-defeat-retry',
        label: 'Retry Level',
        icon: Icons.refresh,
        onClick: () => {
          this.closeModal();
          onRetry?.();
        },
      }),
      createNavyButton({
        id: 'btn-defeat-menu',
        label: 'Main Menu',
        onClick: () => {
          this.closeModal();
          onMainMenu?.();
        },
      }),
    );
  }

  showLeaderboardModal(entries = [], { onClear, onClose }) {
    this.modalLayer.classList.remove('hidden');
    let filter = 'all';

    const renderList = () => {
      const filtered = entries
        .filter((e) => filter === 'all' || Number(e.levelId) === Number(filter))
        .slice(0, 10);

      const listBody = this.modalLayer.querySelector('#leaderboard-rows');
      if (!listBody) return;
      if (filtered.length === 0) {
        listBody.innerHTML = `<div class="lb-empty">No expedition records yet. Complete a blueprint to claim the top rank!</div>`;
        return;
      }

      listBody.innerHTML = filtered
        .map(
          (entry, idx) => `
          <div class="lb-row ${idx === 0 ? 'lb-top' : ''}">
            <span class="lb-rank">#${idx + 1}</span>
            <div class="lb-player">
              <strong>${this.escapeHtml(entry.name || 'Artificer')}</strong>
              <small>Level ${entry.levelId} &bull; ${entry.accuracy}% acc</small>
            </div>
            <div class="lb-stars">${[1, 2, 3].map((s) => `<span class="star-pip ${s <= entry.stars ? 'earned' : ''}">${Icons.star}</span>`).join('')}</div>
            <span class="lb-score">${Number(entry.score).toLocaleString('en-US')}</span>
          </div>
        `,
        )
        .join('');
    };

    this.modalLayer.innerHTML = `
      <div class="panel-metallic modal-dialog modal-wide" role="dialog" aria-modal="true" aria-label="Leaderboard">
        <span class="section-eyebrow">HALL OF ARTIFICERS</span>
        <h2 class="section-title">Local Leaderboard</h2>

        <div class="lb-filters">
          <button type="button" class="btn-navy lb-filter active" data-filter="all">All Levels</button>
          <select id="lb-level-select" class="fantasy-input lb-level-select" aria-label="Filter by level">
            <option value="all">Filter: All 10 Levels</option>
            ${LEVELS.map((lvl) => `<option value="${lvl.id}">Level ${lvl.id}: ${lvl.name}</option>`).join('')}
          </select>
        </div>

        <div class="lb-list" id="leaderboard-rows"></div>

        <div class="modal-actions-row" id="lb-actions-slot"></div>
      </div>
    `;

    renderList();

    const allBtn = this.modalLayer.querySelector('.lb-filter');
    const levelSelect = this.modalLayer.querySelector('#lb-level-select');
    allBtn.addEventListener('click', () => {
      allBtn.classList.add('active');
      levelSelect.value = 'all';
      filter = 'all';
      renderList();
    });
    levelSelect.addEventListener('change', () => {
      filter = levelSelect.value;
      allBtn.classList.toggle('active', filter === 'all');
      renderList();
    });

    const slot = this.modalLayer.querySelector('#lb-actions-slot');
    slot.append(
      createNavyButton({
        id: 'btn-lb-clear',
        label: 'Clear Records',
        onClick: () => {
          entries = [];
          onClear?.();
          renderList();
        },
      }),
      createGoldButton({
        id: 'btn-lb-close',
        label: 'Close',
        onClick: () => {
          this.closeModal();
          onClose?.();
        },
      }),
    );
  }

  escapeHtml(text) {
    return String(text)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  }

  showSettingsModal(currentSettings, { onChange, onResetProgress, onClose }) {
    this.modalLayer.classList.remove('hidden');
    const state = { ...currentSettings };

    this.modalLayer.innerHTML = `
      <div class="panel-metallic modal-dialog" role="dialog" aria-modal="true" aria-label="Settings">
        <span class="section-eyebrow">WORKSHOP CALIBRATION</span>
        <h2 class="section-title">Settings</h2>

        <div class="settings-list">
          <label class="setting-row">
            <span>Mute All Audio</span>
            <input type="checkbox" id="set-muted" ${state.muted ? 'checked' : ''} />
          </label>

          <label class="setting-row">
            <span>SFX Volume (<strong id="set-sfx-pct">${Math.round(state.sfxVolume * 100)}%</strong>)</span>
            <input type="range" id="set-sfx" min="0" max="100" value="${Math.round(state.sfxVolume * 100)}" />
          </label>

          <label class="setting-row">
            <span>Music Volume (<strong id="set-music-pct">${Math.round(state.musicVolume * 100)}%</strong>)</span>
            <input type="range" id="set-music" min="0" max="100" value="${Math.round(state.musicVolume * 100)}" />
          </label>

          <label class="setting-row">
            <span>Hover-Trace Assist (No Hold Required)</span>
            <input type="checkbox" id="set-hover" ${state.hoverAssist ? 'checked' : ''} />
          </label>
        </div>

        <div class="modal-actions-row" id="settings-actions-slot"></div>
      </div>
    `;

    const mutedEl = this.modalLayer.querySelector('#set-muted');
    const sfxEl = this.modalLayer.querySelector('#set-sfx');
    const musicEl = this.modalLayer.querySelector('#set-music');
    const hoverEl = this.modalLayer.querySelector('#set-hover');

    const emit = () => {
      state.muted = mutedEl.checked;
      state.sfxVolume = Number(sfxEl.value) / 100;
      state.musicVolume = Number(musicEl.value) / 100;
      state.hoverAssist = hoverEl.checked;
      this.modalLayer.querySelector('#set-sfx-pct').textContent = `${sfxEl.value}%`;
      this.modalLayer.querySelector('#set-music-pct').textContent = `${musicEl.value}%`;
      onChange?.({ ...state });
    };

    [mutedEl, sfxEl, musicEl, hoverEl].forEach((el) => el.addEventListener('input', emit));

    const slot = this.modalLayer.querySelector('#settings-actions-slot');
    slot.append(
      createNavyButton({
        id: 'btn-settings-reset-data',
        label: 'Reset Saved Data',
        onClick: () => {
          onResetProgress?.();
          const btn = this.modalLayer.querySelector('#btn-settings-reset-data span:last-child');
          if (btn) btn.textContent = 'Progress Cleared';
        },
      }),
      createGoldButton({
        id: 'btn-settings-close',
        label: 'Done',
        onClick: () => {
          this.closeModal();
          onClose?.();
        },
      }),
    );
  }

  showHowToPlayModal(onClose) {
    this.modalLayer.classList.remove('hidden');
    this.modalLayer.innerHTML = `
      <div class="panel-metallic modal-dialog modal-wide" role="dialog" aria-modal="true" aria-label="How to Play">
        <span class="section-eyebrow">ARTIFICER FIELD MANUAL</span>
        <h2 class="section-title">How to Play</h2>
        <div class="howto-grid">
          <div class="howto-item">
            <strong>1. Guide the Pantograph</strong>
            <p>Hold and drag your mouse across the stone tracing slab, or use <kbd>WASD</kbd> / <kbd>Arrow Keys</kbd> (hold <kbd>Shift</kbd> for turbo) to steer the glowing cyan nozzle.</p>
          </div>
          <div class="howto-item">
            <strong>2. Complete Clean Passes</strong>
            <p>Follow the dashed blueprint lines from node to node. Clean, accurate passes boost your <strong>Combo Multiplier</strong> and award <strong>+10s Bonus Time</strong>!</p>
          </div>
          <div class="howto-item">
            <strong>3. Dodge Steam Eruptions</strong>
            <p>Watch the <strong>Steam Pressure</strong> gauge. When an orange warning ring appears on the board, steer clear before the geyser erupts—getting hit breaks your combo.</p>
          </div>
          <div class="howto-item">
            <strong>4. Seal the Blueprint</strong>
            <p>Once coverage reaches the threshold, click <strong>Complete the Shape</strong> (or press <kbd>Enter</kbd>) before time runs out to earn up to 3 Stars. Press <kbd>R</kbd> anytime to reset your trace.</p>
          </div>
        </div>
        <div class="modal-actions-row" id="howto-actions-slot"></div>
      </div>
    `;

    this.modalLayer.querySelector('#howto-actions-slot').appendChild(
      createGoldButton({
        id: 'btn-howto-close',
        label: 'Got It',
        onClick: () => {
          this.closeModal();
          onClose?.();
        },
      }),
    );
  }
}
