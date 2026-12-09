# G0926 – Geyser Pantograph

A polished 2D fantasy mechanical puzzle game built with HTML5 Canvas, CSS3, ES6+ JavaScript, Web Audio API, and Vite.

Operate a steam-powered articulated copper-and-bronze pantograph in a bright geothermal canyon to trace miniature cyan blueprints onto giant stone slabs before steam pressure erupts and the shift timer expires.

## Features

- **Articulated Mechanical Pantograph**: Real-time 2-bone inverse kinematics linkage arms, rotating turret pedestal, glowing cyan power core, and responsive stylus nozzle.
- **Two Distinct Playable Levels**:
  - **Level 1 — Calm Geyser Basin**: Beginner-friendly single-circuit 8-tooth gear blueprint, guided visual step cues, generous accuracy tolerance, and mild steam pressure.
  - **Level 2 — Eruption Zone**: Advanced multi-node compound clockwork gear + inner star conduit, tighter tolerances, faster pressure cycles, and dual-vent active geyser eruptions.
- **Core Gameplay Mechanics**:
  - Real-time perpendicular-distance tracing accuracy & blueprint coverage calculation.
  - Sequential clean passes award **+10s bonus time**, boost **Combo Multipliers** (`x1` up to `x8`), and burst score bonuses.
  - Imprecise passes or hitting active steam eruptions break the combo multiplier.
  - Live **Steam Pressure Gauge** (analog needle dial + progress bar) with telegraphed warning rings before geyser eruptions.
- **Polished Screens & Progression**:
  - Animated Geothermal Main Menu, Level Selection with SVG blueprint previews & star badges, Gameplay HUD, Pause Menu, Level Complete (1–3 Stars), Game Over, How to Play, Settings, and Local Leaderboard.
- **Zero-Dependency Procedural Audio**: Web Audio API synthesizer for mechanical chimes, clean-pass chords, steam warnings, geyser blasts, victory/defeat fanfares, and toggleable ambient music.
- **Local Persistence**: `localStorage` saves level progress, best stars, high scores, leaderboard rankings, and audio/control settings.

## Controls

| Input | Action |
|---|---|
| **Left Click + Drag** | Guide and trace with the pantograph nozzle |
| **Hover-Trace Assist** *(Settings)* | Trace smoothly on hover without holding click |
| **WASD / Arrow Keys** | Move pantograph nozzle (`Shift` for faster speed) |
| **R** | Reset current trace to the start node |
| **Enter** | Complete the Shape (when coverage threshold is met) |
| **P / Escape** | Pause / Resume game |

## Project Structure

```text
G0926-Geyser-Pantograph/
├── index.html
├── package.json
├── vite.config.js
├── README.md
├── public/
│   ├── assets/
│   └── audio/
├── src/
│   ├── main.js
│   ├── styles/
│   │   ├── main.css
│   │   ├── menu.css
│   │   └── game.css
│   ├── components/
│   │   ├── Buttons.js
│   │   ├── HUD.js
│   │   ├── LevelSelector.js
│   │   └── Screens.js
│   ├── game/
│   │   ├── Blueprint.js
│   │   ├── Environment.js
│   │   ├── GameEngine.js
│   │   ├── Levels.js
│   │   ├── Pantograph.js
│   │   ├── Particles.js
│   │   ├── Score.js
│   │   ├── SteamPressure.js
│   │   ├── Timer.js
│   │   └── Tracing.js
│   └── utils/
│       ├── Audio.js
│       ├── Icons.js
│       └── Storage.js
└── tests/
    └── gameplay.test.js
```

## Running Locally

```bash
# Install dependencies
npm install

# Start Vite development server
npm run dev

# Run automated unit & gameplay tests
npm test

# Build production bundle
npm run build

# Preview production build
npm run preview
```

## Deploying to Vercel

1. **Via Vercel CLI**:
   ```bash
   npm i -g vercel
   vercel --prod
   ```
   - Framework Preset: **Vite**
   - Build Command: `npm run build`
   - Output Directory: `dist`

2. **Via GitHub Integration**:
   - Import the `G0926-Geyser-Pantograph` repository on [vercel.com/new](https://vercel.com/new).
   - Vercel automatically detects Vite (`npm run build` -> `dist`). Click **Deploy**.
