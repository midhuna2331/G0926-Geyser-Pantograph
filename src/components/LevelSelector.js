import { LEVELS } from '../game/Levels.js';
import { Icons } from '../utils/Icons.js';
import { createGoldButton, createNavyButton } from './Buttons.js';

/**
 * Renders a crisp miniature SVG blueprint preview for a level card.
 */
function renderBlueprintThumb(level) {
  const pts = level.nodes
    .map((n) => `${(50 + n.x * 36).toFixed(1)},${(50 + n.y * 36).toFixed(1)}`)
    .join(' ');
  return `
    <svg class="level-blueprint-svg" viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <pattern id="bpGrid${level.id}" width="10" height="10" patternUnits="userSpaceOnUse">
          <path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(56,246,255,0.18)" stroke-width="0.6"/>
        </pattern>
      </defs>
      <rect x="2" y="2" width="96" height="96" rx="10" fill="url(#bpGrid${level.id})"/>
      <polygon points="${pts}" fill="rgba(25,230,255,0.08)" stroke="#38f6ff" stroke-width="2.1" stroke-linejoin="round"/>
      <circle cx="50" cy="50" r="10" fill="none" stroke="#ffd25a" stroke-width="1.8" stroke-dasharray="3 2"/>
      <circle cx="50" cy="50" r="3.5" fill="#ffd25a"/>
    </svg>
  `;
}

function getBadgeClass(levelId) {
  if (levelId >= 8) return 'badge-danger';
  if (levelId >= 5) return 'badge-warn';
  return 'badge-calm';
}

/**
 * Level selection screen builder supporting all 10 sectors.
 */
export class LevelSelector {
  constructor({ levelLayer, onSelectLevel, onBack }) {
    this.levelLayer = levelLayer;
    this.onSelectLevel = onSelectLevel || (() => {});
    this.onBack = onBack || (() => {});
  }

  render(progress = {}) {
    this.levelLayer.classList.remove('hidden');
    const totalStars = LEVELS.reduce((acc, lvl) => acc + (progress[lvl.id]?.stars || 0), 0);
    const maxStars = LEVELS.length * 3;
    const clearedCount = LEVELS.filter((lvl) => progress[lvl.id]?.completed).length;

    this.levelLayer.innerHTML = `
      <section class="panel-metallic level-select-panel" aria-label="Level Selection">
        <header class="level-select-header">
          <div>
            <span class="section-eyebrow">GEOTHERMAL EXPEDITION &bull; ${LEVELS.length} SECTORS</span>
            <h2 class="section-title">Select Blueprint Sector</h2>
          </div>
          <div class="level-header-right">
            <div class="level-summary-pill">
              <span class="star-pip earned">${Icons.star}</span>
              <strong>${totalStars} / ${maxStars}</strong>
              <span class="summary-sep">&bull;</span>
              <span>${clearedCount}/${LEVELS.length} Cleared</span>
            </div>
            <div id="level-back-slot"></div>
          </div>
        </header>

        <div class="level-cards-scroll">
          <div class="level-cards-grid">
            ${LEVELS.map((level) => {
              const saved = progress[level.id] || { bestScore: 0, stars: 0, bestAccuracy: 0 };
              const starsHtml = [1, 2, 3]
                .map(
                  (i) =>
                    `<span class="star-pip ${i <= saved.stars ? 'earned' : ''}">${Icons.star}</span>`,
                )
                .join('');

              return `
                <article class="level-card panel-blueprint" data-level-id="${level.id}">
                  <div class="level-card-top">
                    <div class="level-thumb-wrap">${renderBlueprintThumb(level)}</div>
                    <div class="level-card-meta">
                      <span class="level-badge ${getBadgeClass(level.id)}">
                        ${level.code} &bull; ${level.difficulty}
                      </span>
                      <h3>${level.name}</h3>
                      <p class="level-sub">${level.subtitle}</p>
                      <div class="level-stars-row" aria-label="${saved.stars} of 3 stars">
                        ${starsHtml}
                        <span class="level-best-score">Best: ${saved.bestScore}</span>
                      </div>
                    </div>
                  </div>
                  <p class="level-desc">${level.description}</p>
                  <ul class="level-features">
                    ${level.features.map((f) => `<li>${f}</li>`).join('')}
                  </ul>
                  <div class="level-card-footer" id="level-play-slot-${level.id}"></div>
                </article>
              `;
            }).join('')}
          </div>
        </div>
      </section>
    `;

    const backSlot = this.levelLayer.querySelector('#level-back-slot');
    backSlot.appendChild(
      createNavyButton({
        id: 'btn-level-back',
        label: 'Main Menu',
        onClick: () => this.onBack(),
      }),
    );

    LEVELS.forEach((level) => {
      const slot = this.levelLayer.querySelector(`#level-play-slot-${level.id}`);
      slot.appendChild(
        createGoldButton({
          id: `btn-start-level-${level.id}`,
          label: `Start Level ${level.id}`,
          icon: Icons.play,
          onClick: () => this.onSelectLevel(level.id),
        }),
      );
    });
  }

  hide() {
    this.levelLayer.classList.add('hidden');
  }
}
