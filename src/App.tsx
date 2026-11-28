import { useState } from 'react';
import { GameStage } from './components/GameStage';
import { STAGE_METAS } from './game/levels';
import { StageId } from './game/types';

const STAGE_IDS: StageId[] = [1, 2, 3, 4, 5];

export default function App() {
  const [currentStage, setCurrentStage] = useState<StageId>(1);
  const [resetSignal, setResetSignal] = useState(0);

  const handleSelectStage = (id: StageId) => {
    if (id === currentStage) {
      setResetSignal((n) => n + 1);
    } else {
      setCurrentStage(id);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#09111E] text-slate-100">
      {/* Three-Zone Top Bar */}
      <header className="w-full border-b border-slate-800/80 bg-[#0A1322]">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setCurrentStage(1);
              setResetSignal((n) => n + 1);
            }}
            className="text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 font-display"
          >
            Glucose Run
          </a>

          {/* Zone 2: 5 concise single-line Stage links */}
          <nav
            aria-label="Stage Navigation"
            className="flex items-center gap-4 sm:gap-6 text-sm font-medium overflow-x-auto"
          >
            {STAGE_IDS.map((id) => {
              const isActive = currentStage === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelectStage(id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 cursor-pointer ${
                    isActive
                      ? 'text-amber-300 border-amber-400'
                      : 'text-slate-400 border-transparent hover:text-slate-100'
                  }`}
                >
                  {id}. {STAGE_METAS[id].title}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setResetSignal((n) => n + 1)}
              className="px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Restart Stage
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <GameStage
          currentStage={currentStage}
          resetSignal={resetSignal}
          onSelectStage={setCurrentStage}
        />
      </main>
    </div>
  );
}
