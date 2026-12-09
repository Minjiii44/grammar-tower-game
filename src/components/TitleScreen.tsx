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
  Trophy,
  BookOpen,
  Volume2,
  VolumeX,
  TrendingUp,
  X,
  Trash2,
  Infinity as InfinityIcon,
  Award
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
    { id: 'beanie', label: 'Cozy Beanie' },
    { id: 'headband', label: 'Ninja Band' }
  ];

  const skinColors = [
    { name: 'Peach', color: '#FFCC99' },
    { name: 'Warm Tan', color: '#F3B786' },
    { name: 'Caramel', color: '#C68642' },
    { name: 'Chestnut', color: '#8D5524' },
    { name: 'Fair', color: '#FFE0BD' }
  ];

  const shirtColors = [
    { name: 'Cobalt', color: '#2563EB' },
    { name: 'Crimson', color: '#E11D48' },
    { name: 'Emerald', color: '#16A34A' },
    { name: 'Violet', color: '#7C3AED' },
    { name: 'Amber', color: '#D97706' }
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
    <div className="absolute inset-0 z-20 flex flex-col justify-between pointer-events-none p-4 md:p-8 select-none overflow-y-auto">
      {/* Top Bar Utilities & Saved Climb Progress */}
      <div className="flex justify-between items-center gap-2 pointer-events-auto">
        <button
          data-testid="progress-card-btn"
          onClick={() => {
            setConfirmReset(false);
            setIsProgressModalOpen(true);
          }}
          className="flex items-center gap-3 bg-black/75 hover:bg-black/90 border border-amber-400/40 px-3.5 py-2 rounded-xl text-left transition shadow-lg cursor-pointer"
        >
          <div className="p-1.5 bg-amber-500/20 rounded-lg border border-amber-400/40">
            <TrendingUp className="w-4 h-4 text-amber-300" />
          </div>
          <div>
            <div className="text-[10px] font-black uppercase tracking-wider text-stone-400">
              Highest Climb
            </div>
            <div className="text-sm font-black text-amber-300 tabular-nums flex items-center gap-2">
              <span data-testid="saved-highest-climb">{progress.highestOverallHeight}m</span>
              <span className="text-[10px] font-semibold text-stone-400 hidden sm:inline">
                · {progress.totalMetersClimbed.toLocaleString()}m total
              </span>
            </div>
          </div>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenStudyHub}
            className="flex items-center gap-1.5 bg-indigo-900/85 hover:bg-indigo-800 text-indigo-100 border border-indigo-400/40 px-3 py-2 rounded-xl text-xs font-bold transition shadow-lg cursor-pointer"
            title="Grammar Rules & Study Hub"
          >
            <BookOpen className="w-4 h-4" />
            <span className="hidden sm:inline">Study Hub</span>
          </button>

          <button
            onClick={onToggleMute}
            className="p-2 bg-black/70 hover:bg-black/90 text-white/90 border border-white/20 rounded-xl transition cursor-pointer"
            aria-label={isMuted ? 'Unmute Audio' : 'Mute Audio'}
          >
            {isMuted ? <VolumeX className="w-5 h-5 text-red-400" /> : <Volume2 className="w-5 h-5 text-emerald-400" />}
          </button>
        </div>
      </div>

      {/* Title Lockup & Controls (Right-aligned on desktop so live 3D cartoon character shines on left) */}
      <div className="flex flex-col items-center text-center my-auto pointer-events-auto max-w-md w-full mx-auto md:ml-auto md:mr-4 lg:mr-10 bg-black/55 md:bg-black/60 border border-white/15 rounded-3xl p-5 md:p-6 shadow-[0_20px_50px_rgba(0,0,0,0.65)]">
        {/* Title Lockup */}
        <div className="w-full max-w-md mb-1 drop-shadow-[0_8px_16px_rgba(255,100,0,0.45)]">
          <svg viewBox="0 0 540 94" className="w-full h-auto">
            <defs>
              <linearGradient id="lavaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FFF59D" />
                <stop offset="45%" stopColor="#FF8C00" />
                <stop offset="92%" stopColor="#E11D48" />
              </linearGradient>
            </defs>

            <text
              x="270"
              y="48"
              textAnchor="middle"
              fill="url(#lavaGrad)"
              stroke="#2B0500"
              strokeWidth="6"
              strokeLinejoin="round"
              paintOrder="stroke fill"
              fontSize="48"
              fontWeight="900"
              letterSpacing="2"
              fontFamily="Impact, sans-serif"
            >
              GRAMMAR TOWER
            </text>
            <text
              x="270"
              y="84"
              textAnchor="middle"
              fill="#FFFFFF"
              stroke="#C2410C"
              strokeWidth="4.5"
              strokeLinejoin="round"
              paintOrder="stroke fill"
              fontSize="24"
              fontWeight="900"
              letterSpacing="5.5"
              fontFamily="Impact, sans-serif"
            >
              RISING LAVA RACE
            </text>
          </svg>
        </div>

        <p className="text-stone-200 text-xs sm:text-sm font-medium max-w-md mb-4 drop-shadow">
          Solve unlimited English grammar challenges to stack blocks and outclimb the rising magma!
        </p>

        {/* Mode Selector */}
        <div className="grid grid-cols-2 gap-3 w-full max-w-md mb-3">
          <button
            onClick={() => setSelectedMode('race')}
            className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition cursor-pointer ${
              selectedMode === 'race'
                ? 'bg-gradient-to-r from-red-600 to-amber-600 border-yellow-300 text-white ring-2 ring-yellow-400/50 shadow-lg'
                : 'bg-black/70 hover:bg-black/85 border-white/10 text-stone-300'
            }`}
          >
            <Flame className="w-5 h-5 text-yellow-300 shrink-0" />
            <div>
              <div className="font-black text-sm uppercase">100m Lava Race</div>
              <div className="text-[11px] text-white/85">Best: {progress.bestRaceHeight}m · vs 4 bots</div>
            </div>
          </button>

          <button
            onClick={() => setSelectedMode('endless')}
            className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition cursor-pointer ${
              selectedMode === 'endless'
                ? 'bg-gradient-to-r from-purple-700 to-indigo-600 border-pink-300 text-white ring-2 ring-pink-400/50 shadow-lg'
                : 'bg-black/70 hover:bg-black/85 border-white/10 text-stone-300'
            }`}
          >
            <InfinityIcon className="w-5 h-5 text-pink-300 shrink-0" />
            <div>
              <div className="font-black text-sm uppercase">Endless Climb</div>
              <div className="text-[11px] text-white/85">Best: {progress.bestEndlessHeight}m · Unlimited Qs</div>
            </div>
          </button>
        </div>

        {/* Difficulty Filter */}
        <div className="flex items-center justify-center gap-1.5 w-full max-w-md mb-3">
          {difficultyOptions.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => onChangeDifficulty(d.id)}
              className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-bold uppercase border transition cursor-pointer ${
                progress.selectedDifficulty === d.id
                  ? 'bg-amber-400 text-stone-950 border-yellow-200 shadow'
                  : 'bg-black/65 text-stone-300 border-white/10 hover:bg-black/85'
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
          className="w-full max-w-md py-3.5 px-8 bg-gradient-to-r from-amber-500 via-orange-500 to-red-600 hover:from-amber-400 hover:to-red-500 text-white font-black text-lg sm:text-xl uppercase tracking-wider rounded-xl shadow-[0_10px_25px_rgba(255,100,0,0.5)] border-2 border-yellow-300 transition-all transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
        >
          START CLIMBING (ENTER)
        </button>

        {/* Character Customizer */}
        <div className="mt-4 p-3 bg-black/75 border border-white/15 rounded-2xl w-full max-w-md shadow-xl">
          <div className="text-[11px] font-bold uppercase text-stone-400 mb-2 flex justify-between items-center">
            <span>Climber Character</span>
            <span className="text-amber-300">Saved Automatically</span>
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2.5 mb-2.5 px-1">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold uppercase text-stone-400 mr-1">Skin</span>
              {skinColors.map((s) => (
                <button
                  key={s.name}
                  type="button"
                  onClick={() => onUpdateAvatar({ ...avatarCustomization, skinColor: s.color })}
                  style={{ backgroundColor: s.color }}
                  className={`w-6 h-6 rounded-full border-2 transition cursor-pointer ${
                    avatarCustomization.skinColor === s.color
                      ? 'border-yellow-300 scale-110 shadow'
                      : 'border-white/25'
                  }`}
                  title={`${s.name} Skin`}
                />
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold uppercase text-stone-400 mr-1">Outfit</span>
              {shirtColors.map((s) => (
                <button
                  key={s.name}
                  type="button"
                  onClick={() => onUpdateAvatar({ ...avatarCustomization, shirtColor: s.color })}
                  style={{ backgroundColor: s.color }}
                  className={`w-6 h-6 rounded-lg border-2 transition cursor-pointer ${
                    avatarCustomization.shirtColor === s.color
                      ? 'border-yellow-300 scale-110 shadow'
                      : 'border-white/25'
                  }`}
                  title={`${s.name} Outfit`}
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
                className={`px-2.5 py-1 text-[11px] font-bold rounded-lg border transition cursor-pointer ${
                  avatarCustomization.hatType === h.id
                    ? 'bg-amber-400 text-stone-950 border-yellow-200'
                    : 'bg-white/10 text-white/85 border-white/10 hover:bg-white/20'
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
        <p className="text-xs font-semibold tracking-wider text-stone-200 bg-black/65 border border-white/10 px-3.5 py-1 rounded-lg shadow">
          Click Choice or Press 1/2/3 · Esc Pause · M Mute
        </p>
      </div>

      {/* Career Progress & Climb History Modal */}
      {isProgressModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 pointer-events-auto">
          <div className="w-full max-w-lg bg-stone-900 border-2 border-amber-400/70 rounded-3xl p-6 text-white shadow-2xl max-h-[88vh] flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-amber-500/20 rounded-xl border border-amber-400/40">
                  <Award className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <h2 className="text-lg font-black uppercase tracking-wider text-amber-300">
                    Climber Progress
                  </h2>
                  <p className="text-[11px] text-stone-400">
                    Your saved heights, records, and grammar stats
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsProgressModalOpen(false)}
                className="p-1.5 bg-stone-800 hover:bg-stone-700 rounded-xl border border-white/10 cursor-pointer"
                aria-label="Close Progress Modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto space-y-4 pr-1">
              {/* Top Metrics */}
              <div className="grid grid-cols-3 gap-2.5">
                <div className="bg-black/60 border border-white/10 rounded-xl p-3 text-center">
                  <div className="text-[10px] font-bold uppercase text-stone-400">Highest Climb</div>
                  <div className="text-xl font-black text-amber-300 tabular-nums mt-0.5">
                    {progress.highestOverallHeight}m
                  </div>
                </div>
                <div className="bg-black/60 border border-white/10 rounded-xl p-3 text-center">
                  <div className="text-[10px] font-bold uppercase text-stone-400">Total Climbed</div>
                  <div className="text-xl font-black text-white tabular-nums mt-0.5">
                    {progress.totalMetersClimbed.toLocaleString()}m
                  </div>
                </div>
                <div className="bg-black/60 border border-white/10 rounded-xl p-3 text-center">
                  <div className="text-[10px] font-bold uppercase text-stone-400">Best Score</div>
                  <div className="text-xl font-black text-emerald-400 tabular-nums mt-0.5">
                    {progress.bestScore.toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center text-xs bg-black/40 border border-white/10 rounded-xl p-2.5">
                <div>
                  <div className="text-[10px] text-stone-400">Runs</div>
                  <div className="font-black">{progress.gamesPlayed}</div>
                </div>
                <div>
                  <div className="text-[10px] text-stone-400">Wins</div>
                  <div className="font-black text-amber-300">{progress.racesWon}</div>
                </div>
                <div>
                  <div className="text-[10px] text-stone-400">Best Streak</div>
                  <div className="font-black text-purple-300">{progress.bestStreak}x</div>
                </div>
                <div>
                  <div className="text-[10px] text-stone-400">Accuracy</div>
                  <div className="font-black text-emerald-300">{lifetimeAccuracy}%</div>
                </div>
              </div>

              {/* Recent Runs */}
              <div>
                <h3 className="text-xs font-black uppercase text-stone-300 mb-2">Recent Climbs</h3>
                {progress.recentRuns.length === 0 ? (
                  <div className="text-xs text-stone-500 bg-black/40 rounded-xl p-3 text-center border border-white/5">
                    No climbs recorded yet — start climbing to set your first height record!
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {progress.recentRuns.map((run) => (
                      <div
                        key={run.id}
                        className="flex items-center justify-between bg-black/45 border border-white/10 rounded-xl px-3 py-2 text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-black uppercase ${
                              run.mode === 'race'
                                ? 'bg-amber-500/20 text-amber-300'
                                : 'bg-indigo-500/20 text-indigo-300'
                            }`}
                          >
                            {run.mode}
                          </span>
                          <span className="font-bold text-white tabular-nums">{run.height}m</span>
                          {run.won && (
                            <span className="text-[10px] text-emerald-400 font-bold">WIN</span>
                          )}
                        </div>
                        <div className="text-stone-400 tabular-nums">
                          {run.score.toLocaleString()} pts · {run.accuracy}%
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Lifetime Category Accuracy */}
              <div>
                <h3 className="text-xs font-black uppercase text-stone-300 mb-2">Lifetime Grammar Mastery</h3>
                <div className="space-y-1.5 bg-black/40 border border-white/10 rounded-xl p-3">
                  {(Object.entries(categoryMastery) as [GrammarCategory, number][]).map(([cat, pct]) => (
                    <div key={cat} className="flex items-center justify-between text-xs">
                      <span className="capitalize text-stone-300">{cat.replace('-', ' ')}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-1.5 bg-stone-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              pct >= 80 ? 'bg-emerald-500' : pct >= 50 ? 'bg-amber-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="w-8 text-right font-mono font-bold tabular-nums">{pct}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer with two-step safe reset */}
            <div className="pt-4 mt-4 border-t border-white/10 flex items-center justify-between gap-2">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="flex items-center gap-1.5 px-3 py-2 bg-red-950/60 hover:bg-red-900/70 text-red-300 border border-red-500/30 rounded-xl text-xs font-bold cursor-pointer"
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
                  className="flex items-center gap-1.5 px-3 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-black cursor-pointer"
                >
                  Confirm Reset All?
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsProgressModalOpen(false)}
                className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-xs uppercase rounded-xl cursor-pointer"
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
