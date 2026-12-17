import React from 'react';
import { PlayerStats, GrammarCategory, PlayerProgress } from '../types/game';
import { Flame, RotateCcw, Home, BookOpen, Sparkles } from 'lucide-react';
import { computeCategoryMastery } from '../game/rules';

interface GameOverModalProps {
  stats: PlayerStats;
  progress: PlayerProgress;
  isNewHeightRecord: boolean;
  onTryAgain: () => void;
  onOpenStudyHub: () => void;
  onReturnTitle: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  stats,
  progress,
  isNewHeightRecord,
  onTryAgain,
  onOpenStudyHub,
  onReturnTitle
}) => {
  const accuracy =
    stats.totalAnswers > 0
      ? Math.round((stats.correctAnswers / stats.totalAnswers) * 100)
      : 0;

  const categoryMastery = computeCategoryMastery(stats.categoryStats);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85">
      <div className="w-full max-w-lg bg-stone-950 border border-red-600/65 rounded-2xl p-6 md:p-8 shadow-[0_24px_60px_rgba(0,0,0,0.85)] text-white relative">
        <div className="text-center mb-5">
          <div className="inline-flex p-3 bg-gradient-to-br from-red-700 to-amber-700 rounded-xl shadow-lg mb-3 border border-red-400/35">
            <Flame className="w-9 h-9 text-amber-100" />
          </div>
          {isNewHeightRecord && (
            <div className="block mx-auto w-fit px-3 py-1 mb-2 bg-amber-500/15 border border-amber-400/45 rounded-lg text-xs font-bold text-amber-300 uppercase tracking-wider">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> New Personal Best Height
              </span>
            </div>
          )}
          <h2 className="font-display text-3xl font-bold uppercase tracking-wide text-red-400">
            Caught by the Magma
          </h2>
          <p className="text-stone-300 text-sm mt-1">
            You reached <span className="font-bold font-mono text-amber-400">{Math.round(stats.height)}m</span> before the rising lava overtook the tower.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="bg-stone-900/90 border border-stone-800 rounded-xl p-3 text-center">
            <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
              Height Reached
            </div>
            <div className="text-xl font-bold font-mono text-amber-400 tabular-nums mt-1">
              {Math.round(stats.height)}m
            </div>
          </div>

          <div className="bg-stone-900/90 border border-stone-800 rounded-xl p-3 text-center">
            <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
              Questions
            </div>
            <div className="text-xl font-bold font-mono text-white tabular-nums mt-1">
              {stats.correctAnswers}/{stats.totalAnswers}
            </div>
          </div>

          <div className="bg-stone-900/90 border border-stone-800 rounded-xl p-3 text-center">
            <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
              Accuracy
            </div>
            <div
              className={`text-xl font-bold font-mono tabular-nums mt-1 ${
                accuracy >= 70 ? 'text-emerald-400' : 'text-amber-400'
              }`}
            >
              {accuracy}%
            </div>
          </div>
        </div>

        <div className="bg-stone-900/80 border border-stone-800 rounded-xl px-4 py-2.5 mb-5 flex items-center justify-between text-xs">
          <div>
            <span className="text-stone-400">All-Time Best: </span>
            <span className="font-bold font-mono text-amber-300 tabular-nums">{progress.highestOverallHeight}m</span>
          </div>
          <div>
            <span className="text-stone-400">Lifetime Climbed: </span>
            <span className="font-bold font-mono text-white tabular-nums">{progress.totalMetersClimbed.toLocaleString()}m</span>
          </div>
          <div>
            <span className="text-stone-400">Best Score: </span>
            <span className="font-bold font-mono text-emerald-300 tabular-nums">{progress.bestScore.toLocaleString()}</span>
          </div>
        </div>

        <div className="bg-stone-900/75 border border-stone-800 rounded-xl p-4 mb-6">
          <div className="text-xs font-bold uppercase tracking-wider text-amber-300 mb-2.5 flex justify-between items-center">
            <span>Grammar Performance Breakdown</span>
            <span className="text-[10px] text-stone-400 font-normal">Saved to Profile</span>
          </div>

          <div className="space-y-2 max-h-32 overflow-y-auto pr-1">
            {(Object.entries(categoryMastery) as [GrammarCategory, number][]).map(([cat, pct]) => (
              <div key={cat} className="flex items-center justify-between text-xs">
                <span className="capitalize text-stone-300 truncate max-w-[180px]">
                  {cat.replace('-', ' ')}
                </span>
                <div className="flex items-center gap-2">
                  <div className="w-24 h-1.5 bg-stone-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        pct >= 80 ? 'bg-emerald-500' : pct >= 50 ? 'bg-amber-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-8 text-right font-mono font-bold tabular-nums text-white">
                    {pct}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            data-start="true"
            onClick={onTryAgain}
            className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-red-700 to-amber-600 hover:from-red-600 hover:to-amber-500 text-white font-bold text-sm uppercase rounded-xl border border-amber-300/40 transition shadow-lg cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" /> Try Again
          </button>

          <button
            onClick={onOpenStudyHub}
            className="flex items-center justify-center gap-2 py-3 px-4 bg-stone-900 hover:bg-stone-800 text-stone-100 font-semibold text-sm rounded-xl border border-stone-700 transition cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4 text-amber-400" /> Study Rules
          </button>

          <button
            onClick={onReturnTitle}
            className="flex items-center justify-center gap-2 py-3 px-4 bg-stone-900 hover:bg-stone-800 text-stone-300 font-semibold text-sm rounded-xl border border-stone-700 transition cursor-pointer whitespace-nowrap"
          >
            <Home className="w-4 h-4" /> Menu
          </button>
        </div>
      </div>
    </div>
  );
};
