import React, { useEffect, useState } from 'react';
import {
  AvatarCustomization,
  CartoonHatType,
  GameMode,
  GrammarCategory,
  PlayerProgress
} from '../types/game';
import {
  Flame,
  BookOpen,
  Volume2,
  VolumeX,
  TrendingUp,
  X,
  Trash2,
  Infinity as InfinityIcon,
  Award,
  Mountain
} from 'lucide-react';
import { computeCategoryMastery } from '../game/rules';

interface TitleScreenProps {
  onStartGame: (mode: GameMode) => void;
  avatarCustomization: AvatarCustomization;
  onUpdateAvatar: (customization: AvatarCustomization) => void;
  progress: PlayerProgress;
  onChangeDifficulty: (diff: PlayerProgress['selectedDifficulty']) => void;
  onResetProgress: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenStudyHub: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  onStartGame,
  avatarCustomization,
  onUpdateAvatar,
  progress,
  onChangeDifficulty,
  onResetProgress,
  isMuted,
  onToggleMute,
  onOpenStudyHub
}) => {
  const [selectedMode, setSelectedMode] = useState<GameMode>('race');
  const [isProgressModalOpen, setIsProgressModalOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isProgressModalOpen) {
        if (e.key === 'Escape') {
          setIsProgressModalOpen(false);
          setConfirmReset(false);
        }
        return;
      }
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onStartGame(selectedMode);
      } else if (e.key.toLowerCase() === 'm') {
        onToggleMute();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onStartGame, selectedMode, onToggleMute, isProgressModalOpen]);

  const hatOptions: { id: CartoonHatType; label: string }[] = [
    { id: 'explorer', label: 'Explorer Hat' },
    { id: 'wizard', label: 'Wizard Hat' },
    { id: 'crown', label: 'Royal Crown' },
    { id: 'beanie', label: 'Alpine Beanie' },
    { id: 'headband', label: 'Trail Band' }
  ];

  const skinColors = [
    { name: 'Fair', color: '#FFE0BD' },
    { name: 'Peach', color: '#FFCC99' },
    { name: 'Warm Tan', color: '#F3B786' },
    { name: 'Caramel', color: '#C68642' },
    { name: 'Chestnut', color: '#8D5524' }
  ];

  const shirtColors = [
    { name: 'Alpine Blue', color: '#2563EB' },
    { name: 'Crimson Ridge', color: '#9F1239' },
    { name: 'Pine Forest', color: '#15803D' },
    { name: 'Slate Steel', color: '#334155' },
    { name: 'Ochre Amber', color: '#B45309' }
  ];

  const difficultyOptions: { id: PlayerProgress['selectedDifficulty']; label: string }[] = [
    { id: 'all', label: 'All Levels' },
    { id: 'easy', label: 'Easy' },
    { id: 'medium', label: 'Medium' },
    { id: 'hard', label: 'Hard' }
  ];

  const lifetimeAccuracy =
    progress.totalAnswered > 0
      ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100)
      : 0;

  const categoryMastery = computeCategoryMastery(progress.categoryStats);

  return (
    <div className="absolute inset-0 z-20 flex flex-col justify-between pointer-events-none p-4 md:p-7 select-none overflow-y-auto">
      {/* Top Bar Utilities & Saved Climb Progress */}
      <div className="flex justify-between items-center gap-2 pointer-events-auto">
        <button
          data-testid="progress-card-btn"
          onClick={() => {
            setConfirmReset(false);
            setIsProgressModalOpen(true);
          }}
          className="flex items-center gap-3 bg-stone-950/90 hover:bg-stone-900 border border-stone-700/80 hover:border-amber-500/50 px-3.5 py-2 rounded-xl text-left transition shadow-xl cursor-pointer"
        >
          <div className="p-1.5 bg-amber-500/15 rounded-lg border border-amber-500/35">
            <TrendingUp className="w-4 h-4 text-amber-400" />
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-stone-400">
              Highest Climb
            </div>
            <div className="text-sm font-bold text-amber-300 font-mono tabular-nums flex items-center gap-2">
              <span data-testid="saved-highest-climb">{progress.highestOverallHeight}m</span>
              <span className="text-[11px] font-medium text-stone-400 hidden sm:inline">
                · {progress.totalMetersClimbed.toLocaleString()}m total
              </span>
            </div>
          </div>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenStudyHub}
            className="flex items-center gap-1.5 bg-stone-950/90 hover:bg-stone-900 text-stone-100 border border-stone-700/80 hover:border-amber-500/50 px-3.5 py-2 rounded-xl text-xs font-semibold transition shadow-xl cursor-pointer whitespace-nowrap"
            title="Grammar Rules & Study Hub"
          >
            <BookOpen className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">Study Hub</span>
          </button>

          <button
            onClick={onToggleMute}
            className="p-2 bg-stone-950/90 hover:bg-stone-900 text-stone-200 border border-stone-700/80 rounded-xl transition shadow-xl cursor-pointer"
            aria-label={isMuted ? 'Unmute Audio' : 'Mute Audio'}
          >
            {isMuted ? (
              <VolumeX className="w-5 h-5 text-red-400" />
            ) : (
              <Volume2 className="w-5 h-5 text-emerald-400" />
            )}
          </button>
        </div>
      </div>

      {/* Expedition Command Panel (Right-aligned on desktop so live 3D climber shines on left) */}
      <div className="flex flex-col items-center text-center my-auto pointer-events-auto max-w-md w-full mx-auto md:ml-auto md:mr-4 lg:mr-10 bg-stone-950/88 border border-stone-700/75 rounded-2xl p-5 md:p-6 shadow-[0_24px_64px_rgba(0,0,0,0.8)]">
        {/* Sculpted Architectural Title Lockup */}
        <div className="w-full mb-3 pb-3 border-b border-stone-800">
          <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-amber-400/90 mb-1">
            <Mountain className="w-3.5 h-3.5" />
            <span>Volcanic Ascent</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight uppercase bg-gradient-to-b from-stone-50 via-stone-200 to-amber-300 bg-clip-text text-transparent">
            Grammar Tower
          </h1>
          <div className="text-[11px] font-bold uppercase tracking-[0.28em] text-amber-500 mt-0.5">
            Rising Lava Race
          </div>
        </div>

        <p className="text-stone-300 text-xs sm:text-[13px] leading-relaxed max-w-sm mb-4">
          Solve English grammar challenges to forge masonry tiers and outclimb the rising magma.
        </p>

        {/* Mode Selector */}
        <div className="grid grid-cols-2 gap-2.5 w-full mb-3">
          <button
            onClick={() => setSelectedMode('race')}
            className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition cursor-pointer ${
              selectedMode === 'race'
                ? 'bg-gradient-to-br from-amber-700/90 to-red-900/90 border-amber-400/80 text-white shadow-lg'
                : 'bg-stone-900/90 hover:bg-stone-800 border-stone-700/70 text-stone-300'
            }`}
          >
            <Flame className={`w-5 h-5 shrink-0 ${selectedMode === 'race' ? 'text-amber-300' : 'text-stone-400'}`} />
            <div className="min-w-0">
              <div className="font-display font-bold text-sm tracking-tight whitespace-nowrap">
                100m Lava Race
              </div>
              <div className="text-[11px] text-stone-300/90 font-mono tabular-nums truncate">
                Best: {progress.bestRaceHeight}m · 4 bots
              </div>
            </div>
          </button>

          <button
            onClick={() => setSelectedMode('endless')}
            className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition cursor-pointer ${
              selectedMode === 'endless'
                ? 'bg-gradient-to-br from-stone-800 to-slate-800 border-amber-400/80 text-white shadow-lg'
                : 'bg-stone-900/90 hover:bg-stone-800 border-stone-700/70 text-stone-300'
            }`}
          >
            <InfinityIcon className={`w-5 h-5 shrink-0 ${selectedMode === 'endless' ? 'text-amber-300' : 'text-stone-400'}`} />
            <div className="min-w-0">
              <div className="font-display font-bold text-sm tracking-tight whitespace-nowrap">
                Endless Climb
              </div>
              <div className="text-[11px] text-stone-300/90 font-mono tabular-nums truncate">
                Best: {progress.bestEndlessHeight}m · Solo
              </div>
            </div>
          </button>
        </div>

        {/* Difficulty Filter */}
        <div className="grid grid-cols-4 gap-1.5 w-full mb-3.5 bg-stone-900/90 p-1 rounded-xl border border-stone-800">
          {difficultyOptions.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => onChangeDifficulty(d.id)}
              className={`py-1.5 px-2 rounded-lg text-[11px] font-bold uppercase tracking-wide transition cursor-pointer whitespace-nowrap ${
                progress.selectedDifficulty === d.id
                  ? 'bg-amber-500 text-stone-950 shadow'
                  : 'text-stone-400 hover:text-stone-200 hover:bg-stone-800/80'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>

        {/* Primary Play CTA */}
        <button
          data-start="true"
          onClick={() => onStartGame(selectedMode)}
          className="w-full py-3.5 px-6 bg-gradient-to-r from-amber-600 via-orange-600 to-red-700 hover:from-amber-500 hover:to-red-600 text-white font-display font-bold text-base sm:text-lg uppercase tracking-wider rounded-xl shadow-[0_10px_28px_rgba(217,119,6,0.35)] border border-amber-300/50 transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap"
        >
          Start Climbing (Enter)
        </button>

        {/* Climber Gear & Appearance Customizer */}
        <div className="mt-4 p-3.5 bg-stone-900/90 border border-stone-800 rounded-xl w-full">
          <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-stone-400 mb-2.5 flex justify-between items-center">
            <span>Climber Character</span>
            <span className="text-amber-400/90 font-semibold normal-case tracking-normal">
              Saved Automatically
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2.5 mb-2.5 px-0.5">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-400 mr-1">
                Skin
              </span>
              {skinColors.map((s) => (
                <button
                  key={s.name}
                  type="button"
                  onClick={() => onUpdateAvatar({ ...avatarCustomization, skinColor: s.color })}
                  style={{ backgroundColor: s.color }}
                  className={`w-6 h-6 rounded-full border-2 transition cursor-pointer ${
                    avatarCustomization.skinColor === s.color
                      ? 'border-amber-300 scale-110 shadow'
                      : 'border-stone-700'
                  }`}
                  title={`${s.name} Skin`}
                />
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-400 mr-1">
                Jacket
              </span>
              {shirtColors.map((s) => (
                <button
                  key={s.name}
                  type="button"
                  onClick={() => onUpdateAvatar({ ...avatarCustomization, shirtColor: s.color })}
                  style={{ backgroundColor: s.color }}
                  className={`w-6 h-6 rounded-md border-2 transition cursor-pointer ${
                    avatarCustomization.shirtColor === s.color
                      ? 'border-amber-300 scale-110 shadow'
                      : 'border-stone-700'
                  }`}
                  title={`${s.name} Jacket`}
                />
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 justify-center">
            {hatOptions.map((h) => (
              <button
                key={h.id}
                type="button"
                onClick={() => onUpdateAvatar({ ...avatarCustomization, hatType: h.id })}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg border transition cursor-pointer whitespace-nowrap ${
                  avatarCustomization.hatType === h.id
                    ? 'bg-amber-500 text-stone-950 border-amber-300'
                    : 'bg-stone-800/90 text-stone-300 border-stone-700 hover:bg-stone-700'
                }`}
              >
                {h.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Keyboard Shortcuts */}
      <div className="text-center pointer-events-auto pt-2 flex justify-center">
        <p className="text-[11px] font-medium tracking-wide text-stone-300 bg-stone-950/85 border border-stone-800 px-3.5 py-1.5 rounded-lg shadow">
          Click Choice or Press 1/2/3 · Esc Pause · M Mute
        </p>
      </div>

      {/* Career Progress & Climb History Modal */}
      {isProgressModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 pointer-events-auto">
          <div className="w-full max-w-lg bg-stone-950 border border-amber-500/45 rounded-2xl p-6 text-white shadow-2xl max-h-[88vh] flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-amber-500/15 rounded-xl border border-amber-500/35">
                  <Award className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold uppercase tracking-wide text-amber-300">
                    Climber Progress
                  </h2>
                  <p className="text-[11px] text-stone-400">
                    Saved altitudes, expedition records, and grammar accuracy
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsProgressModalOpen(false)}
                className="p-1.5 bg-stone-900 hover:bg-stone-800 rounded-xl border border-stone-700 cursor-pointer"
                aria-label="Close Progress Modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto space-y-4 pr-1">
              <div className="grid grid-cols-3 gap-2.5">
                <div className="bg-stone-900/90 border border-stone-800 rounded-xl p-3 text-center">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                    Highest Climb
                  </div>
                  <div className="text-xl font-bold font-mono text-amber-300 tabular-nums mt-0.5">
                    {progress.highestOverallHeight}m
                  </div>
                </div>
                <div className="bg-stone-900/90 border border-stone-800 rounded-xl p-3 text-center">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                    Total Climbed
                  </div>
                  <div className="text-xl font-bold font-mono text-white tabular-nums mt-0.5">
                    {progress.totalMetersClimbed.toLocaleString()}m
                  </div>
                </div>
                <div className="bg-stone-900/90 border border-stone-800 rounded-xl p-3 text-center">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                    Best Score
                  </div>
                  <div className="text-xl font-bold font-mono text-emerald-400 tabular-nums mt-0.5">
                    {progress.bestScore.toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center text-xs bg-stone-900/70 border border-stone-800 rounded-xl p-2.5">
                <div>
                  <div className="text-[10px] text-stone-400 uppercase">Runs</div>
                  <div className="font-bold font-mono">{progress.gamesPlayed}</div>
                </div>
                <div>
                  <div className="text-[10px] text-stone-400 uppercase">Wins</div>
                  <div className="font-bold font-mono text-amber-300">{progress.racesWon}</div>
                </div>
                <div>
                  <div className="text-[10px] text-stone-400 uppercase">Best Streak</div>
                  <div className="font-bold font-mono text-stone-100">{progress.bestStreak}x</div>
                </div>
                <div>
                  <div className="text-[10px] text-stone-400 uppercase">Accuracy</div>
                  <div className="font-bold font-mono text-emerald-300">{lifetimeAccuracy}%</div>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-300 mb-2">
                  Recent Climbs
                </h3>
                {progress.recentRuns.length === 0 ? (
                  <div className="text-xs text-stone-500 bg-stone-900/60 rounded-xl p-3 text-center border border-stone-800">
                    No climbs recorded yet — start climbing to set your first altitude record.
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {progress.recentRuns.map((run) => (
                      <div
                        key={run.id}
                        className="flex items-center justify-between bg-stone-900/80 border border-stone-800 rounded-xl px-3 py-2 text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                              run.mode === 'race'
                                ? 'bg-amber-500/20 text-amber-300'
                                : 'bg-stone-700 text-stone-200'
                            }`}
                          >
                            {run.mode}
                          </span>
                          <span className="font-bold font-mono text-white tabular-nums">
                            {run.height}m
                          </span>
                          {run.won && (
                            <span className="text-[10px] text-emerald-400 font-bold">WIN</span>
                          )}
                        </div>
                        <div className="text-stone-400 font-mono tabular-nums">
                          {run.score.toLocaleString()} pts · {run.accuracy}%
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-300 mb-2">
                  Lifetime Grammar Mastery
                </h3>
                <div className="space-y-1.5 bg-stone-900/70 border border-stone-800 rounded-xl p-3">
                  {(Object.entries(categoryMastery) as [GrammarCategory, number][]).map(
                    ([cat, pct]) => (
                      <div key={cat} className="flex items-center justify-between text-xs">
                        <span className="capitalize text-stone-300">{cat.replace('-', ' ')}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-24 h-1.5 bg-stone-800 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                pct >= 80
                                  ? 'bg-emerald-500'
                                  : pct >= 50
                                    ? 'bg-amber-500'
                                    : 'bg-red-500'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="w-8 text-right font-mono font-bold tabular-nums">
                            {pct}%
                          </span>
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-stone-800 flex items-center justify-between gap-2">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="flex items-center gap-1.5 px-3 py-2 bg-red-950/70 hover:bg-red-900/80 text-red-300 border border-red-600/35 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Reset Progress
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                  }}
                  className="flex items-center gap-1.5 px-3 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  Confirm Reset All?
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsProgressModalOpen(false)}
                className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs uppercase rounded-xl cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
