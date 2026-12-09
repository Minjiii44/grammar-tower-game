import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeNextBotDelayMs,
  computeRacePlacement,
  createRaceBots,
  stepRaceBot
} from './botAI';

test('createRaceBots initializes 4 distinct clever rival bots', () => {
  const bots = createRaceBots(1000, () => 0.5);
  assert.equal(bots.length, 4);
  const personalities = new Set(bots.map((b) => b.personality));
  assert.equal(personalities.size, 4);
  for (const bot of bots) {
    assert.equal(bot.height, 2);
    assert.equal(bot.isAlive, true);
    assert.ok(bot.accuracy >= 0.8);
    assert.ok(bot.nextThinkMs >= 1350);
  }
});

test('clever bots speed up under lava danger or when chasing a leading player', () => {
  const bots = createRaceBots(0, () => 0.5);
  const strategist = bots[0];

  const calmDelay = computeNextBotDelayMs(
    { ...strategist, height: 20 },
    20,
    0,
    () => 0.5
  );
  const lavaDangerDelay = computeNextBotDelayMs(
    { ...strategist, height: 20 },
    20,
    16,
    () => 0.5
  );
  const chaseDelay = computeNextBotDelayMs(
    { ...strategist, height: 20 },
    36,
    0,
    () => 0.5
  );

  assert.ok(lavaDangerDelay < calmDelay, 'Bot should react faster when lava is close');
  assert.ok(chaseDelay < calmDelay, 'Bot should accelerate when trailing player by 16m');
});

test('stepRaceBot awards streak/speed block bonuses and detects summit finish', () => {
  const bots = createRaceBots(0, () => 0.5);
  let bot = {
    ...bots[1],
    height: 94,
    streak: 4,
    lastAnswerTime: 0,
    nextThinkMs: 1800
  };

  // Correct fast high-streak answer gains +4m -> 98m
  const step1 = stepRaceBot(
    bot,
    { nowMs: 2000, playerHeight: 90, lavaHeight: 50, targetHeight: 100 },
    () => 0.1
  );
  assert.equal(step1.event, 'climbed');
  assert.equal(step1.bot.height, 98);
  assert.equal(step1.bot.streak, 5);

  // Next answer reaches 100m target and finishes
  const step2 = stepRaceBot(
    { ...step1.bot, lastAnswerTime: 2000, nextThinkMs: 1800 },
    { nowMs: 4000, playerHeight: 92, lavaHeight: 52, targetHeight: 100 },
    () => 0.1
  );
  assert.equal(step2.event, 'finished');
  assert.equal(step2.bot.height, 100);
  assert.equal(step2.bot.hasFinished, true);
});

test('computeRacePlacement calculates exact player finish rank vs bots', () => {
  const bots = createRaceBots(0, () => 0.5);
  bots[0].height = 100;
  bots[0].hasFinished = true;
  bots[1].height = 84;
  bots[2].height = 72;
  bots[3].height = 60;

  const placement = computeRacePlacement(100, bots);
  assert.equal(placement.place, 2);
  assert.equal(placement.totalRacers, 5);
  assert.equal(placement.winnerName, bots[0].name);
});
