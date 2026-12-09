import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createDefaultProgress,
  loadProgress,
  recordRunResult,
  resetProgress,
  saveProgress,
  StorageLike,
  updateLiveHeightPeak
} from './progressStorage';
import { PlayerStats } from '../types/game';
import { createEmptyCategoryStats } from './progressStorage';

function createMemoryStorage(): StorageLike {
  const store = new Map<string, string>();
  return {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => {
      store.set(k, v);
    },
    removeItem: (k) => {
      store.delete(k);
    }
  };
}

function makeStats(overrides: Partial<PlayerStats> = {}): PlayerStats {
  return {
    height: 24,
    targetHeight: 100,
    score: 1450,
    streak: 3,
    maxStreak: 6,
    correctAnswers: 10,
    totalAnswers: 12,
    categoryStats: createEmptyCategoryStats(),
    ...overrides
  };
}

test('progressStorage saves, loads, and resets cleanly', () => {
  const storage = createMemoryStorage();
  const initial = loadProgress(storage);
  assert.equal(initial.highestOverallHeight, 0);

  const custom = { ...createDefaultProgress(), bestEndlessHeight: 42, highestOverallHeight: 42 };
  saveProgress(custom, storage);

  const loaded = loadProgress(storage);
  assert.equal(loaded.bestEndlessHeight, 42);
  assert.equal(loaded.highestOverallHeight, 42);

  const afterReset = resetProgress(storage);
  assert.equal(afterReset.highestOverallHeight, 0);
  assert.equal(loadProgress(storage).highestOverallHeight, 0);
});

test('updateLiveHeightPeak persists new climb milestones immediately', () => {
  const storage = createMemoryStorage();
  let p = loadProgress(storage);

  const res1 = updateLiveHeightPeak(p, 'endless', 18, storage);
  assert.equal(res1.isNewRecord, true);
  assert.equal(res1.progress.bestEndlessHeight, 18);
  assert.equal(loadProgress(storage).highestOverallHeight, 18);

  const res2 = updateLiveHeightPeak(res1.progress, 'race', 10, storage);
  assert.equal(res2.isNewRecord, false);
  assert.equal(res2.progress.bestRaceHeight, 10);
  assert.equal(res2.progress.highestOverallHeight, 18);
});

test('recordRunResult accumulates lifetime climb height, wins, and run history', () => {
  const storage = createMemoryStorage();
  let p = loadProgress(storage);

  const run1 = recordRunResult(p, 'race', makeStats({ height: 100, score: 5200 }), true, storage);
  assert.equal(run1.isNewHeightRecord, true);
  assert.equal(run1.progress.racesWon, 1);
  assert.equal(run1.progress.totalMetersClimbed, 100);
  assert.equal(run1.progress.highestOverallHeight, 100);
  assert.equal(run1.progress.recentRuns.length, 1);

  const run2 = recordRunResult(
    run1.progress,
    'endless',
    makeStats({ height: 64, score: 3100 }),
    false,
    storage
  );
  assert.equal(run2.isNewHeightRecord, false);
  assert.equal(run2.progress.gamesPlayed, 2);
  assert.equal(run2.progress.totalMetersClimbed, 164);
  assert.equal(run2.progress.bestEndlessHeight, 64);
  assert.equal(run2.progress.recentRuns.length, 2);
  assert.equal(run2.progress.recentRuns[0].mode, 'endless');
});
