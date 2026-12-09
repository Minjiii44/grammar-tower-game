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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
      <div className="w-full max-w-lg bg-stone-900 border-2 border-yellow-400 rounded-3xl p-6 md:p-8 shadow-[0_20px_50px_rgba(255,200,0,0.4)] text-white relative">
        {/* Header Ribbon */}
        <div className="text-center mb-5">
          <div className="inline-flex p-3 bg-gradient-to-br from-amber-400 to-yellow-600 rounded-2xl shadow-lg mb-3">
            <Trophy className="w-10 h-10 text-stone-950" />
          </div>
          {isNewHeightRecord && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 mb-2 bg-amber-400/20 border border-amber-300/60 rounded-lg text-xs font-black text-amber-300 uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" /> New Personal Best Climb!
            </div>
          )}
          <h2 className="text-3xl font-black uppercase tracking-wider text-yellow-400 drop-shadow">
            {racePlacement
              ? racePlacement.place === 1
                ? '1ST PLACE CHAMPION!'
                : `FINISHED #${racePlacement.place} OF ${racePlacement.totalRacers}`
              : 'SUMMIT CONQUERED!'}
          </h2>
          <p className="text-stone-300 text-sm mt-1">
            {racePlacement && racePlacement.place > 1 && racePlacement.winnerName
              ? `${racePlacement.winnerName} reached 100m first, and you climbed ${Math.round(stats.height)}m to escape the lava!`
              : `You climbed ${Math.round(stats.height)}m to the top and escaped the rising lava!`}
          </p>
        </div>

        {/* Hero Stat Grid */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="bg-black/60 border border-white/10 rounded-2xl p-3 text-center">
            <div className="text-[10px] font-bold uppercase text-stone-400 flex items-center justify-center gap-1">
              <Clock className="w-3 h-3" /> Time
            </div>
            <div className="text-xl font-black text-white tabular-nums mt-1">
              {formatTime(timeSeconds)}
            </div>
          </div>

          <div className="bg-black/60 border border-white/10 rounded-2xl p-3 text-center">
            <div className="text-[10px] font-bold uppercase text-stone-400 flex items-center justify-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> Accuracy
            </div>
            <div className="text-xl font-black text-emerald-400 tabular-nums mt-1">
              {accuracy}%
            </div>
          </div>

          <div className="bg-black/60 border border-white/10 rounded-2xl p-3 text-center">
            <div className="text-[10px] font-bold uppercase text-stone-400 flex items-center justify-center gap-1">
              <Star className="w-3 h-3 text-amber-400" /> Score
            </div>
            <div className="text-xl font-black text-amber-400 tabular-nums mt-1">
              {stats.score.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Saved Lifetime Progress Banner */}
        <div className="bg-amber-950/40 border border-amber-400/30 rounded-xl px-4 py-2.5 mb-5 flex items-center justify-between text-xs">
          <div>
            <span className="text-stone-400">Highest Climb: </span>
            <span className="font-black text-amber-300 tabular-nums">{progress.highestOverallHeight}m</span>
          </div>
          <div>
            <span className="text-stone-400">Total Climbed: </span>
            <span className="font-black text-white tabular-nums">{progress.totalMetersClimbed.toLocaleString()}m</span>
          </div>
          <div>
            <span className="text-stone-400">Wins: </span>
            <span className="font-black text-emerald-300 tabular-nums">{progress.racesWon}</span>
          </div>
        </div>

        {/* Grammar Mastery Breakdown */}
        <div className="bg-black/50 border border-white/10 rounded-2xl p-4 mb-6">
          <div className="text-xs font-black uppercase text-amber-300 mb-2.5 flex justify-between items-center">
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
                  <div className="w-24 h-2 bg-stone-800 rounded-full overflow-hidden">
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

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            data-start="true"
            onClick={onPlayAgain}
            className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-amber-500 to-red-600 hover:from-amber-400 hover:to-red-500 text-white font-black text-sm uppercase rounded-xl border border-yellow-300 transition shadow-lg cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Play Again
          </button>

          <button
            onClick={onOpenStudyHub}
            className="flex items-center justify-center gap-2 py-3 px-4 bg-indigo-900/80 hover:bg-indigo-800 text-indigo-100 font-bold text-sm rounded-xl border border-indigo-400/30 transition cursor-pointer"
          >
            <BookOpen className="w-4 h-4" /> Study Hub
          </button>

          <button
            onClick={onReturnTitle}
            className="flex items-center justify-center gap-2 py-3 px-4 bg-stone-800 hover:bg-stone-700 text-stone-200 font-bold text-sm rounded-xl border border-white/10 transition cursor-pointer"
          >
            <Home className="w-4 h-4" /> Menu
          </button>
        </div>
      </div>
    </div>
  );
};
