import { useState } from 'react';
import { RotateCcw } from 'lucide-react';

interface VictoryBoardProps {
  totalAtp: number;
  livesRemaining: number;
  firstTryCorrect: number;
  onPlayAgain: () => void;
}

const CYCLE_STEPS = [
  {
    id: 'food',
    label: '1. Food',
    detail: 'Food supplies carbohydrates and energy-rich nutrients to fuel organisms.',
  },
  {
    id: 'nutrients',
    label: '2. Nutrients',
    detail: 'Digestion breaks food down into single Glucose molecules (C₆H₁₂O₆).',
  },
  {
    id: 'cell',
    label: '3. Cell',
    detail: 'Glucose enters the cell cytoplasm where Glycolysis begins.',
  },
  {
    id: 'respiration',
    label: '4. Cellular Respiration',
    detail: 'Pyruvate, the Krebs Cycle, and Oxygen in the Mitochondrion unlock chemical energy.',
  },
  {
    id: 'atp',
    label: '5. ATP',
    detail: 'The Electron Transport Chain spins out high-energy ATP molecules.',
  },
  {
    id: 'work',
    label: '6. Cellular Work',
    detail: 'ATP powers muscle contraction, protein building, and active ion transport!',
  },
];

export function VictoryBoard({
  totalAtp,
  livesRemaining,
  firstTryCorrect,
  onPlayAgain,
}: VictoryBoardProps) {
  const [selectedStep, setSelectedStep] = useState(0);
  const [imgError, setImgError] = useState(false);

  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#070D18]/90 backdrop-blur-sm p-4 sm:p-6 overflow-y-auto">
      <div className="w-full max-w-4xl bg-[#0E1728] border border-slate-700/80 rounded-xl p-5 sm:p-7 shadow-2xl my-auto">
        <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-slate-800 pb-3.5">
          <div>
            <p className="text-xs font-medium text-amber-400">
              Adventure Complete · Cellular Energy Factory
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-white">
              ATP Factory Powered!
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm font-mono-tabular text-slate-200">
            <span className="text-amber-300 font-semibold">Total ATP: {totalAtp}</span>
            <span className="text-slate-600">·</span>
            <span>Lives Left: {livesRemaining}/3</span>
            <span className="text-slate-600">·</span>
            <span>First-Try Quizzes: {firstTryCorrect}/5</span>
          </div>
        </div>

        {/* Visual Energy Cycle Diagram + Interactive Step Strip */}
        <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 rounded-lg overflow-hidden border border-slate-800 bg-[#08101C] flex items-center justify-center">
            {!imgError ? (
              <img
                src="/src/assets/images/energy_factory_cycle_1795874036015.jpg"
                alt="Cellular energy flow from food to glucose, mitochondrion, ATP coins, and cellular work"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover max-h-[250px]"
              />
            ) : (
              <div className="p-6 text-center text-sm text-slate-300">
                Food → Glucose → Cell → Mitochondrion → ATP → Cellular Work
              </div>
            )}
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-slate-400">
                Click any step in the Cellular Energy Cycle:
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {CYCLE_STEPS.map((step, idx) => {
                  const active = selectedStep === idx;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => setSelectedStep(idx)}
                      className={`px-3 py-2 text-left text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap truncate ${
                        active
                          ? 'bg-amber-400/15 text-amber-300 border-amber-400/60'
                          : 'bg-slate-900/90 text-slate-300 border-slate-800 hover:border-slate-700 hover:text-white'
                      }`}
                    >
                      {step.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-lg bg-slate-900/90 border border-slate-800 p-3.5">
              <div className="text-xs font-semibold text-amber-300">
                {CYCLE_STEPS[selectedStep].label}
              </div>
              <p className="mt-1 text-sm text-slate-200 leading-relaxed">
                {CYCLE_STEPS[selectedStep].detail}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs font-mono-tabular text-slate-300">
            C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O + ATP Energy
          </p>
          <button
            type="button"
            onClick={onPlayAgain}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Play Again
          </button>
        </div>
      </div>
    </div>
  );
}
