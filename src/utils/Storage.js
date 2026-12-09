import { LEVELS } from '../game/Levels.js';

/**
 * Persistence manager backed by localStorage with safe JSON fallback.
 */
function buildDefaultProgress() {
  const progress = {};
  for (const lvl of LEVELS) {
    progress[lvl.id] = { bestScore: 0, stars: 0, bestAccuracy: 0, completed: false };
  }
  return progress;
}

const DEFAULT_DATA = {
  progress: buildDefaultProgress(),
  leaderboard: [],
  settings: {
    sfxVolume: 0.7,
    musicVolume: 0.4,
    muted: false,
    hoverAssist: false,
  },
};

export class Storage {
  static key = 'g0926_geyser_pantograph_v1';

  constructor(backingStore = null) {
    this.memoryFallback = JSON.parse(JSON.stringify(DEFAULT_DATA));
    this.store = backingStore || (typeof localStorage !== 'undefined' ? localStorage : null);
  }

  load() {
    if (!this.store) return this.memoryFallback;
    try {
      const raw = this.store.getItem(Storage.key);
      if (!raw) return JSON.parse(JSON.stringify(DEFAULT_DATA));
      const parsed = JSON.parse(raw);
      return {
        progress: { ...DEFAULT_DATA.progress, ...(parsed.progress || {}) },
        leaderboard: Array.isArray(parsed.leaderboard) ? parsed.leaderboard : [],
        settings: { ...DEFAULT_DATA.settings, ...(parsed.settings || {}) },
      };
    } catch {
      return JSON.parse(JSON.stringify(DEFAULT_DATA));
    }
  }

  save(data) {
    this.memoryFallback = data;
    if (!this.store) return;
    try {
      this.store.setItem(Storage.key, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }

  getProgress() {
    return this.load().progress;
  }

  recordLevelResult({ levelId, score, stars, accuracy }) {
    const data = this.load();
    const prev = data.progress[levelId] || { bestScore: 0, stars: 0, bestAccuracy: 0, completed: false };
    data.progress[levelId] = {
      bestScore: Math.max(prev.bestScore, score),
      stars: Math.max(prev.stars, stars),
      bestAccuracy: Math.max(prev.bestAccuracy, accuracy),
      completed: true,
    };
    this.save(data);
    return data.progress;
  }

  getLeaderboard() {
    return this.load().leaderboard;
  }

  addLeaderboardEntry(entry) {
    const data = this.load();
    const cleanEntry = {
      name: String(entry.name || 'Artificer').trim().slice(0, 16) || 'Artificer',
      levelId: Number(entry.levelId) || 1,
      score: Math.max(0, Math.round(Number(entry.score) || 0)),
      stars: Math.max(1, Math.min(3, Number(entry.stars) || 1)),
      accuracy: Math.max(0, Math.min(100, Math.round(Number(entry.accuracy) || 0))),
      date: new Date().toISOString(),
    };
    data.leaderboard.push(cleanEntry);
    data.leaderboard.sort((a, b) => b.score - a.score || b.accuracy - a.accuracy);
    data.leaderboard = data.leaderboard.slice(0, 20);
    this.save(data);
    return data.leaderboard;
  }

  clearLeaderboard() {
    const data = this.load();
    data.leaderboard = [];
    this.save(data);
  }

  getSettings() {
    return this.load().settings;
  }

  saveSettings(partial) {
    const data = this.load();
    data.settings = { ...data.settings, ...partial };
    this.save(data);
    return data.settings;
  }

  resetAllProgress() {
    const data = this.load();
    data.progress = JSON.parse(JSON.stringify(DEFAULT_DATA.progress));
    data.leaderboard = [];
    this.save(data);
  }
}
