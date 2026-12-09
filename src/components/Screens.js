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
}
