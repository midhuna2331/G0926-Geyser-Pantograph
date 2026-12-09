import { Icons } from '../utils/Icons.js';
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
          <button type="button" class="btn-navy lb-filter" data-filter="1">Level 1</button>
          <button type="button" class="btn-navy lb-filter" data-filter="2">Level 2</button>
        </div>

        <div class="lb-list" id="leaderboard-rows"></div>

        <div class="modal-actions-row" id="lb-actions-slot"></div>
      </div>
    `;

    renderList();

    this.modalLayer.querySelectorAll('.lb-filter').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.modalLayer.querySelectorAll('.lb-filter').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        filter = btn.dataset.filter;
        renderList();
      });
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
}
