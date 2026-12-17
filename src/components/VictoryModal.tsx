import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { PlayerStats, GrammarCategory, PlayerProgress } from '../types/game';
import { Trophy, Clock, CheckCircle2, RotateCcw, Home, BookOpen, Star, Sparkles } from 'lucide-react';
import { computeCategoryMastery } from '../game/rules';

interface VictoryModalProps {
  stats: PlayerStats;
  timeSeconds: number;
  progress: PlayerProgress;
  isNewHeightRecord: boolean;
  racePlacement?: { place: number; totalRacers: number; winnerName: string | null } | null;
  onPlayAgain: () => void;
  onOpenStudyHub: () => void;
  onReturnTitle: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  stats,
  timeSeconds,
  progress,
  isNewHeightRecord,
  racePlacement,
  onPlayAgain,
  onOpenStudyHub,
  onReturnTitle
}) => {
  useEffect(() => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
      const timer = setTimeout(() => {
        confetti({
          particleCount: 50,
          angle: 60,
          spread: 55,
          origin: { x: 0 }
        });
        confetti({
          particleCount: 50,
          angle: 120,
          spread: 55,
          origin: { x: 1 }
        });
      }, 350);
      return () => clearTimeout(timer);
    } catch {
      // ignore
    }
  }, []);

  const accuracy =
    stats.totalAnswers > 0
      ? Math.round((stats.correctAnswers / stats.totalAnswers) * 100)
      : 100;

  const categoryMastery = computeCategoryMastery(stats.categoryStats);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85">
      <div className="w-full max-w-lg bg-stone-950 border border-amber-500/60 rounded-2xl p-6 md:p-8 shadow-[0_24px_60px_rgba(0,0,0,0.85)] text-white relative">
        <div className="text-center mb-5">
          <div className="inline-flex p-3 bg-gradient-to-br from-amber-500 to-amber-700 rounded-xl shadow-lg mb-3 border border-amber-300/40">
            <Trophy className="w-9 h-9 text-stone-950" />
          </div>
          {isNewHeightRecord && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 mb-2 bg-amber-500/15 border border-amber-400/45 rounded-lg text-xs font-bold text-amber-300 uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" /> New Personal Best Climb
            </div>
          )}
          <h2 className="font-display text-3xl font-bold uppercase tracking-wide text-amber-300">
            {racePlacement
              ? racePlacement.place === 1
                ? '1st Place Summit Champion'
                : `Finished #${racePlacement.place} of ${racePlacement.totalRacers}`
              : 'Summit Conquered'}
          </h2>
          <p className="text-stone-300 text-sm mt-1">
            {racePlacement && racePlacement.place > 1 && racePlacement.winnerName
              ? `${racePlacement.winnerName} reached 100m first, and you climbed ${Math.round(stats.height)}m above the lava.`
              : `You reached ${Math.round(stats.height)}m at the summit and outclimbed the rising magma.`}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="bg-stone-900/90 border border-stone-800 rounded-xl p-3 text-center">
            <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400 flex items-center justify-center gap-1">
              <Clock className="w-3 h-3" /> Time
            </div>
            <div className="text-xl font-bold font-mono text-white tabular-nums mt-1">
              {formatTime(timeSeconds)}
            </div>
          </div>

          <div className="bg-stone-900/90 border border-stone-800 rounded-xl p-3 text-center">
            <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400 flex items-center justify-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> Accuracy
            </div>
            <div className="text-xl font-bold font-mono text-emerald-400 tabular-nums mt-1">
              {accuracy}%
            </div>
          </div>

          <div className="bg-stone-900/90 border border-stone-800 rounded-xl p-3 text-center">
            <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400 flex items-center justify-center gap-1">
              <Star className="w-3 h-3 text-amber-400" /> Score
            </div>
            <div className="text-xl font-bold font-mono text-amber-400 tabular-nums mt-1">
              {stats.score.toLocaleString()}
            </div>
          </div>
        </div>

        <div className="bg-stone-900/80 border border-amber-500/25 rounded-xl px-4 py-2.5 mb-5 flex items-center justify-between text-xs">
          <div>
            <span className="text-stone-400">Highest Climb: </span>
            <span className="font-bold font-mono text-amber-300 tabular-nums">{progress.highestOverallHeight}m</span>
          </div>
          <div>
            <span className="text-stone-400">Total Climbed: </span>
            <span className="font-bold font-mono text-white tabular-nums">{progress.totalMetersClimbed.toLocaleString()}m</span>
          </div>
          <div>
            <span className="text-stone-400">Wins: </span>
            <span className="font-bold font-mono text-emerald-300 tabular-nums">{progress.racesWon}</span>
          </div>
        </div>

        <div className="bg-stone-900/75 border border-stone-800 rounded-xl p-4 mb-6">
          <div className="text-xs font-bold uppercase tracking-wider text-amber-300 mb-2.5 flex justify-between items-center">
            <span>Grammar Category Mastery</span>
            <span className="text-[10px] text-stone-400 font-normal">This Climb</span>
          </div>

          <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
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
            onClick={onPlayAgain}
            className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-amber-600 to-red-700 hover:from-amber-500 hover:to-red-600 text-white font-bold text-sm uppercase rounded-xl border border-amber-300/45 transition shadow-lg cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" /> Play Again
          </button>

          <button
            onClick={onOpenStudyHub}
            className="flex items-center justify-center gap-2 py-3 px-4 bg-stone-900 hover:bg-stone-800 text-stone-100 font-semibold text-sm rounded-xl border border-stone-700 transition cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4 text-amber-400" /> Study Hub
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
