export type GameMode = 'race' | 'endless' | 'study';

export type GrammarCategory =
  | 'subject-verb'
  | 'verb-tenses'
  | 'homophones'
  | 'pronouns'
  | 'comparatives'
  | 'plurals'
  | 'prepositions'
  | 'apostrophes';

export type CartoonHatType = 'explorer' | 'wizard' | 'crown' | 'beanie' | 'headband';

export interface AvatarCustomization {
  skinColor: string;
  shirtColor: string;
  hatType: CartoonHatType;
}

export interface GrammarQuestion {
  id: string;
  category: GrammarCategory;
  categoryLabel: string;
  difficulty: 'easy' | 'medium' | 'hard';
  prompt: string; // The sentence or question with a blank
  options?: string[]; // Multiple choice options
  answer: string; // Canonical correct answer (lowercase trimmed for comparison)
  acceptedAnswers?: string[]; // Acceptable variants
  ruleExplanation: string; // Clear grammatical rule for education
  hint: string;
}

export interface PlayerStats {
  height: number; // in meters (blocks stacked)
  targetHeight: number; // e.g. 100 for race mode
  score: number;
  streak: number;
  maxStreak: number;
  correctAnswers: number;
  totalAnswers: number;
  categoryStats: Record<GrammarCategory, { correct: number; total: number }>;
}

export type BotPersonality = 'strategist' | 'sprinter' | 'streak-master' | 'clutch';

export interface CompetitorBot {
  id: string;
  name: string;
  personality: BotPersonality;
  avatarColor: string;
  shirtColor: string;
  hatType: CartoonHatType;
  height: number;
  streak: number;
  speedMultiplier: number;
  accuracy: number;
  isAlive: boolean;
  hasFinished?: boolean;
  lastAnswerTime: number;
  nextThinkMs: number;
}

export interface RunHistoryEntry {
  id: string;
  mode: 'race' | 'endless';
  height: number;
  score: number;
  accuracy: number;
  maxStreak: number;
  won: boolean;
  dateIso: string;
}

export interface PlayerProgress {
  bestRaceHeight: number;
  bestEndlessHeight: number;
  highestOverallHeight: number;
  totalMetersClimbed: number;
  bestScore: number;
  bestStreak: number;
  gamesPlayed: number;
  racesWon: number;
  totalCorrect: number;
  totalAnswered: number;
  categoryStats: Record<GrammarCategory, { correct: number; total: number }>;
  recentRuns: RunHistoryEntry[];
  avatar: AvatarCustomization;
  selectedDifficulty: 'all' | 'easy' | 'medium' | 'hard';
}
