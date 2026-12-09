/**
 * Level metadata and blueprint definitions for G0926 – Geyser Pantograph (10 Levels).
 * Coordinates are normalized in [-1, 1] board space so blueprints scale cleanly.
 */

function buildGearNodes(teeth = 8, outerR = 0.74, innerR = 0.56, toothWidthAngle = 0.14, passCount = 4) {
  const nodes = [];
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i += 1) {
    const center = -Math.PI / 2 + i * step;
    const a1 = center - step * 0.34;
    const a2 = center - toothWidthAngle;
    const a3 = center + toothWidthAngle;
    const a4 = center + step * 0.34;
    const pass = Math.min(passCount - 1, Math.floor((i * passCount) / teeth));
    nodes.push({ x: Math.cos(a1) * innerR, y: Math.sin(a1) * innerR, passIndex: pass });
    nodes.push({ x: Math.cos(a2) * outerR, y: Math.sin(a2) * outerR, passIndex: pass });
    nodes.push({ x: Math.cos(a3) * outerR, y: Math.sin(a3) * outerR, passIndex: pass });
    nodes.push({ x: Math.cos(a4) * innerR, y: Math.sin(a4) * innerR, passIndex: pass });
  }
  return nodes;
}

function buildPolygonTurbine(sides = 6, rOuter = 0.76, rInner = 0.48, passCount = 3) {
  const nodes = [];
  const step = (Math.PI * 2) / sides;
  for (let i = 0; i < sides; i += 1) {
    const a0 = -Math.PI / 2 + i * step;
    const aMid = a0 + step * 0.5;
    const pass = Math.min(passCount - 1, Math.floor((i * passCount) / sides));
    nodes.push({ x: Math.cos(a0) * rOuter, y: Math.sin(a0) * rOuter, passIndex: pass });
    nodes.push({ x: Math.cos(a0 + step * 0.25) * (rOuter * 0.88), y: Math.sin(a0 + step * 0.25) * (rOuter * 0.88), passIndex: pass });
    nodes.push({ x: Math.cos(aMid) * rInner, y: Math.sin(aMid) * rInner, passIndex: pass });
  }
  return nodes;
}

function buildOctagonValve() {
  const nodes = [];
  const sides = 8;
  for (let i = 0; i < sides; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / sides;
    const aNext = -Math.PI / 2 + ((i + 0.5) * Math.PI * 2) / sides;
    const pass = Math.floor(i / 2);
    nodes.push({ x: Math.cos(a) * 0.75, y: Math.sin(a) * 0.75, passIndex: pass });
    nodes.push({ x: Math.cos(aNext) * 0.62, y: Math.sin(aNext) * 0.62, passIndex: pass });
  }
  return nodes;
}

function buildStarNodes(points = 8, outerR = 0.8, innerR = 0.36, passCount = 4) {
  const nodes = [];
  const total = points * 2;
  for (let i = 0; i < total; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / total;
    const r = i % 2 === 0 ? outerR : innerR;
    const pass = Math.min(passCount - 1, Math.floor((i * passCount) / total));
    nodes.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, passIndex: pass });
  }
  return nodes;
}

function buildHourglassConduit() {
  return [
    { x: -0.64, y: -0.72, passIndex: 0 },
    { x: 0, y: -0.76, passIndex: 0 },
    { x: 0.64, y: -0.72, passIndex: 0 },
    { x: 0.42, y: -0.32, passIndex: 1 },
    { x: 0.16, y: 0, passIndex: 1 },
    { x: 0.42, y: 0.32, passIndex: 1 },
    { x: 0.64, y: 0.72, passIndex: 2 },
    { x: 0, y: 0.76, passIndex: 2 },
    { x: -0.64, y: 0.72, passIndex: 2 },
    { x: -0.42, y: 0.32, passIndex: 3 },
    { x: -0.16, y: 0, passIndex: 3 },
    { x: -0.42, y: -0.32, passIndex: 3 },
  ];
}

function buildSweptRotor(blades = 6) {
  const nodes = [];
  const step = (Math.PI * 2) / blades;
  for (let i = 0; i < blades; i += 1) {
    const a = -Math.PI / 2 + i * step;
    const pass = Math.floor(i / 2);
    nodes.push({ x: Math.cos(a) * 0.44, y: Math.sin(a) * 0.44, passIndex: pass });
    nodes.push({ x: Math.cos(a + 0.16) * 0.8, y: Math.sin(a + 0.16) * 0.8, passIndex: pass });
    nodes.push({ x: Math.cos(a + 0.46) * 0.74, y: Math.sin(a + 0.46) * 0.74, passIndex: pass });
  }
  return nodes;
}

function buildCompoundClockworkNodes() {
  const outer = buildGearNodes(8, 0.78, 0.58, 0.12, 4);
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

function buildCalderaEscapement() {
  const outer = buildGearNodes(10, 0.8, 0.62, 0.09, 5);
  const innerTriad = [
    { x: 0, y: -0.52, passIndex: 5 },
    { x: 0.45, y: 0.28, passIndex: 5 },
    { x: -0.45, y: 0.28, passIndex: 5 },
    { x: 0, y: -0.22, passIndex: 5 },
  ];
  return [...outer, ...innerTriad];
}

function buildGrandOrrery() {
  const outer = buildGearNodes(12, 0.82, 0.64, 0.08, 4);
  const innerPentagram = [
    { x: 0, y: -0.56, passIndex: 4 },
    { x: 0.34, y: 0.46, passIndex: 4 },
    { x: -0.54, y: -0.18, passIndex: 5 },
    { x: 0.54, y: -0.18, passIndex: 5 },
    { x: -0.34, y: 0.46, passIndex: 5 },
  ];
  return [...outer, ...innerPentagram];
}

export const LEVELS = [
  {
    id: 1,
    code: 'Level 1 / 10',
    name: 'Calm Geyser Basin',
    subtitle: 'Beginner Mechanical Calibration',
    difficulty: 'Beginner',
    description: 'Single-node continuous gear tracing with guided hints and low geothermal steam pressure.',
    features: [
      '8-tooth continuous gear blueprint',
      'Guided step-by-step pantograph cues',
      'Low steam pressure & 1 gentle vent',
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
    ventRadius: 46,
    scoreThresholds: { twoStar: 600, threeStar: 1100 },
    nodes: buildGearNodes(8, 0.72, 0.55, 0.13, 4),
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
    code: 'Level 2 / 10',
    name: 'Whispering Springs',
    subtitle: 'Hexagonal Turbine Alignment',
    difficulty: 'Beginner',
    description: 'Trace a 6-blade hexagonal crystal turbine across calm geothermal terraces.',
    features: [
      '6-blade hexagonal turbine geometry',
      'Guided sector cues & clean pass bonuses',
      'Mild pressure cycle & 1 vent',
    ],
    timeLimit: 75,
    passCount: 3,
    accuracyTolerance: 29,
    perfectRadius: 15,
    minCompletionCoverage: 0.85,
    pressureRate: 5.1,
    eruptionDuration: 2.2,
    warningDuration: 2.1,
    maxConcurrentVents: 1,
    ventRadius: 48,
    scoreThresholds: { twoStar: 680, threeStar: 1200 },
    nodes: buildPolygonTurbine(6, 0.76, 0.48, 3),
    closedCircuit: true,
    guided: true,
    guideSteps: [
      'Pass 1/3: Trace the upper turbine vanes cleanly from the crest.',
      'Pass 2/3: Guide the nozzle across the lower-right intake curve.',
      'Pass 3/3: Ascend the western vane blades back to the top node!',
    ],
    guideHint: 'Sweep smoothly along the 6 turbine blades and collect +10s clean passes!',
  },
  {
    id: 3,
    code: 'Level 3 / 10',
    name: 'Copper Aqueduct',
    subtitle: 'Octagonal Pressure Valve',
    difficulty: 'Apprentice',
    description: 'Calibrate an octagonal bronze aqueduct valve seal while steam builds along the ridges.',
    features: [
      '16-node notched octagonal valve seal',
      'Balanced tolerance & medium pace',
      'Single high-pressure warning vent',
    ],
    timeLimit: 75,
    passCount: 4,
    accuracyTolerance: 28,
    perfectRadius: 14,
    minCompletionCoverage: 0.86,
    pressureRate: 5.7,
    eruptionDuration: 2.3,
    warningDuration: 2.0,
    maxConcurrentVents: 1,
    ventRadius: 48,
    scoreThresholds: { twoStar: 760, threeStar: 1320 },
    nodes: buildOctagonValve(),
    closedCircuit: true,
    guided: true,
    guideSteps: [
      'Pass 1/4: Seal the northeast valve quadrant.',
      'Pass 2/4: Trace the southeast notches steadily.',
      'Pass 3/4: Connect the southwest valve bevels.',
      'Pass 4/4: Lock the northwest seal back to the top valve!',
    ],
    guideHint: 'Stay inside the valve notches to maintain high accuracy and build combos.',
  },
  {
    id: 4,
    code: 'Level 4 / 10',
    name: 'Azure Vent Ridge',
    subtitle: '8-Point Compass Star',
    difficulty: 'Apprentice',
    description: 'Inscribe a sharp 8-point geothermal compass star requiring crisp corner turns.',
    features: [
      'Sharp radial star-point corners',
      'Unguided tracing for true artificers',
      'Rising canyon steam pressure',
    ],
    timeLimit: 80,
    passCount: 4,
    accuracyTolerance: 27,
    perfectRadius: 14,
    minCompletionCoverage: 0.86,
    pressureRate: 6.3,
    eruptionDuration: 2.4,
    warningDuration: 1.95,
    maxConcurrentVents: 1,
    ventRadius: 50,
    scoreThresholds: { twoStar: 840, threeStar: 1450 },
    nodes: buildStarNodes(8, 0.8, 0.38, 4),
    closedCircuit: true,
    guided: false,
    guideSteps: [
      'Pass 1/4: Trace the northern & eastern star rays.',
      'Pass 2/4: Carve the southeastern compass spikes.',
      'Pass 3/4: Navigate the southwestern star tips.',
      'Pass 4/4: Complete the northwestern rays back to North!',
    ],
    guideHint: 'Pivot crisply at each inner and outer star vertex to keep accuracy above 80%!',
  },
  {
    id: 5,
    code: 'Level 5 / 10',
    name: 'Piston Foundry',
    subtitle: '10-Tooth Precision Cog',
    difficulty: 'Intermediate',
    description: 'High-density 10-tooth foundry gear with dual steam eruption vents activating on the board.',
    features: [
      '40-node 10-tooth precision gear',
      'Dual concurrent geyser vents',
      '5 sequential combo passes',
    ],
    timeLimit: 85,
    passCount: 5,
    accuracyTolerance: 26,
    perfectRadius: 13,
    minCompletionCoverage: 0.86,
    pressureRate: 6.9,
    eruptionDuration: 2.5,
    warningDuration: 1.9,
    maxConcurrentVents: 2,
    ventRadius: 50,
    scoreThresholds: { twoStar: 920, threeStar: 1580 },
    nodes: buildGearNodes(10, 0.76, 0.58, 0.1, 5),
    closedCircuit: true,
    guided: false,
    guideSteps: [
      'Pass 1/5: Trace the upper crown teeth cleanly.',
      'Pass 2/5: Watch for dual warning rings along the east rim!',
      'Pass 3/5: Connect the lower gear teeth smoothly.',
      'Pass 4/5: Sweep up the western foundry teeth.',
      'Pass 5/5: Seal the final crest teeth back to the start!',
    ],
    guideHint: 'Dual vents can now erupt at once—pause or route safely around orange rings!',
  },
  {
    id: 6,
    code: 'Level 6 / 10',
    name: 'Obsidian Boiler',
    subtitle: 'Aether Hourglass Conduit',
    difficulty: 'Intermediate',
    description: 'Trace a pressurized twin-chamber hourglass conduit across volcanic obsidian plates.',
    features: [
      'Twin-chamber hourglass bridge geometry',
      'Tight central choke-point navigation',
      'Dual eruption hazards & faster pressure',
    ],
    timeLimit: 80,
    passCount: 4,
    accuracyTolerance: 25,
    perfectRadius: 13,
    minCompletionCoverage: 0.87,
    pressureRate: 7.4,
    eruptionDuration: 2.5,
    warningDuration: 1.85,
    maxConcurrentVents: 2,
    ventRadius: 52,
    scoreThresholds: { twoStar: 980, threeStar: 1650 },
    nodes: buildHourglassConduit(),
    closedCircuit: true,
    guided: false,
    guideSteps: [
      'Pass 1/4: Trace across the upper boiler flange.',
      'Pass 2/4: Thread through the eastern central choke neck.',
      'Pass 3/4: Seal the wide lower obsidian base.',
      'Pass 4/4: Return up through the western neck to complete!',
    ],
    guideHint: 'Mind the center choke-point when dual steam vents telegraph nearby!',
  },
  {
    id: 7,
    code: 'Level 7 / 10',
    name: 'Skyship Dockyard',
    subtitle: '6-Blade Rotor Propeller',
    difficulty: 'Skilled',
    description: 'Draft swept aerodynamic skyship rotor blades amidst high-altitude thermal updrafts.',
    features: [
      'Swept asymmetric rotor blade paths',
      'Tighter 24px tolerance threshold',
      'High-speed thermal pressure cycles',
    ],
    timeLimit: 82,
    passCount: 3,
    accuracyTolerance: 24,
    perfectRadius: 12,
    minCompletionCoverage: 0.87,
    pressureRate: 7.9,
    eruptionDuration: 2.6,
    warningDuration: 1.8,
    maxConcurrentVents: 2,
    ventRadius: 52,
    scoreThresholds: { twoStar: 1050, threeStar: 1740 },
    nodes: buildSweptRotor(6),
    closedCircuit: true,
    guided: false,
    guideSteps: [
      'Pass 1/3: Carve the upper skyship rotor fins.',
      'Pass 2/3: Trace the lower aerodynamic blade arcs.',
      'Pass 3/3: Bring the final western blades back to hub zero!',
    ],
    guideHint: 'Follow the swept rotor arcs cleanly to keep your combo multiplier climbing.',
  },
  {
    id: 8,
    code: 'Level 8 / 10',
    name: 'Eruption Zone',
    subtitle: 'Clockwork Crown & Inner Conduit',
    difficulty: 'Advanced',
    description: 'Multi-node twin-circuit blueprint combining an outer gear crown and inner star conduit.',
    features: [
      'Multi-node outer crown & inner conduit',
      'Tight precision tolerance & fast pace',
      'Active dual-vent geyser eruptions',
    ],
    timeLimit: 88,
    passCount: 6,
    accuracyTolerance: 24,
    perfectRadius: 12,
    minCompletionCoverage: 0.88,
    pressureRate: 8.4,
    eruptionDuration: 2.7,
    warningDuration: 1.75,
    maxConcurrentVents: 2,
    ventRadius: 54,
    scoreThresholds: { twoStar: 1180, threeStar: 1950 },
    nodes: buildCompoundClockworkNodes(),
    closedCircuit: true,
    guided: false,
    multiNodeConduitIndex: 32,
    guideSteps: [
      'Pass 1/6: Trace the upper-right outer gear crown!',
      'Pass 2/6: Sweep down the right flank—watch for dual vents!',
      'Pass 3/6: Connect the lower-left gear teeth cleanly.',
      'Pass 4/6: Finish the outer crown and bridge to the inner diamond!',
      'Pass 5/6: Trace the eastern inner diamond conduit nodes!',
      'Pass 6/6: Finish the western inner conduit back to the start node!',
    ],
    guideHint: 'Trace the outer crown, then bridge the inner star conduit while dodging vents!',
  },
  {
    id: 9,
    code: 'Level 9 / 10',
    name: 'Magma Caldera',
    subtitle: 'Caldera Escapement & Triad Lock',
    difficulty: 'Expert',
    description: 'Trace a dense 10-tooth escapement ring and bridge an inner triad lock under triple-vent eruptions.',
    features: [
      'Multi-node 10-tooth ring + inner triad',
      'Triple concurrent caldera vents',
      'Rapid pressure buildup & tight tolerance',
    ],
    timeLimit: 92,
    passCount: 6,
    accuracyTolerance: 22,
    perfectRadius: 11,
    minCompletionCoverage: 0.88,
    pressureRate: 9.1,
    eruptionDuration: 2.8,
    warningDuration: 1.65,
    maxConcurrentVents: 3,
    ventRadius: 54,
    scoreThresholds: { twoStar: 1320, threeStar: 2150 },
    nodes: buildCalderaEscapement(),
    closedCircuit: true,
    guided: false,
    multiNodeConduitIndex: 40,
    guideSteps: [
      'Pass 1/6: Trace the northern escapement teeth.',
      'Pass 2/6: Sweep the eastern ring—3 vents may trigger!',
      'Pass 3/6: Navigate the southern caldera arc.',
      'Pass 4/6: Ascend the southwest teeth cleanly.',
      'Pass 5/6: Complete the northwest ring into the inner triad.',
      'Pass 6/6: Lock all inner triad vertices and return to start!',
    ],
    guideHint: 'Up to 3 geyser vents can erupt simultaneously—time your inner triad run!',
  },
  {
    id: 10,
    code: 'Level 10 / 10',
    name: 'Grand Geothermal Core',
    subtitle: 'Celestial Sun-Gear & Pentagram',
    difficulty: 'Master',
    description: 'Ultimate artificer test: a 12-tooth sun-gear enclosing a 5-point pentagram resonance circuit.',
    features: [
      '53-node Grand Orrery master blueprint',
      'Triple-vent max-pressure core eruptions',
      'Highest combo & star score rewards',
    ],
    timeLimit: 100,
    passCount: 6,
    accuracyTolerance: 21,
    perfectRadius: 11,
    minCompletionCoverage: 0.9,
    pressureRate: 9.8,
    eruptionDuration: 2.9,
    warningDuration: 1.55,
    maxConcurrentVents: 3,
    ventRadius: 56,
    scoreThresholds: { twoStar: 1550, threeStar: 2500 },
    nodes: buildGrandOrrery(),
    closedCircuit: true,
    guided: false,
    multiNodeConduitIndex: 48,
    guideSteps: [
      'Pass 1/6: Trace the upper-right 12-tooth sun-gear arc!',
      'Pass 2/6: Sweep the lower-right sun-gear flank!',
      'Pass 3/6: Connect the lower-left sun-gear teeth!',
      'Pass 4/6: Seal the northwest sun-gear and enter the pentagram!',
      'Pass 5/6: Cross the first pentagram resonance chords!',
      'Pass 6/6: Complete the final star chords back to Apex 0!',
    ],
    guideHint: 'Master the 12-tooth sun-gear and inner pentagram while dodging triple eruptions!',
  },
];

export function getLevelById(id) {
  return LEVELS.find((lvl) => lvl.id === Number(id)) || LEVELS[0];
}
