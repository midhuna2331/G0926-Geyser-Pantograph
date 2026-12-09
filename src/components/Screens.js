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
}
