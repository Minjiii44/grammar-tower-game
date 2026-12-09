import React, { useEffect } from 'react';
import { GrammarQuestion, GameMode } from '../types/game';
import { Flame, Pause, Volume2, VolumeX, Zap, CheckCircle2, AlertCircle, Trophy } from 'lucide-react';

export interface HUDCompetitor {
  id: string;
  name: string;
  height: number;
  isAlive?: boolean;
  hasFinished?: boolean;
  streak?: number;
}

interface GameplayHUDProps {
  currentQuestion: GrammarQuestion;
  questionNumber: number;
  onSubmitAnswer: (answer: string) => void;
  playerHeight: number;
  bestHeight: number;
  targetHeight: number;
  lavaHeight: number;
  score: number;
  streak: number;
  competitors: HUDCompetitor[];
  gameMode: GameMode;
  isMuted: boolean;
  onToggleMute: () => void;
  onPause: () => void;
  lastFeedback: { isCorrect: boolean; explanation: string; answer: string } | null;
}

export const GameplayHUD: React.FC<GameplayHUDProps> = ({
  currentQuestion,
  questionNumber,
  onSubmitAnswer,
  playerHeight,
  bestHeight,
  targetHeight,
  lavaHeight,
  score,
  streak,
  competitors,
  gameMode,
  isMuted,
  onToggleMute,
  onPause,
  lastFeedback
}) => {
  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onPause();
      } else if (e.key.toLowerCase() === 'm') {
        onToggleMute();
      } else if (['1', '2', '3', '4'].includes(e.key) && currentQuestion.options) {
        const idx = parseInt(e.key, 10) - 1;
        if (currentQuestion.options[idx]) {
          e.preventDefault();
          onSubmitAnswer(currentQuestion.options[idx]);
        }
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [currentQuestion, onSubmitAnswer, onPause, onToggleMute]);

  const lavaDistance = Math.max(0, playerHeight - lavaHeight);
  const isLavaCritical = lavaDistance < 4;
  const isNewBest = bestHeight > 0 && playerHeight > bestHeight;
  const optionCount = currentQuestion.options?.length || 0;

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-4 md:p-6 select-none z-10">
      {/* Top Perimeter Status Cluster */}
      <div className="flex flex-wrap sm:flex-nowrap justify-between items-start w-full gap-2">
        {/* Height, Personal Best & Score Cluster */}
        <div className="flex flex-col gap-1.5 pointer-events-auto">
          <div className="bg-black/80 border border-white/20 rounded-xl px-2.5 sm:px-4 py-1.5 sm:py-2 flex items-center gap-2 sm:gap-3 shadow-lg">
            <div>
              <div className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider text-stone-400">
                HEIGHT
              </div>
              <div className="text-lg sm:text-2xl font-black text-white tabular-nums flex items-baseline gap-1">
                <span>{Math.round(playerHeight)}m</span>
                {gameMode === 'race' && <span className="text-[10px] sm:text-xs text-stone-400">/ {targetHeight}m</span>}
              </div>
            </div>

            <div className="h-7 sm:h-8 w-px bg-white/20" />

            <div>
              <div className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider text-stone-400 flex items-center gap-1">
                <Trophy className="w-3 h-3 text-amber-400" /> BEST
              </div>
              <div className={`text-xs sm:text-sm font-black tabular-nums ${isNewBest ? 'text-emerald-400' : 'text-stone-200'}`}>
                {Math.max(Math.round(playerHeight), bestHeight)}m
                {isNewBest && <span className="ml-1 text-[10px] text-amber-300">NEW!</span>}
              </div>
            </div>

            <div className="h-7 sm:h-8 w-px bg-white/20" />

            <div>
              <div className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider text-stone-400">SCORE</div>
              <div className="text-base sm:text-xl font-black text-amber-400 tabular-nums">
                {score.toLocaleString()}
              </div>
            </div>

            {streak >= 2 && (
              <>
                <div className="h-8 w-px bg-white/20 hidden sm:block" />
                <div className="hidden sm:flex items-center gap-1 bg-amber-500/20 border border-amber-400/40 px-2 py-1 rounded-lg">
                  <Zap className="w-4 h-4 text-amber-300" />
                  <span className="text-xs font-black text-amber-300 tabular-nums">{streak}x STREAK</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Lava Proximity Danger Meter (Top Center on desktop, wraps cleanly below on mobile) */}
        {gameMode !== 'study' && (
          <div className="order-3 w-full sm:order-none sm:w-auto flex flex-col items-center pointer-events-auto">
            <div
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-black transition-all shadow-lg ${
                isLavaCritical
                  ? 'bg-red-600/95 border-yellow-300 text-white'
                  : lavaDistance < 8
                  ? 'bg-amber-600/85 border-amber-400/50 text-white'
                  : 'bg-black/75 border-white/10 text-stone-300'
              }`}
            >
              <Flame className={`w-4 h-4 ${isLavaCritical ? 'text-yellow-300' : 'text-red-400'}`} />
              <span className="tabular-nums">LAVA: {lavaDistance.toFixed(1)}m BELOW</span>
            </div>
          </div>
        )}

        {/* Utilities & Race Standings */}
        <div className="flex flex-col items-end gap-2 pointer-events-auto shrink-0">
          <div className="flex items-center gap-1.5">
            <button
              onClick={onToggleMute}
              className="p-2 bg-black/75 hover:bg-black/90 text-white border border-white/20 rounded-lg transition cursor-pointer"
              aria-label={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
            </button>
            <button
              onClick={onPause}
              className="p-2 bg-black/75 hover:bg-black/90 text-white border border-white/20 rounded-lg transition cursor-pointer"
              aria-label="Pause Game"
            >
              <Pause className="w-4 h-4 text-amber-300" />
            </button>
          </div>

          {competitors.length > 0 && (
            <div className="bg-black/80 border border-white/15 rounded-xl p-2.5 text-xs w-48 shadow-lg hidden sm:block">
              <div className="text-[9px] font-bold uppercase tracking-wider text-stone-400 mb-1 border-b border-white/10 pb-0.5 flex justify-between">
                <span>RACE STANDINGS</span>
                <span>{gameMode === 'race' ? '100m' : ''}</span>
              </div>
              <div className="flex flex-col gap-1 max-h-36 overflow-y-auto">
                {[
                  {
                    id: 'player-you',
                    name: 'YOU',
                    height: playerHeight,
                    isAlive: true,
                    hasFinished: playerHeight >= targetHeight,
                    streak,
                    isPlayer: true
                  },
                  ...competitors.map((c) => ({ ...c, isPlayer: false }))
                ]
                  .sort((a, b) => {
                    if (a.isAlive === false && b.isAlive !== false) return 1;
                    if (b.isAlive === false && a.isAlive !== false) return -1;
                    return b.height - a.height;
                  })
                  .map((racer, idx) => (
                    <div
                      key={racer.id}
                      className={`flex justify-between items-center text-[11px] ${
                        racer.isPlayer
                          ? 'text-amber-300 font-bold'
                          : racer.isAlive === false
                            ? 'text-stone-500'
                            : 'text-stone-200'
                      }`}
                    >
                      <span
                        className={`truncate max-w-[115px] ${
                          racer.isAlive === false ? 'line-through text-red-400' : ''
                        }`}
                      >
                        #{idx + 1} {racer.name}
                      </span>
                      <span className="tabular-nums font-mono flex items-center gap-1">
                        {racer.isAlive === false ? (
                          <span className="text-[9px] text-red-400 font-bold">OUT</span>
                        ) : racer.hasFinished ? (
                          <span className="text-[9px] text-emerald-300 font-bold">DONE</span>
                        ) : (
                          <>
                            {(racer.streak ?? 0) >= 3 && (
                              <span className="text-[9px] text-amber-400 font-bold">
                                {racer.streak}x
                              </span>
                            )}
                            <span>{Math.round(racer.height)}m</span>
                          </>
                        )}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Educational Feedback Banner (kept near top so 3D climber stays unobstructed) */}
      {lastFeedback && (
        <div className="mx-auto pointer-events-auto max-w-lg mt-2 mb-auto">
          <div
            className={`flex items-start gap-2.5 px-4 py-2.5 rounded-xl border text-xs shadow-xl ${
              lastFeedback.isCorrect
                ? 'bg-emerald-950/95 border-emerald-400/60 text-emerald-100'
                : 'bg-red-950/95 border-red-500/60 text-red-100'
            }`}
          >
            {lastFeedback.isCorrect ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            )}
            <div>
              <div className="font-bold flex items-center gap-2">
                <span>{lastFeedback.isCorrect ? 'CORRECT! +BLOCKS STACKED' : 'INCORRECT!'}</span>
                {!lastFeedback.isCorrect && (
                  <span className="bg-red-600/40 px-1.5 py-0.5 rounded text-[10px] uppercase font-mono">
                    Answer: {lastFeedback.answer}
                  </span>
                )}
              </div>
              <p className="mt-0.5 opacity-90 leading-relaxed font-sans">{lastFeedback.explanation}</p>
            </div>
          </div>
        </div>
      )}

      {/* Multiple-Choice Question Console */}
      <div className="mx-auto w-full max-w-2xl pointer-events-auto">
        <div className="bg-black/85 border-2 border-amber-500/50 rounded-2xl p-4 md:p-5 shadow-[0_12px_30px_rgba(0,0,0,0.8)]">
          {/* Question Header & Category */}
          <div className="flex items-center justify-between gap-2 mb-2.5 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 bg-white/10 border border-white/15 rounded-md text-[10px] font-black text-stone-200 tabular-nums">
                Q#{questionNumber}
              </span>
              <span className="px-2.5 py-0.5 bg-amber-500/20 border border-amber-400/40 rounded-md text-[11px] font-black text-amber-300 tracking-wider uppercase">
                {currentQuestion.categoryLabel}
              </span>
            </div>
            <span className="text-[11px] font-medium text-stone-400 italic">
              Hint: {currentQuestion.hint}
            </span>
          </div>

          {/* Question Prompt Sentence */}
          <div className="text-base md:text-lg font-bold text-white mb-4 text-center leading-snug">
            {currentQuestion.prompt}
          </div>

          {/* Choice Buttons */}
          {currentQuestion.options && currentQuestion.options.length > 0 && (
            <div
              className={`grid gap-2.5 ${
                optionCount === 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-3'
              }`}
            >
              {currentQuestion.options.map((option, idx) => (
                <button
                  key={`${option}-${idx}`}
                  type="button"
                  onClick={() => onSubmitAnswer(option)}
                  className="flex items-center justify-between px-4 py-3 bg-stone-900/95 hover:bg-amber-600 border-2 border-white/20 hover:border-yellow-300 rounded-xl text-white font-bold text-base transition shadow-md cursor-pointer active:scale-95"
                >
                  <span className="truncate">{option}</span>
                  <span className="text-xs bg-black/45 px-2 py-0.5 rounded-md text-amber-300 font-mono ml-2 shrink-0">
                    [{idx + 1}]
                  </span>
                </button>
              ))}
            </div>
          )}

          <div className="mt-3 text-center text-[11px] font-semibold text-stone-400">
            Click an option or press [1] / [2] / [3] to stack blocks!
          </div>
        </div>
      </div>
    </div>
  );
};
