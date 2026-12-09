import './styles/main.css';
import './styles/menu.css';
import './styles/game.css';
import { LEVELS } from './game/Levels.js';
import { ScreenManager } from './components/Screens.js';
import { LevelSelector } from './components/LevelSelector.js';
import { HUD } from './components/HUD.js';
import { Environment } from './game/Environment.js';
import { GameEngine } from './game/GameEngine.js';
import { AudioController } from './utils/Audio.js';
import { Storage } from './utils/Storage.js';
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
    const environment = new Environment();
    const storage = new Storage();
    const audio = new AudioController();
    audio.applySettings(storage.getSettings());
    let levelSelector = null;
    let engine = null;

    const unlockAudio = () => {
      audio.ensureContext();
      audio.startMusic();
    };
    window.addEventListener('pointerdown', unlockAudio, { once: true });
    window.addEventListener('keydown', unlockAudio, { once: true });

    let screens = null;

    const openSettings = (fromGameplay = false) => {
      if (fromGameplay && engine?.running && !engine.paused) {
        engine.paused = true;
      }
      screens.showSettingsModal(storage.getSettings(), {
        onChange: (nextSettings) => {
          storage.saveSettings(nextSettings);
          audio.applySettings(nextSettings);
          if (engine) engine.hoverAssist = Boolean(nextSettings.hoverAssist);
        },
        onResetProgress: () => {
          audio.playClick();
          storage.resetAllProgress();
        },
        onClose: () => {
          audio.playClick();
          if (fromGameplay && engine?.running && engine.paused) {
            engine.resume();
          }
        },
      });
    };

    const hud = new HUD({
      hudLayer: shell.hudLayer,
      onPause: () => {
        audio.playClick();
        engine?.pause();
      },
      onSettings: () => {
        audio.playClick();
        openSettings(true);
      },
      onReset: () => {
        audio.playClick();
        engine?.resetTrace();
      },
      onComplete: () => {
        audio.playClick();
        engine?.attemptCompleteShape?.();
      },
    });

    engine = new GameEngine({
      gameCanvas: shell.gameCanvas,
      hud,
      environment,
      audio,
      storage,
      onLevelComplete: (summary) => {
        storage.recordLevelResult(summary);
        hud.hide();
        screens.showLevelCompleteModal(summary, {
          hasNextLevel: summary.levelId < LEVELS.length,
          onNextLevel: () => {
            audio.playClick();
            engine.startLevel(summary.levelId + 1);
          },
          onReplay: () => {
            audio.playClick();
            engine.startLevel(summary.levelId);
          },
          onMainMenu: () => {
            audio.playClick();
            engine.stop();
            screens.showMainMenu(renderBrandBadge('hero'));
          },
          onSaveScore: (playerName, sum) => {
            audio.playClick();
            storage.addLeaderboardEntry({
              name: playerName,
              levelId: sum.levelId,
              score: sum.score,
              stars: sum.stars,
              accuracy: sum.accuracy,
            });
          },
        });
      },
      onGameOver: (summary) => {
        hud.hide();
        screens.showGameOverModal(summary, {
          onRetry: () => {
            audio.playClick();
            engine.startLevel(summary.levelId);
          },
          onMainMenu: () => {
            audio.playClick();
            engine.stop();
            screens.showMainMenu(renderBrandBadge('hero'));
          },
        });
      },
    });

    engine.hoverAssist = Boolean(storage.getSettings().hoverAssist);

    engine.callbacks.onPauseChange = (isPaused) => {
      if (isPaused) {
        screens.showPauseModal({
          levelName: engine.level.name,
          onResume: () => {
            audio.playClick();
            engine.resume();
          },
          onRestart: () => {
            audio.playClick();
            engine.startLevel(engine.level.id);
          },
          onMainMenu: () => {
            audio.playClick();
            engine.stop();
            screens.showMainMenu(renderBrandBadge('hero'));
          },
        });
      } else {
        screens.closeModal();
      }
    };

    const resizeBg = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      shell.bgCanvas.width = Math.floor(shell.shell.clientWidth * dpr);
      shell.bgCanvas.height = Math.floor(shell.shell.clientHeight * dpr);
      const ctx = shell.bgCanvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (engine.running) engine.resize();
    };
    resizeBg();
    window.addEventListener('resize', resizeBg);

    let lastTime = performance.now();
    const bgLoop = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      environment.update(dt);
      const ctx = shell.bgCanvas.getContext('2d');
      environment.render(ctx, shell.shell.clientWidth, shell.shell.clientHeight);
      requestAnimationFrame(bgLoop);
    };
    requestAnimationFrame(bgLoop);

    screens = new ScreenManager({
      ...shell,
      onPlay: () => {
        audio.playClick();
        screens.hideAllScreens();
        levelSelector.render(storage.getProgress());
      },
      onHowToPlay: () => {
        audio.playClick();
        screens.showHowToPlayModal(() => audio.playClick());
      },
      onSettings: () => {
        audio.playClick();
        openSettings(false);
      },
      onLeaderboard: () => {
        audio.playClick();
        screens.showLeaderboardModal(storage.getLeaderboard(), {
          onClear: () => {
            audio.playClick();
            storage.clearLeaderboard();
          },
          onClose: () => audio.playClick(),
        });
      },
    });
    levelSelector = new LevelSelector({
      levelLayer: shell.levelLayer,
      onBack: () => {
        levelSelector.hide();
        screens.showMainMenu(renderBrandBadge('hero'));
      },
      onSelectLevel: (levelId) => {
        levelSelector.hide();
        screens.hideAllScreens();
        engine.startLevel(levelId);
      },
    });
    screens.showMainMenu(renderBrandBadge('hero'));
  }
}
