import {
  AvatarCustomization,
  GrammarCategory,
  PlayerProgress,
  PlayerStats,
  RunHistoryEntry
} from '../types/game';

export const PROGRESS_STORAGE_KEY = 'grammar_tower_progress_v1';

export interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
}

export function createEmptyCategoryStats(): Record<GrammarCategory, { correct: number; total: number }> {
  return {
    'subject-verb': { correct: 0, total: 0 },
    'verb-tenses': { correct: 0, total: 0 },
    homophones: { correct: 0, total: 0 },
    pronouns: { correct: 0, total: 0 },
    comparatives: { correct: 0, total: 0 },
    plurals: { correct: 0, total: 0 },
    prepositions: { correct: 0, total: 0 },
    apostrophes: { correct: 0, total: 0 }
  };
}

export const DEFAULT_AVATAR: AvatarCustomization = {
  skinColor: '#FFCC99',
  shirtColor: '#2563EB',
  hatType: 'explorer'
};

export function createDefaultProgress(): PlayerProgress {
  return {
    bestRaceHeight: 0,
    bestEndlessHeight: 0,
    highestOverallHeight: 0,
    totalMetersClimbed: 0,
    bestScore: 0,
    bestStreak: 0,
    gamesPlayed: 0,
    racesWon: 0,
    totalCorrect: 0,
    totalAnswered: 0,
    categoryStats: createEmptyCategoryStats(),
    recentRuns: [],
    avatar: { ...DEFAULT_AVATAR },
    selectedDifficulty: 'all'
  };
}

function getDefaultStorage(): StorageLike | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // Ignore storage access errors
  }
  return null;
}

const VALID_HATS = new Set(['explorer', 'wizard', 'crown', 'beanie', 'headband']);
const VALID_DIFFICULTIES = new Set(['all', 'easy', 'medium', 'hard']);

export function sanitizeProgress(raw: unknown): PlayerProgress {
  const defaults = createDefaultProgress();
  if (!raw || typeof raw !== 'object') return defaults;

  const data = raw as Partial<PlayerProgress>;
  const categoryStats = createEmptyCategoryStats();
  if (data.categoryStats && typeof data.categoryStats === 'object') {
    for (const cat of Object.keys(categoryStats) as GrammarCategory[]) {
      const entry = data.categoryStats[cat];
      if (entry && typeof entry.correct === 'number' && typeof entry.total === 'number') {
        categoryStats[cat] = {
          correct: Math.max(0, Math.floor(entry.correct)),
          total: Math.max(0, Math.floor(entry.total))
        };
      }
    }
  }

  const recentRuns: RunHistoryEntry[] = Array.isArray(data.recentRuns)
    ? data.recentRuns
        .filter((r) => r && typeof r.height === 'number' && typeof r.score === 'number')
        .slice(0, 8)
    : [];

  const hatType =
    data.avatar?.hatType && VALID_HATS.has(data.avatar.hatType)
      ? data.avatar.hatType
      : defaults.avatar.hatType;

  const selectedDifficulty =
    data.selectedDifficulty && VALID_DIFFICULTIES.has(data.selectedDifficulty)
      ? data.selectedDifficulty
      : defaults.selectedDifficulty;

  const bestRaceHeight = Math.max(0, Math.floor(Number(data.bestRaceHeight) || 0));
  const bestEndlessHeight = Math.max(0, Math.floor(Number(data.bestEndlessHeight) || 0));
  const highestOverallHeight = Math.max(
    bestRaceHeight,
    bestEndlessHeight,
    Math.floor(Number(data.highestOverallHeight) || 0)
  );

  return {
    bestRaceHeight,
    bestEndlessHeight,
    highestOverallHeight,
    totalMetersClimbed: Math.max(0, Math.floor(Number(data.totalMetersClimbed) || 0)),
    bestScore: Math.max(0, Math.floor(Number(data.bestScore) || 0)),
    bestStreak: Math.max(0, Math.floor(Number(data.bestStreak) || 0)),
    gamesPlayed: Math.max(0, Math.floor(Number(data.gamesPlayed) || 0)),
    racesWon: Math.max(0, Math.floor(Number(data.racesWon) || 0)),
    totalCorrect: Math.max(0, Math.floor(Number(data.totalCorrect) || 0)),
    totalAnswered: Math.max(0, Math.floor(Number(data.totalAnswered) || 0)),
    categoryStats,
    recentRuns,
    avatar: {
      skinColor: typeof data.avatar?.skinColor === 'string' ? data.avatar.skinColor : defaults.avatar.skinColor,
      shirtColor: typeof data.avatar?.shirtColor === 'string' ? data.avatar.shirtColor : defaults.avatar.shirtColor,
      hatType
    },
    selectedDifficulty
  };
}

export function loadProgress(storage: StorageLike | null = getDefaultStorage()): PlayerProgress {
  if (!storage) return createDefaultProgress();
  try {
    const raw = storage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    return sanitizeProgress(JSON.parse(raw));
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(
  progress: PlayerProgress,
  storage: StorageLike | null = getDefaultStorage()
): PlayerProgress {
  const sanitized = sanitizeProgress(progress);
  if (!storage) return sanitized;
  try {
    storage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(sanitized));
  } catch {
    // Ignore quota or serialization issues
  }
  return sanitized;
}

/**
 * Updates high-score height peaks mid-run so even an unexpected refresh preserves peak altitude.
 */
export function updateLiveHeightPeak(
  current: PlayerProgress,
  mode: 'race' | 'endless',
  height: number,
  storage: StorageLike | null = getDefaultStorage()
): { progress: PlayerProgress; isNewRecord: boolean } {
  const cleanHeight = Math.max(0, Math.floor(height));
  const previousOverall = current.highestOverallHeight;
  const bestRaceHeight = mode === 'race' ? Math.max(current.bestRaceHeight, cleanHeight) : current.bestRaceHeight;
  const bestEndlessHeight = mode === 'endless' ? Math.max(current.bestEndlessHeight, cleanHeight) : current.bestEndlessHeight;
  const highestOverallHeight = Math.max(current.highestOverallHeight, bestRaceHeight, bestEndlessHeight);

  if (
    bestRaceHeight === current.bestRaceHeight &&
    bestEndlessHeight === current.bestEndlessHeight &&
    highestOverallHeight === current.highestOverallHeight
  ) {
    return { progress: current, isNewRecord: false };
  }

  const next: PlayerProgress = {
    ...current,
    bestRaceHeight,
    bestEndlessHeight,
    highestOverallHeight
  };
  saveProgress(next, storage);
  return {
    progress: next,
    isNewRecord: cleanHeight > previousOverall
  };
}

/**
 * Records a completed (or exited) climbing run into persistent player progress.
 */
export function recordRunResult(
  current: PlayerProgress,
  mode: 'race' | 'endless',
  stats: PlayerStats,
  won: boolean,
  storage: StorageLike | null = getDefaultStorage()
): { progress: PlayerProgress; isNewHeightRecord: boolean } {
  const cleanHeight = Math.max(0, Math.floor(stats.height));
  const previousOverall = current.highestOverallHeight;

  const mergedCategories = createEmptyCategoryStats();
  for (const cat of Object.keys(mergedCategories) as GrammarCategory[]) {
    const prev = current.categoryStats[cat] || { correct: 0, total: 0 };
    const runCat = stats.categoryStats[cat] || { correct: 0, total: 0 };
    mergedCategories[cat] = {
      correct: prev.correct + runCat.correct,
      total: prev.total + runCat.total
    };
  }

  const accuracy =
    stats.totalAnswers > 0 ? Math.round((stats.correctAnswers / stats.totalAnswers) * 100) : 0;

  const runEntry: RunHistoryEntry = {
    id: `run-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    mode,
    height: cleanHeight,
    score: Math.max(0, Math.floor(stats.score)),
    accuracy,
    maxStreak: Math.max(0, Math.floor(stats.maxStreak)),
    won,
    dateIso: new Date().toISOString()
  };

  const bestRaceHeight = mode === 'race' ? Math.max(current.bestRaceHeight, cleanHeight) : current.bestRaceHeight;
  const bestEndlessHeight = mode === 'endless' ? Math.max(current.bestEndlessHeight, cleanHeight) : current.bestEndlessHeight;
  const highestOverallHeight = Math.max(current.highestOverallHeight, bestRaceHeight, bestEndlessHeight);

  const next: PlayerProgress = {
    ...current,
    bestRaceHeight,
    bestEndlessHeight,
    highestOverallHeight,
    totalMetersClimbed: current.totalMetersClimbed + cleanHeight,
    bestScore: Math.max(current.bestScore, Math.floor(stats.score)),
    bestStreak: Math.max(current.bestStreak, Math.floor(stats.maxStreak)),
    gamesPlayed: current.gamesPlayed + 1,
    racesWon: current.racesWon + (mode === 'race' && won ? 1 : 0),
    totalCorrect: current.totalCorrect + stats.correctAnswers,
    totalAnswered: current.totalAnswered + stats.totalAnswers,
    categoryStats: mergedCategories,
    recentRuns: [runEntry, ...current.recentRuns].slice(0, 8)
  };

  saveProgress(next, storage);
  return {
    progress: next,
    isNewHeightRecord: cleanHeight > 0 && cleanHeight > previousOverall
  };
}

export function resetProgress(storage: StorageLike | null = getDefaultStorage()): PlayerProgress {
  const defaults = createDefaultProgress();
  if (storage) {
    try {
      storage.removeItem(PROGRESS_STORAGE_KEY);
    } catch {
      // Ignore error
    }
  }
  return defaults;
}
