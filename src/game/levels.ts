import {
  Collectible,
  Hazard,
  Platform,
  StageId,
  StageMeta,
  StageQuiz,
  StageRuntimeState,
  Updraft,
} from './types';

export const STAGE_WIDTH = 1120;
export const STAGE_HEIGHT = 600;

export const STAGE_METAS: Record<StageId, StageMeta> = {
  1: {
    id: 1,
    shortTitle: 'Stage 1',
    title: 'Glycolysis',
    location: 'Cytoplasm',
    startingForm: 'glucose',
    goalSummary:
      'Collect 3 Glucose Shards, trigger the Pyruvate Splitter, dodge enzyme hazards, and reach the Mitochondrion Gate.',
    mitoStartLine: 'Welcome to Cellville! Grab 3 Glucose Shards, then hit the Pyruvate Splitter!',
    accentColor: '#22D3EE',
  },
  2: {
    id: 2,
    shortTitle: 'Stage 2',
    title: 'Pyruvate Processing',
    location: 'Mitochondrial Pathway',
    startingForm: 'pyruvate',
    goalSummary:
      'Collect 2 CoA Catalysts along the moving pathway, activate the CoA Converter to release CO₂, and enter the Matrix.',
    mitoStartLine: 'Time to prep Pyruvate! Grab 2 CoA tokens and step into the CoA Converter!',
    accentColor: '#34D399',
  },
  3: {
    id: 3,
    shortTitle: 'Stage 3',
    title: 'Krebs Cycle',
    location: 'Mitochondrial Matrix',
    startingForm: 'acetyl_coa',
    goalSummary:
      'Navigate the Matrix maze, activate all 3 Krebs Checkpoints, collect Energy Carriers (NADH & FADH₂), and unlock the Cristae Exit.',
    mitoStartLine: 'Inside the Matrix! Light up all 3 Krebs Wheel checkpoints and grab Energy Carriers!',
    accentColor: '#F59E0B',
  },
  4: {
    id: 4,
    shortTitle: 'Stage 4',
    title: 'Electron Transport Chain',
    location: 'Inner Cristae Membrane',
    startingForm: 'acetyl_coa',
    goalSummary:
      'Ride H⁺ proton updrafts, collect 4 Oxygen (O₂) molecules, and ignite the ATP Synthase Turbine for massive ATP!',
    mitoStartLine: 'Oxygen (O₂) is vital here! Collect all 4 O₂ molecules and ignite the ATP Turbine!',
    accentColor: '#38BDF8',
  },
  5: {
    id: 5,
    shortTitle: 'Stage 5',
    title: 'ATP Factory',
    location: 'Cellular Work Station',
    startingForm: 'atp',
    goalSummary:
      'Trigger the Food-to-ATP Hopper, deliver ATP to all 3 Cellular Work Machines, and step onto the Victory Altar!',
    mitoStartLine: 'You are pure ATP! Power the 3 cell machines and reach the Victory Altar!',
    accentColor: '#FACC15',
  },
};

export const STAGE_QUIZZES: Record<StageId, StageQuiz> = {
  1: {
    stageId: 1,
    question: 'Where does Glycolysis happen, and what does Glucose break down into?',
    options: [
      'In the Cytoplasm — breaking Glucose into 2 Pyruvate + 2 ATP',
      'In the Nucleus — turning Glucose into Oxygen gas',
      'In the Chloroplast — turning ATP into Sunlight',
    ],
    correctIndex: 0,
    hint: 'Mito hint: Look at Stage 1! You ran around the Cytoplasm and used the Pyruvate Splitter.',
    reactionEquation: 'Glucose (6C) → 2 Pyruvate (3C) + 2 ATP + NADH',
    rewardSummary: 'Stage 1 Complete! Glucose split into Pyruvate and entered the mitochondrial pathway.',
  },
  2: {
    stageId: 2,
    question: 'During Pyruvate Processing, what waste gas puffs out as Acetyl-CoA forms?',
    options: [
      'Oxygen (O₂)',
      'Carbon Dioxide (CO₂)',
      'Helium (He)',
    ],
    correctIndex: 1,
    hint: 'Mito hint: Remember the grey-cyan bubbles that puffed out of the CoA Converter!',
    reactionEquation: '2 Pyruvate + 2 CoA → 2 Acetyl-CoA + 2 CO₂ + 2 NADH',
    rewardSummary: 'Stage 2 Complete! Pyruvate is processed into Acetyl-CoA and ready for the Krebs Cycle.',
  },
  3: {
    stageId: 3,
    question: 'What is the main job of the Krebs Cycle inside the Mitochondrial Matrix?',
    options: [
      'To pump muscles directly without any oxygen',
      'To load Energy Carriers (NADH & FADH₂) and release CO₂',
      'To store DNA blueprints inside ribosomes',
    ],
    correctIndex: 1,
    hint: 'Mito hint: Think about the glowing NADH & FADH₂ carriers you collected around the wheel!',
    reactionEquation: 'Acetyl-CoA → NADH + FADH₂ + 2 ATP + CO₂',
    rewardSummary: 'Stage 3 Complete! Energy carriers are fully charged for the Electron Transport Chain.',
  },
  4: {
    stageId: 4,
    question: 'Why was collecting Oxygen (O₂) essential to ignite the ATP Synthase Turbine?',
    options: [
      'Oxygen accepts electrons to form Water (H₂O), keeping the huge ATP output flowing',
      'Oxygen freezes the cell membrane so nothing can move',
      'Oxygen turns ATP back into undigested food',
    ],
    correctIndex: 0,
    hint: 'Mito hint: Without O₂ at the end of the chain, electron flow stops and the turbine stalls!',
    reactionEquation: 'NADH + FADH₂ + O₂ → H₂O + ~32–34 ATP',
    rewardSummary: 'Stage 4 Complete! You transformed into high-energy ATP ready to power the cell!',
  },
  5: {
    stageId: 5,
    question: 'Which sequence shows how food keeps your cells alive and moving?',
    options: [
      'ATP → Sunlight → Food → Cell Membrane',
      'Food → Nutrients (Glucose) → Cell → Cellular Respiration → ATP → Cellular Work',
      'Carbon Dioxide → Muscle Contraction → Digestion → Glucose',
    ],
    correctIndex: 1,
    hint: 'Mito hint: Follow the Food Hopper conveyor you triggered on the left side of the factory!',
    reactionEquation: 'Food → Glucose + O₂ → CO₂ + H₂O + ATP → Cellular Work',
    rewardSummary: 'All 5 Stages Complete! You powered the entire Cellular Energy Factory!',
  },
};

export const STAGE_GEOMETRY = {
  1: {
    splitter: { x: 745, y: 230, w: 78, h: 80 },
    portal: { x: 1005, y: 145, w: 74, h: 105 },
  },
  2: {
    converter: { x: 660, y: 235, w: 78, h: 80 },
    portal: { x: 995, y: 110, w: 74, h: 105 },
  },
  3: {
    wheelCenter: { x: 560, y: 315 },
    portal: { x: 995, y: 75, w: 74, h: 100 },
  },
  4: {
    turbine: { x: 520, y: 55, w: 80, h: 90 },
    portal: { x: 995, y: 65, w: 72, h: 100 },
  },
  5: {
    foodHopper: { x: 95, y: 245, w: 96, h: 80 },
    heavyGate: { x: 425, y: 195, w: 36, h: 330, closedBottomY: 525, openBottomY: 345 },
    portal: { x: 1010, y: 105, w: 76, h: 100 },
  },
} as const;

function buildStagePlatforms(stageId: StageId): Platform[] {
  switch (stageId) {
    case 1:
      return [
        { id: 's1-floor', x: 0, y: 525, w: 1120, h: 75, kind: 'cytoplasm', label: 'Cytoplasm Floor' },
        { id: 's1-p1', x: 180, y: 435, w: 160, h: 24, kind: 'cytoplasm', label: 'Cytoskeleton', oneWay: true },
        { id: 's1-p2', x: 390, y: 350, w: 170, h: 24, kind: 'ribosome', label: 'Enzyme Pad', oneWay: true },
        { id: 's1-p3', x: 165, y: 260, w: 160, h: 24, kind: 'cytoplasm', oneWay: true },
        { id: 's1-p4', x: 420, y: 200, w: 185, h: 24, kind: 'cytoplasm', label: 'Glycolysis Bridge', oneWay: true },
        { id: 's1-low-r', x: 645, y: 430, w: 145, h: 24, kind: 'cytoplasm', oneWay: true },
        { id: 's1-split', x: 690, y: 310, w: 195, h: 26, kind: 'ribosome', label: 'Pyruvate Splitter', oneWay: true },
        { id: 's1-exit', x: 925, y: 250, w: 195, h: 28, kind: 'cristae', label: 'Mitochondrion Gate', oneWay: true },
      ];
    case 2:
      return [
        { id: 's2-floor', x: 0, y: 530, w: 1120, h: 70, kind: 'pathway', label: 'Outer Membrane Track' },
        { id: 's2-p1', x: 190, y: 440, w: 150, h: 24, kind: 'pathway', oneWay: true },
        {
          id: 's2-m1',
          x: 395,
          y: 370,
          w: 150,
          h: 22,
          kind: 'pathway',
          label: 'Carrier Shuttle',
          oneWay: true,
          moveAxis: 'x',
          moveRange: 55,
          moveSpeed: 1.5,
          movePhase: 0,
        },
        { id: 's2-p2', x: 605, y: 315, w: 190, h: 26, kind: 'cristae', label: 'CoA Converter', oneWay: true },
        { id: 's2-p3', x: 355, y: 220, w: 165, h: 24, kind: 'pathway', oneWay: true },
        {
          id: 's2-m2',
          x: 615,
          y: 175,
          w: 145,
          h: 22,
          kind: 'pathway',
          oneWay: true,
          moveAxis: 'y',
          moveRange: 32,
          moveSpeed: 1.8,
          movePhase: 1.2,
        },
        { id: 's2-exit', x: 865, y: 215, w: 255, h: 28, kind: 'cristae', label: 'Matrix Entrance', oneWay: true },
      ];
    case 3:
      return [
        { id: 's3-floor', x: 0, y: 535, w: 1120, h: 65, kind: 'matrix', label: 'Mitochondrial Matrix' },
        { id: 's3-l1', x: 155, y: 445, w: 160, h: 22, kind: 'cristae', oneWay: true },
        { id: 's3-mid-low', x: 420, y: 410, w: 280, h: 24, kind: 'cristae', label: 'Citrate Dock', oneWay: true },
        { id: 's3-r1', x: 790, y: 445, w: 170, h: 22, kind: 'cristae', oneWay: true },
        { id: 's3-l2', x: 75, y: 325, w: 200, h: 24, kind: 'cristae', label: 'NADH Loop', oneWay: true },
        { id: 's3-r2', x: 830, y: 325, w: 205, h: 24, kind: 'cristae', label: 'FADH₂ Loop', oneWay: true },
        { id: 's3-mid-top', x: 375, y: 215, w: 370, h: 24, kind: 'cristae', label: 'Krebs Bridge', oneWay: true },
        { id: 's3-exit', x: 895, y: 175, w: 225, h: 26, kind: 'cristae', label: 'Cristae Exit', oneWay: true },
      ];
    case 4:
      return [
        { id: 's4-floor', x: 0, y: 540, w: 1120, h: 60, kind: 'cristae', label: 'Inner Membrane Base' },
        { id: 's4-c1', x: 185, y: 445, w: 185, h: 22, kind: 'cristae', label: 'Complex I', oneWay: true },
        { id: 's4-c2', x: 465, y: 385, w: 190, h: 22, kind: 'cristae', label: 'Complex II & III', oneWay: true },
        { id: 's4-c3', x: 760, y: 430, w: 185, h: 22, kind: 'cristae', label: 'Complex IV (O₂)', oneWay: true },
        { id: 's4-left-hi', x: 75, y: 270, w: 175, h: 22, kind: 'cristae', oneWay: true },
        { id: 's4-mid-hi', x: 325, y: 265, w: 175, h: 22, kind: 'cristae', oneWay: true },
        { id: 's4-right-hi', x: 675, y: 270, w: 180, h: 22, kind: 'cristae', oneWay: true },
        { id: 's4-turbine-deck', x: 365, y: 145, w: 390, h: 26, kind: 'cristae', label: 'ATP Synthase Deck', oneWay: true },
        { id: 's4-exit', x: 900, y: 165, w: 220, h: 26, kind: 'cristae', label: 'ATP Export Conduit', oneWay: true },
      ];
    case 5:
      return [
        { id: 's5-floor', x: 0, y: 525, w: 1120, h: 75, kind: 'factory', label: 'Cellular Energy Factory Floor' },
        // Upper barrier above heavy gate
        { id: 's5-gate-wall', x: 425, y: 0, w: 36, h: 195, kind: 'solid' },
        // Food -> Glucose -> ATP interactive shelf on left
        { id: 's5-step-l', x: 165, y: 425, w: 110, h: 22, kind: 'factory', oneWay: true },
        { id: 's5-food-deck', x: 55, y: 325, w: 280, h: 24, kind: 'factory', label: 'Food → Glucose Conveyor', oneWay: true },
        // Right factory benches
        { id: 's5-step-r', x: 495, y: 455, w: 95, h: 22, kind: 'factory', oneWay: true },
        { id: 's5-protein-deck', x: 585, y: 395, w: 185, h: 24, kind: 'factory', label: 'Ribosome Bench', oneWay: true },
        {
          id: 's5-protein-bridge',
          x: 770,
          y: 395,
          w: 105,
          h: 20,
          kind: 'factory',
          label: 'Protein Bridge',
          oneWay: true,
          requiresMachineId: 'protein',
        },
        { id: 's5-exit-deck', x: 775, y: 205, w: 345, h: 28, kind: 'altar', label: 'ATP Victory Altar', oneWay: true },
      ];
  }
}

function buildStageCollectibles(stageId: StageId): Collectible[] {
  switch (stageId) {
    case 1:
      return [
        { id: 's1-g1', kind: 'glucose_shard', x: 260, y: 398, label: 'Glucose', value: 1, collected: false, bobOffset: 0 },
        { id: 's1-g2', kind: 'glucose_shard', x: 245, y: 222, label: 'Glucose', value: 1, collected: false, bobOffset: 1.1 },
        { id: 's1-g3', kind: 'glucose_shard', x: 515, y: 162, label: 'Glucose', value: 1, collected: false, bobOffset: 2.2 },
        { id: 's1-a1', kind: 'atp_coin', x: 475, y: 314, label: 'ATP', value: 1, collected: false, bobOffset: 0.4 },
        { id: 's1-a2', kind: 'atp_coin', x: 718, y: 394, label: 'ATP', value: 1, collected: false, bobOffset: 1.5 },
        { id: 's1-a3', kind: 'atp_coin', x: 955, y: 212, label: 'ATP', value: 1, collected: false, bobOffset: 2.6 },
      ];
    case 2:
      return [
        { id: 's2-c1', kind: 'coa_token', x: 265, y: 402, label: 'CoA', value: 1, collected: false, bobOffset: 0.3 },
        { id: 's2-c2', kind: 'coa_token', x: 435, y: 182, label: 'CoA', value: 1, collected: false, bobOffset: 1.7 },
        { id: 's2-a1', kind: 'atp_coin', x: 470, y: 332, label: 'ATP', value: 1, collected: false, bobOffset: 0.9 },
        { id: 's2-a2', kind: 'atp_coin', x: 685, y: 132, label: 'ATP', value: 1, collected: false, bobOffset: 2.1 },
        { id: 's2-a3', kind: 'atp_coin', x: 915, y: 178, label: 'ATP', value: 1, collected: false, bobOffset: 2.8 },
      ];
    case 3:
      return [
        { id: 's3-e1', kind: 'energy_carrier', x: 235, y: 408, label: 'NADH', value: 2, collected: false, bobOffset: 0.2 },
        { id: 's3-e2', kind: 'energy_carrier', x: 875, y: 408, label: 'FADH₂', value: 2, collected: false, bobOffset: 1.3 },
        { id: 's3-e3', kind: 'energy_carrier', x: 175, y: 268, label: 'NADH', value: 2, collected: false, bobOffset: 2.4 },
        { id: 's3-e4', kind: 'energy_carrier', x: 935, y: 262, label: 'NADH', value: 2, collected: false, bobOffset: 0.8 },
        { id: 's3-a1', kind: 'atp_coin', x: 560, y: 372, label: 'ATP', value: 1, collected: false, bobOffset: 1.1 },
        { id: 's3-a2', kind: 'atp_coin', x: 470, y: 172, label: 'ATP', value: 1, collected: false, bobOffset: 1.9 },
        { id: 's3-a3', kind: 'atp_coin', x: 650, y: 172, label: 'ATP', value: 1, collected: false, bobOffset: 2.5 },
        { id: 's3-h1', kind: 'heart', x: 560, y: 168, label: '+1 Life', value: 0, collected: false, bobOffset: 0 },
      ];
    case 4:
      return [
        { id: 's4-o1', kind: 'oxygen', x: 275, y: 408, label: 'O₂', value: 1, collected: false, bobOffset: 0.1 },
        { id: 's4-o2', kind: 'oxygen', x: 855, y: 392, label: 'O₂', value: 1, collected: false, bobOffset: 1.1 },
        { id: 's4-o3', kind: 'oxygen', x: 160, y: 232, label: 'O₂', value: 1, collected: false, bobOffset: 2.0 },
        { id: 's4-o4', kind: 'oxygen', x: 765, y: 218, label: 'O₂', value: 1, collected: false, bobOffset: 2.9 },
        { id: 's4-a1', kind: 'atp_coin', x: 560, y: 348, label: 'ATP', value: 1, collected: false, bobOffset: 0.6 },
        { id: 's4-a2', kind: 'atp_coin', x: 410, y: 208, label: 'ATP', value: 1, collected: false, bobOffset: 1.5 },
        { id: 's4-h1', kind: 'heart', x: 960, y: 500, label: '+1 Life', value: 0, collected: false, bobOffset: 0.4 },
      ];
    case 5:
      return [
        { id: 's5-a1', kind: 'atp_coin', x: 220, y: 388, label: 'ATP', value: 2, collected: false, bobOffset: 0.3 },
        { id: 's5-a2', kind: 'atp_coin', x: 540, y: 418, label: 'ATP', value: 2, collected: false, bobOffset: 1.1 },
        { id: 's5-a3', kind: 'atp_coin', x: 820, y: 358, label: 'ATP', value: 2, collected: false, bobOffset: 1.8 },
        { id: 's5-a4', kind: 'atp_coin', x: 860, y: 168, label: 'ATP', value: 2, collected: false, bobOffset: 2.4 },
        { id: 's5-a5', kind: 'atp_coin', x: 930, y: 168, label: 'ATP', value: 2, collected: false, bobOffset: 2.9 },
      ];
  }
}

function buildStageHazards(stageId: StageId): Hazard[] {
  switch (stageId) {
    case 1:
      return [
        {
          id: 'h1-1',
          kind: 'acid_blob',
          x: 430,
          y: 493,
          w: 34,
          h: 32,
          baseX: 430,
          baseY: 493,
          patrolAxis: 'x',
          patrolRange: 135,
          patrolSpeed: 1.8,
          phase: 0,
          label: 'Enzyme Hazard',
        },
        {
          id: 'h1-2',
          kind: 'radical_spark',
          x: 615,
          y: 255,
          w: 30,
          h: 30,
          baseX: 615,
          baseY: 255,
          patrolAxis: 'y',
          patrolRange: 55,
          patrolSpeed: 2.1,
          phase: 1.1,
        },
      ];
    case 2:
      return [
        {
          id: 'h2-1',
          kind: 'ion_barrier',
          x: 470,
          y: 496,
          w: 34,
          h: 34,
          baseX: 470,
          baseY: 496,
          patrolAxis: 'x',
          patrolRange: 145,
          patrolSpeed: 2.0,
          phase: 0,
        },
        {
          id: 'h2-2',
          kind: 'radical_spark',
          x: 560,
          y: 205,
          w: 30,
          h: 30,
          baseX: 560,
          baseY: 205,
          patrolAxis: 'y',
          patrolRange: 55,
          patrolSpeed: 2.2,
          phase: 0.7,
        },
      ];
    case 3:
      return [
        {
          id: 'h3-1',
          kind: 'acid_blob',
          x: 540,
          y: 503,
          w: 36,
          h: 32,
          baseX: 540,
          baseY: 503,
          patrolAxis: 'x',
          patrolRange: 175,
          patrolSpeed: 2.1,
          phase: 0,
        },
        {
          id: 'h3-2',
          kind: 'radical_spark',
          x: 325,
          y: 295,
          w: 30,
          h: 30,
          baseX: 325,
          baseY: 295,
          patrolAxis: 'y',
          patrolRange: 62,
          patrolSpeed: 2.0,
          phase: 0.5,
        },
        {
          id: 'h3-3',
          kind: 'radical_spark',
          x: 765,
          y: 280,
          w: 30,
          h: 30,
          baseX: 765,
          baseY: 280,
          patrolAxis: 'y',
          patrolRange: 62,
          patrolSpeed: 2.0,
          phase: 2.2,
        },
      ];
    case 4:
      return [
        {
          id: 'h4-1',
          kind: 'acid_blob',
          x: 555,
          y: 508,
          w: 36,
          h: 32,
          baseX: 555,
          baseY: 508,
          patrolAxis: 'x',
          patrolRange: 190,
          patrolSpeed: 2.2,
          phase: 0,
        },
        {
          id: 'h4-2',
          kind: 'radical_spark',
          x: 270,
          y: 245,
          w: 30,
          h: 30,
          baseX: 270,
          baseY: 245,
          patrolAxis: 'y',
          patrolRange: 58,
          patrolSpeed: 2.3,
          phase: 0.8,
        },
        {
          id: 'h4-3',
          kind: 'radical_spark',
          x: 825,
          y: 165,
          w: 30,
          h: 30,
          baseX: 825,
          baseY: 165,
          patrolAxis: 'y',
          patrolRange: 48,
          patrolSpeed: 2.4,
          phase: 1.9,
        },
      ];
    case 5:
      return [
        {
          id: 'h5-1',
          kind: 'ion_barrier',
          x: 685,
          y: 491,
          w: 34,
          h: 34,
          baseX: 685,
          baseY: 491,
          patrolAxis: 'x',
          patrolRange: 110,
          patrolSpeed: 2.1,
          phase: 0,
        },
        {
          id: 'h5-2',
          kind: 'radical_spark',
          x: 660,
          y: 255,
          w: 30,
          h: 30,
          baseX: 660,
          baseY: 255,
          patrolAxis: 'x',
          patrolRange: 75,
          patrolSpeed: 1.9,
          phase: 1.2,
        },
      ];
  }
}

function buildStageUpdrafts(stageId: StageId): Updraft[] {
  if (stageId === 4) {
    return [
      { id: 'u4-1', x: 88, y: 270, w: 60, h: 270, power: -760, label: 'H⁺ Updraft' },
      { id: 'u4-2', x: 965, y: 170, w: 62, h: 370, power: -780, label: 'H⁺ Updraft' },
    ];
  }
  return [];
}

export function createInitialStageState(
  stageId: StageId,
  carryLives = 3,
  carryAtpScore = 0
): StageRuntimeState {
  const meta = STAGE_METAS[stageId];
  const spawnPos =
    stageId === 1
      ? { x: 55, y: 472 }
      : stageId === 2
      ? { x: 55, y: 478 }
      : stageId === 3
      ? { x: 55, y: 482 }
      : stageId === 4
      ? { x: 42, y: 486 }
      : { x: 55, y: 472 };

  return {
    stageId,
    lives: Math.max(1, Math.min(3, carryLives)),
    maxLives: 3,
    atpScore: carryAtpScore,
    stageAtpEarned: 0,
    player: {
      x: spawnPos.x,
      y: spawnPos.y,
      w: 36,
      h: 36,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: false,
      coyoteTimer: 0,
      jumpBuffer: 0,
      dashTimer: 0,
      dashCooldown: 0,
      invulnTimer: 0,
      squashX: 1,
      squashY: 1,
      form: meta.startingForm,
      animTime: 0,
      transformFlash: 0,
      spawnX: spawnPos.x,
      spawnY: spawnPos.y,
    },
    platforms: buildStagePlatforms(stageId),
    collectibles: buildStageCollectibles(stageId),
    hazards: buildStageHazards(stageId),
    updrafts: buildStageUpdrafts(stageId),
    checkpoints:
      stageId === 3
        ? [
            { id: 'k-1', x: 525, y: 345, w: 70, h: 65, activated: false, label: 'Citrate Node' },
            { id: 'k-2', x: 140, y: 260, w: 70, h: 65, activated: false, label: 'NADH Node' },
            { id: 'k-3', x: 895, y: 260, w: 70, h: 65, activated: false, label: 'FADH₂ Node' },
          ]
        : [],
    machines:
      stageId === 5
        ? [
            { id: 'piston', name: 'Muscle Piston', x: 315, y: 445, w: 74, h: 80, powered: false, progress: 0 },
            { id: 'protein', name: 'Ribosome Arm', x: 640, y: 315, w: 78, h: 80, powered: false, progress: 0 },
            { id: 'pump', name: 'Ion Pump', x: 890, y: 445, w: 84, h: 80, powered: false, progress: 0 },
          ]
        : [],
    splitterTriggered: false,
    pyruvateProcessed: false,
    krebsTurns: 0,
    turbineActivated: false,
    turbineSpin: 0,
    foodHopperTriggered: false,
    conveyorOrbX: 120,
    heavyGateProgress: 0,
    exitUnlocked: false,
    screenShake: 0,
    mitoBubble: meta.mitoStartLine,
    mitoTimer: 7,
    particles: [],
    popups: [],
    elapsedSeconds: 0,
  };
}
