import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateProceduralQuestion,
  UnlimitedQuestionStream
} from './grammarGenerator';
import { GRAMMAR_QUESTIONS } from './grammarQuestions';
import { checkAnswer } from '../game/rules';
import { GrammarCategory } from '../types/game';

const CATEGORIES: GrammarCategory[] = [
  'subject-verb',
  'verb-tenses',
  'homophones',
  'pronouns',
  'comparatives',
  'plurals',
  'prepositions',
  'apostrophes'
];

test('generateProceduralQuestion produces valid questions for every category', () => {
  for (const cat of CATEGORIES) {
    for (let i = 0; i < 40; i++) {
      const q = generateProceduralQuestion(cat);
      assert.equal(q.category, cat);
      assert.ok(q.prompt.includes('___'), `Prompt should have a blank: ${q.prompt}`);
      assert.ok(q.options && q.options.length >= 2, `Should have >=2 options: ${q.prompt}`);
      assert.ok(
        q.options.some((opt) => opt.toLowerCase() === q.answer.toLowerCase()),
        `Options (${q.options.join(', ')}) must include answer '${q.answer}'`
      );
      assert.equal(checkAnswer(q, q.answer), true);
      assert.ok(q.ruleExplanation.length > 10);
      assert.ok(q.hint.length > 3);
    }
  }
});

test('UnlimitedQuestionStream streams 400+ questions smoothly with high prompt diversity', () => {
  const stream = new UnlimitedQuestionStream('all');
  const seenPrompts = new Set<string>();

  for (let i = 0; i < 400; i++) {
    const q = stream.next();
    assert.ok(q.id);
    assert.equal(checkAnswer(q, q.answer), true);
    seenPrompts.add(q.prompt);
  }

  assert.ok(
    seenPrompts.size >= 150,
    `Expected at least 150 unique prompts in 400 questions, got ${seenPrompts.size}`
  );
});

test('UnlimitedQuestionStream respects difficulty filter', () => {
  const easyStream = new UnlimitedQuestionStream('easy');
  for (let i = 0; i < 50; i++) {
    const q = easyStream.next();
    assert.equal(q.difficulty, 'easy');
  }
});

test('all curated GRAMMAR_QUESTIONS have valid multiple-choice options', () => {
  for (const q of GRAMMAR_QUESTIONS) {
    assert.ok(q.options && q.options.length >= 2, `Missing options on ${q.id}`);
    assert.ok(
      q.options.some((opt) => checkAnswer(q, opt)),
      `No option matches answer for ${q.id}`
    );
  }
});

test('UnlimitedQuestionStream remembers recent prompts across runs via localStorage', () => {
  const store = new Map<string, string>();
  const prevWindow = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v)
    }
  };

  try {
    const run1 = new UnlimitedQuestionStream('all');
    const run1Prompts = new Set<string>();
    for (let i = 0; i < 20; i++) {
      run1Prompts.add(run1.next().prompt);
    }

    const run2 = new UnlimitedQuestionStream('all');
    const run2Prompts: string[] = [];
    for (let i = 0; i < 20; i++) {
      run2Prompts.push(run2.next().prompt);
    }

    const overlap = run2Prompts.filter((p) => run1Prompts.has(p));
    assert.equal(
      overlap.length,
      0,
      `Expected zero repeated prompts between consecutive runs, got overlap: ${overlap.join(' | ')}`
    );
  } finally {
    if (prevWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window?: unknown }).window = prevWindow;
    }
  }
});
