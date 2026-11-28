export type StageId = 1 | 2 | 3 | 4 | 5;

export type PlayerForm = 'glucose' | 'pyruvate' | 'acetyl_coa' | 'atp';

export type GameScreenState =
  | 'TITLE'
  | 'PLAYING'
  | 'QUIZ_GATE'
  | 'GAME_OVER'
  | 'VICTORY';

export interface Platform {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind:
    | 'solid'
    | 'membrane_wall'
    | 'cytoplasm'
    | 'ribosome'
    | 'pathway'
    | 'cristae'
    | 'matrix'
    | 'factory'
    | 'altar';
  label?: string;
  oneWay?: boolean;
  /** Optional moving platform kinematics */
  moveAxis?: 'x' | 'y';
  moveRange?: number;
  moveSpeed?: number;
  movePhase?: number;
  /** Optional dynamic bridge that only becomes solid when unlocked */
  requiresMachineId?: string;
  /** Computed current frame position (falls back to x/y) */
  currX?: number;
  currY?: number;
  prevX?: number;
  prevY?: number;
}

export type CollectibleKind =
  | 'atp_coin'
  | 'glucose_shard'
  | 'coa_token'
  | 'energy_carrier'
  | 'oxygen'
  | 'heart';

export interface Collectible {
  id: string;
  kind: CollectibleKind;
  x: number;
  y: number;
  label: string;
  value: number; // ATP score value
  collected: boolean;
  bobOffset: number;
}

export interface Hazard {
  id: string;
  kind: 'acid_blob' | 'toxin_spike' | 'radical_spark' | 'ion_barrier';
  x: number;
  y: number;
  w: number;
  h: number;
  baseX: number;
  baseY: number;
  patrolAxis: 'none' | 'x' | 'y';
  patrolRange: number;
  patrolSpeed: number;
  phase: number;
  label?: string;
}

export interface Updraft {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  power: number;
  label: string;
}

export interface CheckpointNode {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  activated: boolean;
  label: string;
}

export interface MachineNode {
  id: 'piston' | 'protein' | 'pump';
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  powered: boolean;
  progress: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  label?: string;
  gravity?: number;
}

export interface FloatingPopup {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface StageQuiz {
  stageId: StageId;
  question: string;
  options: string[];
  correctIndex: number;
  hint: string;
  reactionEquation: string;
  rewardSummary: string;
}

export interface StageMeta {
  id: StageId;
  shortTitle: string;
  title: string;
  location: string;
  startingForm: PlayerForm;
  goalSummary: string;
  mitoStartLine: string;
  accentColor: string;
}

export interface StageRuntimeState {
  stageId: StageId;
  lives: number;
  maxLives: number;
  atpScore: number;
  stageAtpEarned: number;
  player: {
    x: number;
    y: number;
    w: number;
    h: number;
    vx: number;
    vy: number;
    facing: 1 | -1;
    onGround: boolean;
    coyoteTimer: number;
    jumpBuffer: number;
    dashTimer: number;
    dashCooldown: number;
    invulnTimer: number;
    squashX: number;
    squashY: number;
    form: PlayerForm;
    animTime: number;
    transformFlash: number;
    spawnX: number;
    spawnY: number;
  };
  platforms: Platform[];
  collectibles: Collectible[];
  hazards: Hazard[];
  updrafts: Updraft[];
  checkpoints: CheckpointNode[];
  machines: MachineNode[];
  // Stage-specific mechanics
  splitterTriggered: boolean; // Stage 1: Pyruvate splitter
  pyruvateProcessed: boolean; // Stage 2: CoA converter
  krebsTurns: number; // Stage 3: Krebs wheel checkpoints
  turbineActivated: boolean; // Stage 4: ATP Synthase turbine
  turbineSpin: number;
  foodHopperTriggered: boolean; // Stage 5: Food -> Glucose -> ATP conveyor
  conveyorOrbX: number;
  heavyGateProgress: number; // Stage 5: Muscle piston gate
  exitUnlocked: boolean;
  screenShake: number;
  mitoBubble: string;
  mitoTimer: number;
  particles: Particle[];
  popups: FloatingPopup[];
  elapsedSeconds: number;
}
