/**
 * Level metadata and blueprint definitions for G0926 – Geyser Pantograph.
 * Coordinates are normalized in [-1, 1] board space so blueprints scale cleanly.
 */

function buildGearNodes(teeth = 8, outerR = 0.74, innerR = 0.56, toothWidthAngle = 0.14) {
  const nodes = [];
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i += 1) {
    const center = -Math.PI / 2 + i * step;
    const a1 = center - step * 0.34;
    const a2 = center - toothWidthAngle;
    const a3 = center + toothWidthAngle;
    const a4 = center + step * 0.34;
    nodes.push({ x: Math.cos(a1) * innerR, y: Math.sin(a1) * innerR, passIndex: Math.floor((i * 4) / teeth) });
    nodes.push({ x: Math.cos(a2) * outerR, y: Math.sin(a2) * outerR, passIndex: Math.floor((i * 4) / teeth) });
    nodes.push({ x: Math.cos(a3) * outerR, y: Math.sin(a3) * outerR, passIndex: Math.floor((i * 4) / teeth) });
    nodes.push({ x: Math.cos(a4) * innerR, y: Math.sin(a4) * innerR, passIndex: Math.floor((i * 4) / teeth) });
  }
  return nodes;
}

function buildCompoundClockworkNodes() {
  // Multi-node twin circuit: outer 8-tooth precision crown + inner conduit diamond bridge
  const outer = buildGearNodes(8, 0.78, 0.58, 0.12).map((pt, idx) => ({
    ...pt,
    passIndex: Math.floor(idx / 8), // 4 passes on outer crown (8 nodes per pass)
  }));
  // Inner conduit star bridge (passes 4 and 5)
  const innerPoints = [
    { x: 0, y: -0.58, passIndex: 4 },
    { x: 0.24, y: -0.24, passIndex: 4 },
    { x: 0.58, y: 0, passIndex: 4 },
    { x: 0.24, y: 0.24, passIndex: 4 },
    { x: 0, y: 0.58, passIndex: 5 },
    { x: -0.24, y: 0.24, passIndex: 5 },
    { x: -0.58, y: 0, passIndex: 5 },
    { x: -0.24, y: -0.24, passIndex: 5 },
  ];
  return [...outer, ...innerPoints];
}

export const LEVELS = [
  {
    id: 1,
    code: 'Level 1 / 2',
    name: 'Calm Geyser Basin',
    subtitle: 'Beginner Mechanical Calibration',
    difficulty: 'Beginner',
    description: 'Single-node continuous gear tracing with guided hints and low geothermal steam pressure.',
    features: [
      'Single-node continuous blueprint tracing',
      'Guided step-by-step pantograph cues',
      'Low steam pressure & gentle vents',
      '+10s bonus time per clean pass',
    ],
    timeLimit: 75,
    passCount: 4,
    accuracyTolerance: 30,
    perfectRadius: 15,
    minCompletionCoverage: 0.85,
    pressureRate: 4.5,
    eruptionDuration: 2.2,
    warningDuration: 2.2,
    maxConcurrentVents: 1,
    ventRadius: 48,
    scoreThresholds: { twoStar: 600, threeStar: 1100 },
    nodes: buildGearNodes(8, 0.72, 0.55, 0.13),
    closedCircuit: true,
    guided: true,
    guideSteps: [
      'Pass 1/4: Drag from the pulsing cyan beacon along the upper-right gear teeth.',
      'Pass 2/4: Follow the dashed circuit down the right flank smoothly.',
      'Pass 3/4: Sweep across the lower gear arc. Avoid any orange warning vents!',
      'Pass 4/4: Trace up the left side back to the crown to finish the circuit!',
    ],
    guideHint: 'Hold & drag (or use Arrow/WASD keys) from node to node around the gear.',
  },
  {
    id: 2,
    code: 'Level 2 / 2',
    name: 'Eruption Zone',
    subtitle: 'High-Pressure Conduit Matrix',
    difficulty: 'Advanced',
    description: 'Multi-node twin-circuit blueprint under faster cycles and active steam geyser eruptions.',
    features: [
      'Multi-node outer crown & inner conduit',
      'Tighter precision tolerance & faster pace',
      'Active dual-vent geyser eruptions',
      'Higher combo & score multipliers',
    ],
    timeLimit: 85,
    passCount: 6,
    accuracyTolerance: 24,
    perfectRadius: 12,
    minCompletionCoverage: 0.88,
    pressureRate: 8.2,
    eruptionDuration: 2.8,
    warningDuration: 1.8,
    maxConcurrentVents: 2,
    ventRadius: 56,
    scoreThresholds: { twoStar: 1000, threeStar: 1750 },
    nodes: buildCompoundClockworkNodes(),
    closedCircuit: true,
    guided: false,
    multiNodeConduitIndex: 32,
    guideSteps: [
      'Pass 1/6: Trace the upper-right outer gear crown!',
      'Pass 2/6: Sweep down the right flank—watch for dual vents!',
      'Pass 3/6: Connect the lower-left gear teeth cleanly.',
      'Pass 4/6: Complete the outer crown and bridge into the inner star conduit!',
      'Pass 5/6: Trace the eastern inner diamond conduit nodes!',
      'Pass 6/6: Finish the western inner conduit back to the start node!',
    ],
    guideHint: 'Trace the outer crown, then bridge the inner star conduit while dodging vents!',
  },
];

export function getLevelById(id) {
  return LEVELS.find((lvl) => lvl.id === Number(id)) || LEVELS[0];
}
