import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Gamepad2,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { InputState, stepStageSimulation } from '../game/engine';
import {
  createInitialStageState,
  STAGE_HEIGHT,
  STAGE_METAS,
  STAGE_QUIZZES,
  STAGE_WIDTH,
} from '../game/levels';
import { renderStageCanvas } from '../game/renderer';
import { sound } from '../game/sound';
import {
  GameScreenState,
  PlayerForm,
  StageId,
  StageRuntimeState,
} from '../game/types';
import { VictoryBoard } from './VictoryBoard';

interface GameStageProps {
  currentStage: StageId;
  resetSignal: number;
  onSelectStage: (stage: StageId) => void;
}

interface HudSnapshot {
  lives: number;
  maxLives: number;
  atpScore: number;
  form: PlayerForm;
  mitoBubble: string;
  dashReady: boolean;
  progressText: string;
}

function getProgressText(state: StageRuntimeState): string {
  if (state.stageId === 1) {
    const shards = state.collectibles.filter((c) => c.kind === 'glucose_shard');
    const got = shards.filter((c) => c.collected).length;
    return `Glucose Shards: ${got}/${shards.length} · Pyruvate Split: ${
      state.splitterTriggered ? 'Done' : 'Pending'
    }`;
  }
  if (state.stageId === 2) {
    const coas = state.collectibles.filter((c) => c.kind === 'coa_token');
    const got = coas.filter((c) => c.collected).length;
    return `CoA Catalysts: ${got}/${coas.length} · Acetyl-CoA: ${
      state.pyruvateProcessed ? 'Formed' : 'Pending'
    }`;
  }
  if (state.stageId === 3) {
    const carriers = state.collectibles.filter((c) => c.kind === 'energy_carrier');
    const got = carriers.filter((c) => c.collected).length;
    return `Krebs Nodes: ${state.krebsTurns}/3 · Carriers: ${got}/${carriers.length}`;
  }
  if (state.stageId === 4) {
    const oxygens = state.collectibles.filter((c) => c.kind === 'oxygen');
    const got = oxygens.filter((c) => c.collected).length;
    return `Oxygen (O₂): ${got}/${oxygens.length} · ATP Turbine: ${
      state.turbineActivated ? 'Ignited' : 'Standby'
    }`;
  }
  const powered = state.machines.filter((m) => m.powered).length;
  return `Machines Powered: ${powered}/${state.machines.length} · Altar: ${
    state.exitUnlocked ? 'Unlocked' : 'Locked'
  }`;
}

function extractHud(state: StageRuntimeState): HudSnapshot {
  return {
    lives: state.lives,
    maxLives: state.maxLives,
    atpScore: state.atpScore,
    form: state.player.form,
    mitoBubble: state.mitoBubble,
    dashReady: state.player.dashCooldown <= 0,
    progressText: getProgressText(state),
  };
}

const FORM_NAMES: Record<PlayerForm, string> = {
  glucose: 'Glucose (C₆H₁₂O₆)',
  pyruvate: 'Pyruvate (2× 3C)',
  acetyl_coa: 'Acetyl-CoA',
  atp: 'ATP Energy Bolt',
};

export function GameStage({ currentStage, resetSignal, onSelectStage }: GameStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<StageRuntimeState>(createInitialStageState(currentStage, 3, 0));
  const inputRef = useRef<InputState>({
    left: false,
    right: false,
    up: false,
    down: false,
    jumpPressed: false,
    dashPressed: false,
  });

  const [screen, setScreen] = useState<GameScreenState>('TITLE');
  const [muted, setMuted] = useState(false);
  const [showTouchPad, setShowTouchPad] = useState(false);
  const [hud, setHud] = useState<HudSnapshot>(() => extractHud(stateRef.current));

  // Quiz Gate state
  const [quizSelected, setQuizSelected] = useState<number | null>(null);
  const [quizSolved, setQuizSolved] = useState(false);
  const [quizWrongAttempted, setQuizWrongAttempted] = useState(false);
  const [firstTryCorrectCount, setFirstTryCorrectCount] = useState(0);

  // Track intentional stage advancement so lives/ATP carry over cleanly
  const pendingTransitionRef = useRef<{ lives: number; atp: number } | null>(null);

  // Image fallbacks
  const [heroImgErr, setHeroImgErr] = useState(false);
  const [mitoImgErr, setMitoImgErr] = useState(false);

  const startStage = useCallback(
    (
      targetStage: StageId,
      nextScreen: GameScreenState = 'PLAYING',
      carryLives = 3,
      carryAtp = 0
    ) => {
      const fresh = createInitialStageState(targetStage, carryLives, carryAtp);
      stateRef.current = fresh;
      setHud(extractHud(fresh));
      setQuizSelected(null);
      setQuizSolved(false);
      setQuizWrongAttempted(false);
      setScreen(nextScreen);
    },
    []
  );

  // Handle stage navigation or external Restart button
  useEffect(() => {
    const isInitialMount = screen === 'TITLE' && currentStage === 1 && resetSignal === 0;
    if (isInitialMount) {
      startStage(1, 'TITLE', 3, 0);
    } else if (pendingTransitionRef.current) {
      const { lives, atp } = pendingTransitionRef.current;
      pendingTransitionRef.current = null;
      startStage(currentStage, 'PLAYING', lives, atp);
    } else {
      const prevAtp =
        currentStage === stateRef.current.stageId
          ? Math.max(0, stateRef.current.atpScore - stateRef.current.stageAtpEarned)
          : stateRef.current.atpScore;
      startStage(currentStage, 'PLAYING', 3, prevAtp);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStage, resetSignal]);

  // Keyboard bindings
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const code = e.code;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
        e.preventDefault();
      }

      if (code === 'KeyR' && (screen === 'PLAYING' || screen === 'GAME_OVER')) {
        const baseAtp = Math.max(0, stateRef.current.atpScore - stateRef.current.stageAtpEarned);
        startStage(currentStage, 'PLAYING', 3, baseAtp);
        return;
      }

      if (code === 'KeyM') {
        setMuted((prev) => {
          sound.muted = !prev;
          return !prev;
        });
        return;
      }

      if (code === 'ArrowLeft' || code === 'KeyA') inputRef.current.left = true;
      if (code === 'ArrowRight' || code === 'KeyD') inputRef.current.right = true;
      if (code === 'ArrowDown' || code === 'KeyS') inputRef.current.down = true;
      if (code === 'ArrowUp' || code === 'KeyW' || code === 'Space') {
        if (!inputRef.current.up) inputRef.current.jumpPressed = true;
        inputRef.current.up = true;
      }
      if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyE') {
        inputRef.current.dashPressed = true;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const code = e.code;
      if (code === 'ArrowLeft' || code === 'KeyA') inputRef.current.left = false;
      if (code === 'ArrowRight' || code === 'KeyD') inputRef.current.right = false;
      if (code === 'ArrowDown' || code === 'KeyS') inputRef.current.down = false;
      if (code === 'ArrowUp' || code === 'KeyW' || code === 'Space') inputRef.current.up = false;
    };

    const handleBlur = () => {
      inputRef.current.left = false;
      inputRef.current.right = false;
      inputRef.current.up = false;
      inputRef.current.down = false;
      inputRef.current.jumpPressed = false;
      inputRef.current.dashPressed = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, [currentStage, screen, startStage]);

  // 60fps simulation & render loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let hudSyncAcc = 0;

    const tick = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');

      if (screen === 'PLAYING') {
        stepStageSimulation(stateRef.current, inputRef.current, dt, {
          onReachExitGate: () => {
            setHud(extractHud(stateRef.current));
            setQuizSelected(null);
            setQuizSolved(false);
            setQuizWrongAttempted(false);
            setScreen('QUIZ_GATE');
          },
          onGameOver: () => {
            setHud(extractHud(stateRef.current));
            setScreen('GAME_OVER');
          },
        });
        inputRef.current.jumpPressed = false;
        inputRef.current.dashPressed = false;

        hudSyncAcc += dt;
        if (hudSyncAcc >= 0.1) {
          hudSyncAcc = 0;
          setHud(extractHud(stateRef.current));
        }
      }

      if (ctx) {
        renderStageCanvas(ctx, stateRef.current);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [screen]);

  const toggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      sound.muted = next;
      return next;
    });
  };

  const handleAnswerQuiz = (idx: number) => {
    const quiz = STAGE_QUIZZES[currentStage];
    setQuizSelected(idx);
    if (idx === quiz.correctIndex) {
      if (!quizSolved) {
        setQuizSolved(true);
        sound.playQuizCorrect();
        stateRef.current.atpScore += 5;
        setHud(extractHud(stateRef.current));
        if (!quizWrongAttempted) {
          setFirstTryCorrectCount((c) => c + 1);
        }
      }
    } else {
      setQuizWrongAttempted(true);
      sound.playQuizWrong();
    }
  };

  const handleNextAfterQuiz = () => {
    if (currentStage < 5) {
      const nextStage = (currentStage + 1) as StageId;
      pendingTransitionRef.current = {
        lives: stateRef.current.lives,
        atp: stateRef.current.atpScore,
      };
      onSelectStage(nextStage);
    } else {
      setScreen('VICTORY');
    }
  };

  const meta = STAGE_METAS[currentStage];
  const quiz = STAGE_QUIZZES[currentStage];

  return (
    <section className="w-full max-w-[1160px] mx-auto px-4 sm:px-6 pt-3.5 pb-8">
      {/* Compact Unboxed Game HUD Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-800/80">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <h1 className="text-lg sm:text-xl font-bold text-white tracking-tight">
              {meta.shortTitle}: {meta.title}
            </h1>
            <span className="text-xs text-slate-400 font-medium">{meta.location}</span>
          </div>
          <p className="mt-0.5 text-xs sm:text-sm font-mono-tabular text-slate-300">
            <span className="text-rose-400 font-semibold">
              Lives: {'♥'.repeat(hud.lives)}
              {'♡'.repeat(Math.max(0, hud.maxLives - hud.lives))} ({hud.lives}/3)
            </span>
            <span className="mx-2 text-slate-600">·</span>
            <span className="text-amber-300 font-semibold">ATP Score: {hud.atpScore}</span>
            <span className="mx-2 text-slate-600">·</span>
            <span className="text-sky-300">{FORM_NAMES[hud.form]}</span>
            <span className="mx-2 text-slate-600">·</span>
            <span>{hud.progressText}</span>
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowTouchPad((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showTouchPad
                ? 'bg-slate-800 text-amber-300 border-amber-500/40'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700 hover:text-white'
            }`}
          >
            <Gamepad2 className="w-3.5 h-3.5" />
            Touch Pad
          </button>
          <button
            type="button"
            onClick={toggleMute}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700 hover:text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            {muted ? 'Muted' : 'Sound On'}
          </button>
        </div>
      </div>

      {/* Main 16:9 Interactive Game Canvas Viewport */}
      <div className="relative mt-3.5 w-full aspect-[1120/600] bg-[#0B1422] border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
        <canvas
          ref={canvasRef}
          width={STAGE_WIDTH}
          height={STAGE_HEIGHT}
          className="w-full h-full block select-none"
        />

        {/* Title Screen Overlay */}
        {screen === 'TITLE' && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#070D18]/88 backdrop-blur-sm p-4 sm:p-6 overflow-y-auto">
            <div className="w-full max-w-4xl bg-[#0E1728] border border-slate-700/80 rounded-xl overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-12 items-stretch">
              <div className="md:col-span-5 relative bg-[#081220] min-h-[200px]">
                {!heroImgErr ? (
                  <img
                    src="/src/assets/images/cellville_hero_banner_1795874033828.jpg"
                    alt="Glucose leaping toward the Mitochondrion inside Cellville"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgErr(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-6 bg-gradient-to-br from-cyan-950 via-slate-900 to-amber-950 text-amber-300 font-display text-xl text-center">
                    Glucose Run: Cellville
                  </div>
                )}
              </div>

              <div className="md:col-span-7 p-5 sm:p-7 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-medium text-amber-400">
                    Cellular Respiration · Platformer Adventure
                  </p>
                  <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-white">
                    Glucose Run: Journey to ATP
                  </h2>
                  <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">
                    Jump, dash, collect ATP &amp; molecules, dodge cellular hazards, and unlock each
                    stage gate to power the entire ATP Factory!
                  </p>

                  <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {([1, 2, 3, 4, 5] as StageId[]).map((id) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          setFirstTryCorrectCount(0);
                          onSelectStage(id);
                          startStage(id, 'PLAYING', 3, 0);
                        }}
                        className="rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 hover:border-amber-400/50 p-2.5 transition-colors text-left cursor-pointer"
                      >
                        <div className="text-[11px] font-mono-tabular text-amber-300">
                          {STAGE_METAS[id].shortTitle}
                        </div>
                        <div className="text-xs font-semibold text-white truncate">
                          {STAGE_METAS[id].title}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4">
                  <p className="text-xs font-mono-tabular text-slate-400">
                    Move: WASD / Arrows · Dash: Shift / E
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setFirstTryCorrectCount(0);
                      startStage(1, 'PLAYING', 3, 0);
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    Start Adventure
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Stage Gate Science Question Modal */}
        {screen === 'QUIZ_GATE' && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#070D18]/88 backdrop-blur-sm p-4 sm:p-6">
            <div className="w-full max-w-2xl bg-[#0E1728] border border-slate-700/80 rounded-xl p-5 sm:p-7 shadow-2xl">
              <div className="flex items-center gap-3 border-b border-slate-800 pb-3.5">
                <div className="w-11 h-11 rounded-lg overflow-hidden border border-amber-400/40 bg-slate-900 shrink-0">
                  {!mitoImgErr ? (
                    <img
                      src="/src/assets/images/mito_guide_mascot_1795874034617.jpg"
                      alt="Mito Guide"
                      referrerPolicy="no-referrer"
                      onError={() => setMitoImgErr(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs font-bold text-amber-300">
                      MITO
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-xs font-medium text-amber-400">
                    {meta.shortTitle} Gate Check · Answer to Unlock Next Stage
                  </p>
                  <h2 className="text-lg sm:text-xl font-bold text-white">
                    {quiz.question}
                  </h2>
                </div>
              </div>

              <div className="mt-4 space-y-2.5">
                {quiz.options.map((opt, idx) => {
                  const isPicked = quizSelected === idx;
                  const isCorrectOpt = idx === quiz.correctIndex;
                  let btnStyle =
                    'bg-slate-900/90 border-slate-700/80 text-slate-200 hover:bg-slate-800 hover:border-amber-400/50';
                  if (quizSolved && isCorrectOpt) {
                    btnStyle = 'bg-emerald-950/80 border-emerald-400 text-emerald-200';
                  } else if (isPicked && !isCorrectOpt) {
                    btnStyle = 'bg-rose-950/80 border-rose-400 text-rose-200';
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={quizSolved}
                      onClick={() => handleAnswerQuiz(idx)}
                      className={`w-full min-h-[44px] px-4 py-2.5 text-left text-sm font-medium rounded-lg border transition-colors flex items-center justify-between gap-3 cursor-pointer ${btnStyle}`}
                    >
                      <span>{opt}</span>
                      {quizSolved && isCorrectOpt && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {quizSelected !== null && !quizSolved && (
                <p className="mt-3 text-xs sm:text-sm text-amber-300 bg-amber-950/35 border border-amber-500/30 rounded-lg px-3.5 py-2">
                  {quiz.hint}
                </p>
              )}

              {quizSolved && (
                <div className="mt-4 rounded-lg bg-emerald-950/40 border border-emerald-500/40 px-4 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-emerald-300">
                      Correct! +5 Bonus ATP Earned
                    </span>
                    <span className="text-xs font-mono-tabular text-amber-300">
                      {quiz.reactionEquation}
                    </span>
                  </div>
                  <p className="mt-1 text-xs sm:text-sm text-slate-200">
                    {quiz.rewardSummary}
                  </p>
                </div>
              )}

              <div className="mt-5 flex items-center justify-end gap-3">
                <button
                  type="button"
                  disabled={!quizSolved}
                  onClick={handleNextAfterQuiz}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    quizSolved
                      ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {currentStage < 5 ? `Next: Stage ${currentStage + 1}` : 'Finish Adventure'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Game Over (0 Lives) Modal */}
        {screen === 'GAME_OVER' && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#070D18]/88 backdrop-blur-sm p-4">
            <div className="w-full max-w-md bg-[#0E1728] border border-rose-500/40 rounded-xl p-6 text-center shadow-2xl">
              <p className="text-xs font-medium text-rose-400">0 Lives Remaining</p>
              <h2 className="mt-1 text-2xl font-bold text-white">Out of Cellular Energy!</h2>
              <p className="mt-2 text-sm text-slate-300">
                Mito recharged your 3 lives. Dodge the hazards or use Dash (Shift / E) to zip right
                past them!
              </p>
              <button
                type="button"
                onClick={() => {
                  const baseAtp = Math.max(
                    0,
                    stateRef.current.atpScore - stateRef.current.stageAtpEarned
                  );
                  startStage(currentStage, 'PLAYING', 3, baseAtp);
                }}
                className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Retry {meta.shortTitle}
              </button>
            </div>
          </div>
        )}

        {/* Final Victory Board */}
        {screen === 'VICTORY' && (
          <VictoryBoard
            totalAtp={hud.atpScore}
            livesRemaining={hud.lives}
            firstTryCorrect={firstTryCorrectCount}
            onPlayAgain={() => {
              setFirstTryCorrectCount(0);
              onSelectStage(1);
              startStage(1, 'PLAYING', 3, 0);
            }}
          />
        )}
      </div>

      {/* Live Mito Guide & Controls Bar */}
      <div className="mt-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0E1728] border border-slate-800/90 rounded-xl px-4 py-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-lg overflow-hidden border border-amber-400/40 bg-slate-900 shrink-0">
            {!mitoImgErr ? (
              <img
                src="/src/assets/images/mito_guide_mascot_1795874034617.jpg"
                alt="Mito the Mitochondrion Guide"
                referrerPolicy="no-referrer"
                onError={() => setMitoImgErr(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[10px] font-bold text-amber-300">
                MITO
              </div>
            )}
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-semibold text-amber-400">Mito Guide</div>
            <p className="text-xs sm:text-sm text-slate-100 truncate">{hud.mitoBubble}</p>
          </div>
        </div>

        <div className="text-xs font-mono-tabular text-slate-400 shrink-0">
          <span>Move: A/D or ←/→</span>
          <span className="mx-2 text-slate-600">·</span>
          <span>Jump: W/↑/Space</span>
          <span className="mx-2 text-slate-600">·</span>
          <span className={hud.dashReady ? 'text-sky-300' : 'text-slate-500'}>
            Dash: Shift/E ({hud.dashReady ? 'Ready' : 'Charging'})
          </span>
        </div>
      </div>

      {/* Optional On-Screen Touch Pad */}
      {showTouchPad && (
        <div className="mt-3 flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-900/90 border border-slate-800">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onPointerDown={() => {
                inputRef.current.left = true;
              }}
              onPointerUp={() => {
                inputRef.current.left = false;
              }}
              onPointerLeave={() => {
                inputRef.current.left = false;
              }}
              className="w-14 h-12 flex items-center justify-center rounded-lg bg-slate-800 active:bg-amber-400 active:text-slate-950 text-white border border-slate-700 select-none cursor-pointer"
              aria-label="Move Left"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onPointerDown={() => {
                inputRef.current.right = true;
              }}
              onPointerUp={() => {
                inputRef.current.right = false;
              }}
              onPointerLeave={() => {
                inputRef.current.right = false;
              }}
              className="w-14 h-12 flex items-center justify-center rounded-lg bg-slate-800 active:bg-amber-400 active:text-slate-950 text-white border border-slate-700 select-none cursor-pointer"
              aria-label="Move Right"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onPointerDown={() => {
                inputRef.current.dashPressed = true;
              }}
              className="px-3.5 h-12 flex items-center justify-center gap-1 rounded-lg bg-slate-800 active:bg-sky-400 active:text-slate-950 text-sky-300 border border-slate-700 text-xs font-semibold select-none cursor-pointer"
            >
              <Zap className="w-4 h-4" />
              Dash
            </button>
            <button
              type="button"
              onPointerDown={() => {
                inputRef.current.down = true;
                inputRef.current.jumpPressed = true;
              }}
              onPointerUp={() => {
                inputRef.current.down = false;
              }}
              onPointerLeave={() => {
                inputRef.current.down = false;
              }}
              className="px-3.5 h-12 flex items-center justify-center gap-1 rounded-lg bg-slate-800 active:bg-sky-400 active:text-slate-950 text-slate-200 border border-slate-700 text-xs font-medium select-none cursor-pointer"
            >
              <ArrowDown className="w-4 h-4" />
              Drop
            </button>
            <button
              type="button"
              onPointerDown={() => {
                inputRef.current.up = true;
                inputRef.current.jumpPressed = true;
              }}
              onPointerUp={() => {
                inputRef.current.up = false;
              }}
              onPointerLeave={() => {
                inputRef.current.up = false;
              }}
              className="px-5 h-12 flex items-center justify-center gap-1.5 rounded-lg bg-amber-400 active:bg-amber-300 text-slate-950 font-semibold text-sm select-none cursor-pointer"
            >
              <ArrowUp className="w-4 h-4" />
              Jump
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
