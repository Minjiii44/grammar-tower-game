import { BotPersonality, CompetitorBot, AvatarCustomization } from '../types/game';
import { calculateBlockGain } from './rules';
import { BOT_NAMES } from '../data/grammarQuestions';

export interface BotPreset {
  personality: BotPersonality;
  speedMultiplier: number;
  accuracy: number;
  baseThinkMs: number;
}

const BOT_PRESETS: BotPreset[] = [
  // Fast strategist who stays right on the player's heels
  { personality: 'strategist', speedMultiplier: 1.12, accuracy: 0.89, baseThinkMs: 2450 },
  // Aggressive speed sprinter with high early tempo
  { personality: 'sprinter', speedMultiplier: 1.28, accuracy: 0.83, baseThinkMs: 2050 },
  // High-accuracy streak climber who stacks +3m/+4m combos
  { personality: 'streak-master', speedMultiplier: 1.04, accuracy: 0.93, baseThinkMs: 2700 },
  // Clutch rival who surges whenever lava approaches or player pulls ahead
  { personality: 'clutch', speedMultiplier: 1.08, accuracy: 0.86, baseThinkMs: 2550 }
];

export function computeNextBotDelayMs(
  bot: Pick<CompetitorBot, 'personality' | 'speedMultiplier' | 'height'>,
  playerHeight: number,
  lavaHeight: number,
  rng: () => number = Math.random
): number {
  const preset = BOT_PRESETS.find((p) => p.personality === bot.personality) ?? BOT_PRESETS[0];
  let delay = preset.baseThinkMs / bot.speedMultiplier;

  const lavaMargin = bot.height - lavaHeight;
  if (lavaMargin < 7.5) {
    // Urgent climb reflex when lava gets dangerously close
    delay *= 0.65;
  }

  const gapBehindPlayer = playerHeight - bot.height;
  if (gapBehindPlayer >= 12) {
    delay *= bot.personality === 'clutch' ? 0.68 : 0.74;
  } else if (gapBehindPlayer >= 5) {
    delay *= bot.personality === 'clutch' ? 0.78 : 0.85;
  } else if (gapBehindPlayer <= -18) {
    // Slight breather when far ahead so races stay close and exciting
    delay *= 1.25;
  } else if (gapBehindPlayer <= -8) {
    delay *= 1.12;
  }

  // Natural human-like jitter (±16%)
  const jitter = 0.84 + rng() * 0.32;
  return Math.round(Math.max(1350, Math.min(4600, delay * jitter)));
}

export function createRaceBots(
  nowMs: number,
  rng: () => number = Math.random
): CompetitorBot[] {
  const hats: AvatarCustomization['hatType'][] = ['wizard', 'crown', 'beanie', 'headband'];
  const shirts = ['#0284C7', '#E11D48', '#16A34A', '#9333EA'];
  const skins = ['#FFCC99', '#F3B786', '#C68642', '#FFE0BD'];

  return BOT_NAMES.slice(0, 4).map((name, i) => {
    const preset = BOT_PRESETS[i % BOT_PRESETS.length];
    const speedMultiplier = preset.speedMultiplier + (rng() - 0.5) * 0.1;
    const accuracy = Math.min(0.95, preset.accuracy + (rng() - 0.5) * 0.04);
    const bot: CompetitorBot = {
      id: `bot-${i}`,
      name,
      personality: preset.personality,
      avatarColor: skins[i],
      shirtColor: shirts[i],
      hatType: hats[i],
      height: 2,
      streak: 0,
      speedMultiplier,
      accuracy,
      isAlive: true,
      hasFinished: false,
      lastAnswerTime: nowMs + i * 350,
      nextThinkMs: Math.round((preset.baseThinkMs / speedMultiplier) * (0.9 + rng() * 0.25))
    };
    return bot;
  });
}

export type BotStepEvent = 'idle' | 'climbed' | 'missed' | 'finished' | 'fell';

export function stepRaceBot(
  bot: CompetitorBot,
  params: {
    nowMs: number;
    playerHeight: number;
    lavaHeight: number;
    targetHeight: number;
  },
  rng: () => number = Math.random
): { bot: CompetitorBot; event: BotStepEvent } {
  if (!bot.isAlive || bot.hasFinished) {
    return { bot, event: 'idle' };
  }

  const { nowMs, playerHeight, lavaHeight, targetHeight } = params;

  if (lavaHeight >= bot.height) {
    return {
      bot: { ...bot, isAlive: false },
      event: 'fell'
    };
  }

  if (nowMs - bot.lastAnswerTime < bot.nextThinkMs) {
    return { bot, event: 'idle' };
  }

  const lavaMargin = bot.height - lavaHeight;
  const gapBehindPlayer = playerHeight - bot.height;
  let effectiveAccuracy = bot.accuracy;

  if (lavaMargin < 7.5) {
    effectiveAccuracy += 0.08;
  }
  if (gapBehindPlayer >= 6) {
    effectiveAccuracy += bot.personality === 'clutch' ? 0.08 : 0.05;
  }
  effectiveAccuracy = Math.min(0.97, effectiveAccuracy);

  const answeredRight = rng() < effectiveAccuracy;

  if (answeredRight) {
    const nextStreak = bot.streak + 1;
    const answerSeconds = bot.nextThinkMs / 1000;
    const blocksGained = calculateBlockGain(nextStreak, answerSeconds);
    const nextHeight = Math.min(targetHeight, bot.height + blocksGained);
    const hasFinished = nextHeight >= targetHeight;

    const updated: CompetitorBot = {
      ...bot,
      height: nextHeight,
      streak: nextStreak,
      hasFinished,
      lastAnswerTime: nowMs,
      nextThinkMs: computeNextBotDelayMs(
        { ...bot, height: nextHeight },
        playerHeight,
        lavaHeight,
        rng
      )
    };
    return { bot: updated, event: hasFinished ? 'finished' : 'climbed' };
  }

  const missed: CompetitorBot = {
    ...bot,
    streak: 0,
    lastAnswerTime: nowMs,
    nextThinkMs: computeNextBotDelayMs(bot, playerHeight, lavaHeight, rng)
  };
  return { bot: missed, event: 'missed' };
}

export function computeRacePlacement(
  playerHeight: number,
  bots: CompetitorBot[]
): { place: number; totalRacers: number; winnerName: string | null } {
  const finishedBots = bots.filter((b) => b.hasFinished);
  const botsAhead = bots.filter((b) => b.hasFinished || b.height > playerHeight).length;
  const place = 1 + botsAhead;
  const winnerName = finishedBots.length > 0 ? finishedBots[0].name : null;
  return {
    place,
    totalRacers: bots.length + 1,
    winnerName
  };
}
