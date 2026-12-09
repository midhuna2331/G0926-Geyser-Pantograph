# G0926 – Geyser Pantograph

A polished 2D fantasy mechanical puzzle game built with HTML5 Canvas, CSS3, ES6+ JavaScript, Web Audio API, and Vite.

Operate a steam-powered articulated copper-and-bronze pantograph in a bright geothermal canyon to trace miniature cyan blueprints onto giant stone slabs before steam pressure erupts and the shift timer expires.

## Features

- **Articulated Mechanical Pantograph**: Real-time 2-bone inverse kinematics linkage arms, rotating turret pedestal, glowing cyan power core, and responsive stylus nozzle.
- **Ten Progressive Playable Levels**:
  1. **Level 1 — Calm Geyser Basin**: Guided 8-tooth gear blueprint with gentle steam pressure.
  2. **Level 2 — Whispering Springs**: 6-blade hexagonal crystal turbine alignment.
  3. **Level 3 — Copper Aqueduct**: 16-node notched octagonal pressure valve seal.
  4. **Level 4 — Azure Vent Ridge**: 8-point geothermal compass star.
  5. **Level 5 — Piston Foundry**: 10-tooth precision cog with dual concurrent geyser vents.
  6. **Level 6 — Obsidian Boiler**: Pressurized twin-chamber hourglass conduit.
  7. **Level 7 — Skyship Dockyard**: Swept 6-blade aerodynamic rotor propeller.
  8. **Level 8 — Eruption Zone**: Multi-node outer clockwork crown & inner diamond conduit.
  9. **Level 9 — Magma Caldera**: 10-tooth escapement ring + inner triad lock with triple vents.
  10. **Level 10 — Grand Geothermal Core**: Master 12-tooth sun-gear & 5-point pentagram resonance circuit.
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
