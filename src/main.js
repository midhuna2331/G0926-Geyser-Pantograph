import './styles/main.css';
import './styles/menu.css';
import './styles/game.css';
import { ScreenManager } from './components/Screens.js';
import { LevelSelector } from './components/LevelSelector.js';
import { renderBrandBadge } from './utils/Icons.js';

/**
 * Bootstrap responsive game viewport container and layers.
 */
export function createAppShell(root) {
  root.innerHTML = `
    <div class="game-shell" id="game-shell">
      <canvas id="bg-canvas" aria-hidden="true"></canvas>
      <canvas id="game-canvas" aria-label="Geyser Pantograph tracing board"></canvas>
      <div id="hud-layer" class="gameplay-hud hidden"></div>
      <div id="menu-layer" class="screen-layer"></div>
      <div id="level-layer" class="screen-layer hidden"></div>
      <div id="modal-layer" class="modal-backdrop hidden"></div>
    </div>
  `;
  return {
    shell: root.querySelector('#game-shell'),
    bgCanvas: root.querySelector('#bg-canvas'),
    gameCanvas: root.querySelector('#game-canvas'),
    hudLayer: root.querySelector('#hud-layer'),
    menuLayer: root.querySelector('#menu-layer'),
    levelLayer: root.querySelector('#level-layer'),
    modalLayer: root.querySelector('#modal-layer'),
  };
}

if (typeof document !== 'undefined') {
  const root = document.getElementById('app');
  if (root) {
    const shell = createAppShell(root);
    let levelSelector = null;
    const screens = new ScreenManager({
      ...shell,
      onPlay: () => {
        screens.hideAllScreens();
        levelSelector.render();
      },
    });
    levelSelector = new LevelSelector({
      levelLayer: shell.levelLayer,
      onBack: () => {
        levelSelector.hide();
        screens.showMainMenu(renderBrandBadge('hero'));
      },
      onSelectLevel: (levelId) => {
        shell.levelLayer.dataset.selectedLevel = String(levelId);
      },
    });
    screens.showMainMenu(renderBrandBadge('hero'));
  }
}
