import { GrammarCategory, GrammarQuestion } from '../types/game';
import { GRAMMAR_QUESTIONS } from './grammarQuestions';

/**
 * Combinatorial Procedural Grammar Question Engine
 * Generates thousands of unique, grammatically accurate English questions
 * across all 8 grammar modules without requiring any external API calls.
 */

const CATEGORY_LABELS: Record<GrammarCategory, string> = {
  'subject-verb': 'Subject-Verb Agreement',
  'verb-tenses': 'Verb Tenses',
  homophones: 'Homophones & Word Choice',
  pronouns: 'Pronoun Usage',
  comparatives: 'Comparatives & Superlatives',
  plurals: 'Plural Nouns',
  prepositions: 'Prepositions',
  apostrophes: 'Apostrophes & Contractions'
};

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function shuffle<T>(arr: readonly T[], rng: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// ================= 1. SUBJECT-VERB DATA =================
const SVA_CONTAINERS = [
  { head: 'basket', modifier: 'fresh apples', tail: 'sitting on the kitchen counter' },
  { head: 'box', modifier: 'antique silver coins', tail: 'hidden beneath the floorboards' },
  { head: 'flock', modifier: 'migrating geese', tail: 'flying across the northern valley' },
  { head: 'pile', modifier: 'overdue library books', tail: 'waiting by the front door' },
  { head: 'crate', modifier: 'glass lanterns', tail: 'packed carefully for the expedition' },
  { head: 'bouquet', modifier: 'yellow sunflowers', tail: 'brightening the sunny windowsill' },
  { head: 'collection', modifier: 'rare gemstones', tail: 'displayed inside the museum vault' },
  { head: 'team', modifier: 'talented engineers', tail: 'testing the new solar bridge' },
  { head: 'fleet', modifier: 'cargo ships', tail: 'crossing the stormy ocean' },
  { head: 'stack', modifier: 'adventure comics', tail: 'resting on the top shelf' },
  { head: 'herd', modifier: 'mountain goats', tail: 'grazing near the rocky ridge' },
  { head: 'jar', modifier: 'painted marbles', tail: 'gleaming in the afternoon light' }
] as const;

const SVA_COMPANIONS = [
  { sing: 'The captain', plural: 'the sailors', action: 'preparing the ship for launch' },
  { sing: 'The explorer', plural: 'her guides', action: 'mapping the ancient canyon' },
  { sing: 'The violinist', plural: 'the drummers', action: 'rehearsing for tonight’s concert' },
  { sing: 'The baker', plural: 'the apprentices', action: 'decorating the wedding cakes' },
  { sing: 'The scientist', plural: 'her assistants', action: 'calibrating the telescope' },
  { sing: 'The coach', plural: 'the players', action: 'reviewing the tournament strategy' },
  { sing: 'The chef', plural: 'the kitchen helpers', action: 'simmering the spicy soup' },
  { sing: 'The climber', plural: 'his teammates', action: 'checking the safety ropes' }
] as const;

const SVA_CONNECTORS = ['along with', 'as well as', 'together with'] as const;

const SVA_INDEFINITES = [
  { subj: 'Everyone', note: 'Indefinite pronouns ending in -one are always singular.' },
  { subj: 'Everybody', note: 'Indefinite pronouns ending in -body are always singular.' },
  { subj: 'Nobody', note: "'Nobody' is grammatically singular." },
  { subj: 'Somebody', note: "'Somebody' always takes a singular verb." },
  { subj: 'Each of the climbers', note: "'Each' is singular regardless of the plural noun in 'of the climbers'." },
  { subj: 'Neither of the racers', note: "'Neither' refers to not one and not the other (singular)." },
  { subj: 'One of the lanterns', note: "The head word 'One' is singular." }
] as const;

const SVA_MEASUREMENTS = [
  { unit: 'Ten miles', predicate: 'a long distance to hike before noon.' },
  { unit: 'Fifty dollars', predicate: 'the exact price of the climbing gear.' },
  { unit: 'Three hours', predicate: 'plenty of time to finish the essay.' },
  { unit: 'Twenty minutes', predicate: 'all we need to cross the bridge.' },
  { unit: 'Five kilograms', predicate: 'too heavy for this tiny drone.' },
  { unit: 'Twelve kilometers', predicate: 'quite far to cycle uphill.' }
] as const;

// ================= 2. IRREGULAR VERB TRIPLETS =================
const IRREGULAR_VERBS = [
  { base: 'swim', past: 'swam', part: 'swum', fake: 'swimmed', obj: 'across the crystal lake' },
  { base: 'ring', past: 'rang', part: 'rung', fake: 'ringed', obj: 'the bronze tower bell' },
  { base: 'sing', past: 'sang', part: 'sung', fake: 'singed', obj: 'the victory anthem' },
  { base: 'drink', past: 'drank', part: 'drunk', fake: 'drinked', obj: 'all the cool spring water' },
  { base: 'begin', past: 'began', part: 'begun', fake: 'beginned', obj: 'the climb up the cliff' },
  { base: 'write', past: 'wrote', part: 'written', fake: 'writed', obj: 'three postcards home' },
  { base: 'break', past: 'broke', part: 'broken', fake: 'breaked', obj: 'the old speed record' },
  { base: 'choose', past: 'chose', part: 'chosen', fake: 'choosed', obj: 'the safest mountain path' },
  { base: 'speak', past: 'spoke', part: 'spoken', fake: 'speaked', obj: 'with the village elder' },
  { base: 'drive', past: 'drove', part: 'driven', fake: 'drived', obj: 'through the misty valley' },
  { base: 'ride', past: 'rode', part: 'ridden', fake: 'rided', obj: 'along the forest trail' },
  { base: 'fly', past: 'flew', part: 'flown', fake: 'flied', obj: 'over the sunlit clouds' },
  { base: 'grow', past: 'grew', part: 'grown', fake: 'growed', obj: 'giant pumpkins this autumn' },
  { base: 'throw', past: 'threw', part: 'thrown', fake: 'throwed', obj: 'the rope across the gap' },
  { base: 'know', past: 'knew', part: 'known', fake: 'knowed', obj: 'the secret shortcut for years' },
  { base: 'wear', past: 'wore', part: 'worn', fake: 'weared', obj: 'bright yellow rain boots' },
  { base: 'take', past: 'took', part: 'taken', fake: 'taked', obj: 'photographs of the summit' },
  { base: 'give', past: 'gave', part: 'given', fake: 'gived', obj: 'everyone a spare compass' },
  { base: 'see', past: 'saw', part: 'seen', fake: 'seed', obj: 'a shooting star above the ridge' },
  { base: 'eat', past: 'ate', part: 'eaten', fake: 'eated', obj: 'warm pancakes before dawn' },
  { base: 'draw', past: 'drew', part: 'drawn', fake: 'drawed', obj: 'a detailed map of the island' },
  { base: 'freeze', past: 'froze', part: 'frozen', fake: 'freezed', obj: 'overnight in the icy wind' },
  { base: 'steal', past: 'stole', part: 'stolen', fake: 'stealed', obj: 'the golden compass from the cave' },
  { base: 'hide', past: 'hid', part: 'hidden', fake: 'hided', obj: 'the treasure map behind the clock' }
] as const;

const ACTORS = [
  'the explorer',
  'Maya',
  'our team captain',
  'the young inventor',
  'Liam',
  'the cheerful ranger',
  'Sofia',
  'the veteran pilot',
  'Noah',
  'the mountain guide'
] as const;

const PAST_TIMES = [
  'Yesterday morning,',
  'Last weekend,',
  'Two days ago,',
  'Earlier today,',
  'Last summer,'
] as const;

// ================= 3. HOMOPHONES =================
const HOMOPHONE_ITEMS = ['backpacks', 'helmets', 'compasses', 'water bottles', 'notebooks', 'ropes'] as const;
const HOMOPHONE_LANDMARKS = ['flat boulder', 'wooden bench', 'stone archway', 'base camp tent', 'mossy ledge'] as const;
const HOMOPHONE_CREATURES = ['mountain fox', 'snowy owl', 'golden eagle', 'red squirrel', 'spotted deer'] as const;

function buildDynamicHomophone(rng: () => number, targetDiff?: 'easy' | 'medium' | 'hard'): GrammarQuestion {
  const actor = pick(ACTORS, rng);
  const capActor = actor.charAt(0).toUpperCase() + actor.slice(1);
  const name = pick(['Alex', 'Maya', 'Jordan', 'Elena', 'Lucas', 'Priya', 'Sam', 'Chloe'], rng);
  const group = pick(['campers', 'hikers', 'climbers', 'explorers', 'runners', 'scouts'], rng);
  const item = pick(HOMOPHONE_ITEMS, rng);
  const landmark = pick(HOMOPHONE_LANDMARKS, rng);
  const creature = pick(HOMOPHONE_CREATURES, rng);

  const easyTemplates = [
    () => ({
      prompt: `The ${group} packed ___ ${item} before sunrise.`,
      options: ['their', 'there', "they're"],
      answer: 'their',
      rule: "'Their' shows possession. 'There' refers to a place, and 'they're' means 'they are'.",
      hint: `Which word shows ownership of the ${item}?`
    }),
    () => ({
      prompt: `Please place the extra ${item} over ___ on the ${landmark}.`,
      options: ['there', 'their', "they're"],
      answer: 'there',
      rule: "'There' indicates a location or place.",
      hint: 'Points to a location.'
    }),
    () => ({
      prompt: `Look at the ${group}—___ already halfway up the cliff!`,
      options: ["they're", 'their', 'there'],
      answer: "they're",
      rule: "'They're' is the contraction of 'they are'.",
      hint: "Try substituting 'they are'."
    }),
    () => ({
      prompt: `The ${creature} curled ___ tail near the warm lantern.`,
      options: ['its', "it's"],
      answer: 'its',
      rule: "'Its' is possessive; 'it's' always means 'it is' or 'it has'.",
      hint: 'Possessive pronoun with no apostrophe.'
    }),
    () => ({
      prompt: `___ smart to double-check your grammar before climbing higher!`,
      options: ["It's", 'Its'],
      answer: "it's",
      rule: "'It's' is short for 'It is'.",
      hint: "Read it aloud as 'It is'."
    }),
    () => ({
      prompt: `${name}, make sure ___ ${item} are secured before sprinting.`,
      options: ['your', "you're"],
      answer: 'your',
      rule: "'Your' is possessive; 'you're' is a contraction for 'you are'.",
      hint: `Ownership of the ${item}.`
    }),
    () => ({
      prompt: `Keep climbing, ${name}—___ setting a brand-new record!`,
      options: ["you're", 'your'],
      answer: "you're",
      rule: "'You're' is the contraction of 'you are'.",
      hint: "Substitute 'you are'."
    }),
    () => ({
      prompt: `This mountain trail is far steeper ___ we expected.`,
      options: ['than', 'then'],
      answer: 'than',
      rule: "'Than' is used for comparisons; 'then' indicates time or sequence.",
      hint: 'Comparing two things uses -a-.'
    })
  ];

  const mediumTemplates = [
    () => ({
      prompt: `Sudden mountain storms can seriously ___ ${name}'s visibility.`,
      options: ['affect', 'effect'],
      answer: 'affect',
      rule: "'Affect' is a verb meaning to influence or change.",
      hint: 'Needs an action verb (RAVEN: Affect = Verb).'
    }),
    () => ({
      prompt: `The cool alpine breeze had a refreshing ___ on the ${group}.`,
      options: ['effect', 'affect'],
      answer: 'effect',
      rule: "'Effect' is a noun meaning a result or outcome.",
      hint: "Follows the adjective 'refreshing' as a noun."
    }),
    () => ({
      prompt: `Every member of the team brought ${item} ___ ${name}.`,
      options: ['except', 'accept'],
      answer: 'except',
      rule: "'Except' means excluding or leaving out; 'accept' means to receive or agree.",
      hint: 'Means "other than" or "excluding".'
    }),
    () => ({
      prompt: `${capActor} proudly stepped forward to ___ the summit trophy.`,
      options: ['accept', 'except'],
      answer: 'accept',
      rule: "'Accept' is a verb meaning to receive willingly.",
      hint: 'Verb meaning to receive.'
    }),
    () => ({
      prompt: `Tie your knot tightly so you do not ___ your ${item} on the climb.`,
      options: ['lose', 'loose'],
      answer: 'lose',
      rule: "'Lose' is a verb meaning to misplace or fail to win. 'Loose' is an adjective meaning not tight.",
      hint: 'Action verb meaning to misplace.'
    }),
    () => ({
      prompt: `One strap on ${name}'s pack feels a little ___, so tighten it first!`,
      options: ['loose', 'lose'],
      answer: 'loose',
      rule: "'Loose' is an adjective meaning unfastened or not tight.",
      hint: 'Describes how secure the strap is.'
    })
  ];

  const hardTemplates = [
    () => ({
      prompt: `${capActor} checked the sky to see ___ the storm would clear before noon.`,
      options: ['whether', 'weather'],
      answer: 'whether',
      rule: "'Whether' introduces alternatives or possibilities; 'weather' refers to atmospheric conditions.",
      hint: 'Introduces a yes/no possibility.'
    }),
    () => ({
      prompt: `Honesty and teamwork are core ___ shared by the ${group}.`,
      options: ['principles', 'principals'],
      answer: 'principles',
      rule: "'Principles' are fundamental truths or rules; 'principals' are school leaders.",
      hint: 'Values or rules to follow.'
    }),
    () => ({
      prompt: `The summit team waited for calmer ___ before crossing the ridge.`,
      options: ['weather', 'whether'],
      answer: 'weather',
      rule: "'Weather' refers to atmospheric conditions like wind, rain, or sunshine.",
      hint: 'Refers to climate and sky conditions.'
    }),
    () => ({
      prompt: `Every stone step on the ancient staircase looked ___ than the map showed.`,
      options: ['farther', 'further'],
      answer: 'farther',
      rule: "'Farther' typically describes measurable physical distance.",
      hint: 'Physical distance along a staircase.'
    })
  ];

  const chosenDiff = targetDiff ?? pick(['easy', 'medium', 'hard'] as const, rng);
  const chosenBuilder =
    chosenDiff === 'easy'
      ? pick(easyTemplates, rng)
      : chosenDiff === 'medium'
        ? pick(mediumTemplates, rng)
        : pick(hardTemplates, rng);
  const built = chosenBuilder();

  return {
    id: nextId('hom'),
    category: 'homophones',
    categoryLabel: CATEGORY_LABELS['homophones'],
    difficulty: chosenDiff,
    prompt: built.prompt,
    options: shuffle(built.options, rng),
    answer: built.answer.toLowerCase(),
    acceptedAnswers: [built.answer.toLowerCase()],
    ruleExplanation: built.rule,
    hint: built.hint
  };
}

// ================= 4. PRONOUNS =================
const NAMES = ['Alex', 'Maya', 'Jordan', 'Elena', 'Lucas', 'Priya', 'Sam', 'Chloe'] as const;
const PRAISE_VERBS = ['praised', 'cheered', 'thanked', 'invited', 'spotted', 'congratulated'] as const;
const PREP_PHRASES = ['Between', 'For', 'Beside', 'According to', 'Behind'] as const;
const COMP_ADJS = ['taller', 'faster', 'quicker', 'stronger', 'louder', 'older'] as const;

// ================= 5. COMPARATIVES & SUPERLATIVES =================
const SHORT_ADJS = [
  { base: 'tall', comp: 'taller', sup: 'tallest', fakeComp: 'more tall', noun: 'tower' },
  { base: 'fast', comp: 'faster', sup: 'fastest', fakeComp: 'more fast', noun: 'runner' },
  { base: 'bright', comp: 'brighter', sup: 'brightest', fakeComp: 'more bright', noun: 'lantern' },
  { base: 'steep', comp: 'steeper', sup: 'steepest', fakeComp: 'more steep', noun: 'mountain trail' },
  { base: 'wide', comp: 'wider', sup: 'widest', fakeComp: 'more wide', noun: 'river bridge' },
  { base: 'high', comp: 'higher', sup: 'highest', fakeComp: 'more high', noun: 'castle peak' },
  { base: 'warm', comp: 'warmer', sup: 'warmest', fakeComp: 'more warm', noun: 'campfire' }
] as const;

const LONG_ADJS = [
  { base: 'difficult', comp: 'more difficult', sup: 'most difficult', bad: 'difficulter', noun: 'riddle' },
  { base: 'colorful', comp: 'more colorful', sup: 'most colorful', bad: 'colorfuler', noun: 'parrot' },
  { base: 'exciting', comp: 'more exciting', sup: 'most exciting', bad: 'excitinger', noun: 'adventure' },
  { base: 'dangerous', comp: 'more dangerous', sup: 'most dangerous', bad: 'dangerouser', noun: 'volcano' },
  { base: 'comfortable', comp: 'more comfortable', sup: 'most comfortable', bad: 'comfortabler', noun: 'backpack' },
  { base: 'courageous', comp: 'more courageous', sup: 'most courageous', bad: 'courageouser', noun: 'knight' }
] as const;

// ================= 6. IRREGULAR PLURALS =================
const PLURAL_ITEMS = [
  { sing: 'wolf', plural: 'wolves', fakes: ['wolfs', 'wolveses'], ctx: 'howled under the silver moon', rule: "Nouns ending in -f often change -f to -ves (wolf -> wolves).", diff: 'easy' as const },
  { sing: 'leaf', plural: 'leaves', fakes: ['leafs', 'leaveses'], ctx: 'drifted onto the mossy steps', rule: "Nouns ending in -f change to -ves (leaf -> leaves).", diff: 'easy' as const },
  { sing: 'shelf', plural: 'shelves', fakes: ['shelfs', 'shelfes'], ctx: 'held dozens of ancient spellbooks', rule: "Nouns ending in -f change to -ves (shelf -> shelves).", diff: 'easy' as const },
  { sing: 'knife', plural: 'knives', fakes: ['knifes', 'kniveses'], ctx: 'were stored safely inside the camp chest', rule: "Nouns ending in -fe change to -ves (knife -> knives).", diff: 'easy' as const },
  { sing: 'scarf', plural: 'scarves', fakes: ['scarfs', 'scarvese'], ctx: 'fluttered in the icy mountain breeze', rule: "'Scarf' forms its standard plural as 'scarves'.", diff: 'easy' as const },
  { sing: 'goose', plural: 'geese', fakes: ['gooses', 'geeses'], ctx: 'glided gracefully over the canyon', rule: "'Goose' mutates its internal vowel to 'geese'.", diff: 'easy' as const },
  { sing: 'tooth', plural: 'teeth', fakes: ['tooths', 'toothes'], ctx: 'of the carved stone dragon sparkled', rule: "'Tooth' forms its irregular plural as 'teeth'.", diff: 'easy' as const },
  { sing: 'mouse', plural: 'mice', fakes: ['mouses', 'mices'], ctx: 'scurried quietly behind the wooden crate', rule: "'Mouse' forms its irregular plural as 'mice'.", diff: 'easy' as const },
  { sing: 'foot', plural: 'feet', fakes: ['foots', 'feets'], ctx: 'left muddy prints across the bridge', rule: "'Foot' mutates to 'feet' in the plural.", diff: 'easy' as const },
  { sing: 'analysis', plural: 'analyses', fakes: ['analysises', 'analysiss'], ctx: 'of the volcanic rock were published today', rule: "Greek words ending in -is change to -es (analysis -> analyses).", diff: 'medium' as const },
  { sing: 'crisis', plural: 'crises', fakes: ['crisises', 'crisies'], ctx: 'were averted by quick teamwork', rule: "Words ending in -is change to -es in the plural (crisis -> crises).", diff: 'medium' as const },
  { sing: 'hypothesis', plural: 'hypotheses', fakes: ['hypothesises', 'hypothesi'], ctx: 'were tested inside the observatory', rule: "Greek nouns ending in -is form plurals with -es (hypothesis -> hypotheses).", diff: 'hard' as const },
  { sing: 'oasis', plural: 'oases', fakes: ['oasises', 'oasies'], ctx: 'provided cool water across the desert', rule: "'Oasis' changes -is to -es in the plural ('oases').", diff: 'medium' as const },
  { sing: 'phenomenon', plural: 'phenomena', fakes: ['phenomenons', 'phenomenas'], ctx: 'lit up the polar night sky', rule: "Greek nouns ending in -on become -a in the plural (phenomenon -> phenomena).", diff: 'hard' as const },
  { sing: 'criterion', plural: 'criteria', fakes: ['criterions', 'criterias'], ctx: 'must be met before entering the finale', rule: "'Criterion' becomes 'criteria' in the plural.", diff: 'hard' as const },
  { sing: 'cactus', plural: 'cacti', fakes: ['cactuseses', 'cactuss'], ctx: 'grew tall along the sunlit canyon floor', rule: "Latin nouns ending in -us often take -i in the plural (cactus -> cacti).", diff: 'medium' as const }
] as const;

const PLURAL_QUANTIFIERS = ['Several', 'Many', 'Three', 'A dozen', 'Countless'] as const;

// ================= 7. PREPOSITIONS =================
const PREP_COLLOCATIONS = [
  { head: 'capable', prep: 'of', wrongs: ['to', 'for'], clause: 'scaling even the steepest cliffs.', diff: 'easy' as const },
  { head: 'proud', prep: 'of', wrongs: ['for', 'with'], clause: 'reaching the golden summit.', diff: 'easy' as const },
  { head: 'aware', prep: 'of', wrongs: ['about', 'to'], clause: 'the rising heat below.', diff: 'easy' as const },
  { head: 'fond', prep: 'of', wrongs: ['with', 'to'], clause: 'solving tricky word puzzles.', diff: 'easy' as const },
  { head: 'immune', prep: 'to', wrongs: ['from', 'against'], clause: 'ordinary sparks and smoke.', diff: 'medium' as const },
  { head: 'dedicated', prep: 'to', wrongs: ['for', 'with'], clause: 'mastering every grammar rule.', diff: 'medium' as const },
  { head: 'accustomed', prep: 'to', wrongs: ['with', 'for'], clause: 'climbing at high altitudes.', diff: 'hard' as const },
  { head: 'satisfied', prep: 'with', wrongs: ['by', 'about'], clause: 'their steady progress upward.', diff: 'medium' as const },
  { head: 'familiar', prep: 'with', wrongs: ['to', 'on'], clause: 'every trail on this mountain.', diff: 'medium' as const },
  { head: 'interested', prep: 'in', wrongs: ['on', 'at'], clause: 'exploring ancient ruins.', diff: 'easy' as const },
  { head: 'responsible', prep: 'for', wrongs: ['of', 'to'], clause: 'guiding the expedition safely.', diff: 'easy' as const },
  { head: 'famous', prep: 'for', wrongs: ['of', 'with'], clause: 'its glowing crystal towers.', diff: 'easy' as const }
] as const;

const PREP_VERBS = [
  { verb: 'comply', prep: 'with', wrongs: ['to', 'by'], tail: 'all safety guidelines.', diff: 'medium' as const },
  { verb: 'rely', prep: 'on', wrongs: ['at', 'to'], tail: 'their teamwork and focus.', diff: 'easy' as const },
  { verb: 'insist', prep: 'on', wrongs: ['in', 'for'], tail: 'checking every rope knot twice.', diff: 'medium' as const },
  { verb: 'succeed', prep: 'in', wrongs: ['on', 'at'], tail: 'reaching the clouds first.', diff: 'medium' as const },
  { verb: 'apologize', prep: 'for', wrongs: ['about', 'of'], tail: 'dropping the chalk bag.', diff: 'easy' as const },
  { verb: 'participate', prep: 'in', wrongs: ['on', 'to'], tail: 'the annual tower climb.', diff: 'easy' as const }
] as const;

// ================= 8. APOSTROPHES =================
const PLURAL_OWNERS = [
  { sing: 'nurse', plural: 'nurses', item: 'uniforms', tail: 'were neatly folded', diff: 'easy' as const },
  { sing: 'climber', plural: 'climbers', item: 'helmets', tail: 'gleamed under the spotlight', diff: 'easy' as const },
  { sing: 'teacher', plural: 'teachers', item: 'notebooks', tail: 'were stacked on the desk', diff: 'easy' as const },
  { sing: 'player', plural: 'players', item: 'jerseys', tail: 'dried quickly in the sun', diff: 'easy' as const },
  { sing: 'puppy', plural: 'puppies', item: 'collars', tail: 'had tiny silver bells', diff: 'medium' as const },
  { sing: 'explorer', plural: 'explorers', item: 'maps', tail: 'revealed a hidden staircase', diff: 'easy' as const },
  { sing: 'wizard', plural: 'wizards', item: 'lanterns', tail: 'glowed with violet sparks', diff: 'medium' as const }
] as const;

const IRREG_OWNERS = [
  { word: 'children', item: 'playground', tail: 'was painted bright sky blue.' },
  { word: 'women', item: 'relay team', tail: 'won first place in the race.' },
  { word: 'men', item: 'expedition jackets', tail: 'kept out the mountain wind.' },
  { word: 'people', item: 'applause', tail: 'echoed through the canyon.' }
] as const;

let genCounter = 0;

function nextId(prefix: string): string {
  genCounter += 1;
  return `gen-${prefix}-${genCounter}-${Math.floor(Math.random() * 10000)}`;
}

function generateSubjectVerb(rng: () => number, targetDiff?: 'easy' | 'medium' | 'hard'): GrammarQuestion {
  const roll = rng();
  if ((targetDiff === 'easy' || (!targetDiff && roll < 0.35))) {
    const c = pick(SVA_CONTAINERS, rng);
    const pair = pick([
      { ok: 'is', bad: 'are', tense: 'present singular' },
      { ok: 'was', bad: 'were', tense: 'past singular' },
      { ok: 'has', bad: 'have', tense: 'singular' }
    ], rng);
    const prompt =
      pair.ok === 'has'
        ? `The ${c.head} of ${c.modifier} ___ been ${c.tail}.`
        : `The ${c.head} of ${c.modifier} ___ ${c.tail}.`;

    return {
      id: nextId('sva'),
      category: 'subject-verb',
      categoryLabel: CATEGORY_LABELS['subject-verb'],
      difficulty: 'easy',
      prompt,
      options: shuffle([pair.ok, pair.bad], rng),
      answer: pair.ok,
      acceptedAnswers: [pair.ok],
      ruleExplanation: `The head subject '${c.head}' is singular, even though '${c.modifier}' in the prepositional phrase is plural.`,
      hint: `Ignore 'of ${c.modifier}' and match the verb to '${c.head}'.`
    };
  }

  if (targetDiff === 'hard' || (!targetDiff && roll > 0.72)) {
    if (rng() < 0.5) {
      const m = pick(SVA_MEASUREMENTS, rng);
      return {
        id: nextId('sva'),
        category: 'subject-verb',
        categoryLabel: CATEGORY_LABELS['subject-verb'],
        difficulty: 'hard',
        prompt: `${m.unit} ___ ${m.predicate}`,
        options: shuffle(['is', 'are'], rng),
        answer: 'is',
        acceptedAnswers: ['is'],
        ruleExplanation: `Amounts of distance, time, money, or weight (${m.unit}) act as a single collective unit and take a singular verb ('is').`,
        hint: 'Treat the measurement as one single total amount.'
      };
    }
    const pair = pick(SVA_COMPANIONS, rng);
    const pluralFirst = rng() < 0.5;
    const first = pluralFirst ? pair.plural : pair.sing;
    const second = pluralFirst ? pair.sing.toLowerCase() : pair.plural;
    const correct = pluralFirst ? 'is' : 'are';
    const wrong = pluralFirst ? 'are' : 'is';
    const useNeither = rng() < 0.5;
    const conjA = useNeither ? 'Neither' : 'Either';
    const conjB = useNeither ? 'nor' : 'or';

    return {
      id: nextId('sva'),
      category: 'subject-verb',
      categoryLabel: CATEGORY_LABELS['subject-verb'],
      difficulty: 'hard',
      prompt: `${conjA} ${first.toLowerCase()} ${conjB} ${second} ___ ${pair.action}.`,
      options: shuffle([correct, wrong], rng),
      answer: correct,
      acceptedAnswers: [correct],
      ruleExplanation: `With '${conjA.toLowerCase()}... ${conjB}', the verb agrees with the subject closest to it ('${second}').`,
      hint: `Check whether '${second}' is singular or plural.`
    };
  }

  if (rng() < 0.5) {
    const pair = pick(SVA_COMPANIONS, rng);
    const conn = pick(SVA_CONNECTORS, rng);
    return {
      id: nextId('sva'),
      category: 'subject-verb',
      categoryLabel: CATEGORY_LABELS['subject-verb'],
      difficulty: 'medium',
      prompt: `${pair.sing}, ${conn} ${pair.plural}, ___ ${pair.action}.`,
      options: shuffle(['is', 'are'], rng),
      answer: 'is',
      acceptedAnswers: ['is'],
      ruleExplanation: `Modifying phrases like '${conn}' do not make a singular subject ('${pair.sing}') plural.`,
      hint: `Ignore the phrase inside the commas (${conn}...).`
    };
  }

  const indef = pick(SVA_INDEFINITES, rng);
  const verbPair = rng() < 0.5 ? { ok: 'was', bad: 'were' } : { ok: 'has', bad: 'have' };
  const tail =
    verbPair.ok === 'was'
      ? 'ready to race to the summit.'
      : 'already packed extra climbing chalk.';
  return {
    id: nextId('sva'),
    category: 'subject-verb',
    categoryLabel: CATEGORY_LABELS['subject-verb'],
    difficulty: 'medium',
    prompt: `${indef.subj} ___ ${tail}`,
    options: shuffle([verbPair.ok, verbPair.bad], rng),
    answer: verbPair.ok,
    acceptedAnswers: [verbPair.ok],
    ruleExplanation: indef.note,
    hint: 'Think of each individual one at a time (singular).'
  };
}

function generateVerbTense(rng: () => number, targetDiff?: 'easy' | 'medium' | 'hard'): GrammarQuestion {
  if (targetDiff === 'hard' || (!targetDiff && rng() < 0.22)) {
    const scenarios = [
      { subj: 'I', cond: 'an eagle', action: 'soar over the volcano peak' },
      { subj: 'she', cond: 'a wizard', action: 'conjure a staircase of crystal' },
      { subj: 'he', cond: 'in charge of the expedition', action: 'bring twice as many ropes' },
      { subj: 'I', cond: 'faster than the wind', action: 'reach the crown in seconds' }
    ];
    const s = pick(scenarios, rng);
    return {
      id: nextId('vt'),
      category: 'verb-tenses',
      categoryLabel: CATEGORY_LABELS['verb-tenses'],
      difficulty: 'hard',
      prompt: `If ${s.subj} ___ ${s.cond}, ${s.subj} would ${s.action}.`,
      options: shuffle(['were', 'was', 'am'], rng),
      answer: 'were',
      acceptedAnswers: ['were'],
      ruleExplanation: "Hypothetical or contrary-to-fact 'if' clauses use the subjunctive 'were' for all subjects.",
      hint: 'Unreal or imaginary wish -> subjunctive mood.'
    };
  }

  const v = pick(IRREGULAR_VERBS, rng);
  const actor = pick(ACTORS, rng);
  const capActor = actor.charAt(0).toUpperCase() + actor.slice(1);
  const useParticiple = targetDiff === 'medium' || (!targetDiff && rng() < 0.5);

  if (useParticiple) {
    const aux = rng() < 0.5 ? 'has' : 'had';
    return {
      id: nextId('vt'),
      category: 'verb-tenses',
      categoryLabel: CATEGORY_LABELS['verb-tenses'],
      difficulty: 'medium',
      prompt: `${capActor} ${aux} already ___ ${v.obj}.`,
      options: shuffle([v.part, v.past, v.fake], rng),
      answer: v.part,
      acceptedAnswers: [v.part],
      ruleExplanation: `With the helper verb '${aux}', use the past participle '${v.part}' (${v.base} -> ${v.past} -> ${v.part}).`,
      hint: `Helper '${aux}' needs the past participle form.`
    };
  }

  const time = pick(PAST_TIMES, rng);
  return {
    id: nextId('vt'),
    category: 'verb-tenses',
    categoryLabel: CATEGORY_LABELS['verb-tenses'],
    difficulty: 'easy',
    prompt: `${time} ${actor} ___ ${v.obj}.`,
    options: shuffle([v.past, v.part, v.fake], rng),
    answer: v.past,
    acceptedAnswers: [v.past],
    ruleExplanation: `Simple past tense without a helper verb uses '${v.past}' (${v.base} -> ${v.past} -> ${v.part}).`,
    hint: `Simple past of '${v.base}' (no 'has/had').`
  };
}

function generateHomophone(rng: () => number, targetDiff?: 'easy' | 'medium' | 'hard'): GrammarQuestion {
  return buildDynamicHomophone(rng, targetDiff);
}

function generatePronoun(rng: () => number, targetDiff?: 'easy' | 'medium' | 'hard'): GrammarQuestion {
  const name = pick(NAMES, rng);
  const roll = rng();

  if (targetDiff === 'hard' || (!targetDiff && roll > 0.68)) {
    const verb = pick(['did the guide invite', 'did the crowd cheer for', 'should the captain choose', 'did the detective spot'], rng);
    return {
      id: nextId('pro'),
      category: 'pronouns',
      categoryLabel: CATEGORY_LABELS['pronouns'],
      difficulty: 'hard',
      prompt: `___ ${verb} to lead the next tower climb?`,
      options: shuffle(['Whom', 'Who'], rng),
      answer: 'whom',
      acceptedAnswers: ['whom'],
      ruleExplanation: "'Whom' is the objective case pronoun because it receives the action of the verb (test: 'invite him' -> whom).",
      hint: "Answer the question using 'he' (Who) or 'him' (Whom)."
    };
  }

  if (targetDiff === 'medium' || (!targetDiff && roll > 0.34)) {
    if (rng() < 0.5) {
      const prep = pick(PREP_PHRASES, rng);
      return {
        id: nextId('pro'),
        category: 'pronouns',
        categoryLabel: CATEGORY_LABELS['pronouns'],
        difficulty: 'medium',
        prompt: `${prep} ${name} and ___, this shortcut looks much faster.`,
        options: shuffle(['me', 'I'], rng),
        answer: 'me',
        acceptedAnswers: ['me'],
        ruleExplanation: `Prepositions like '${prep.toLowerCase()}' must be followed by objective pronouns ('${name} and me').`,
        hint: `Drop '${name} and' to hear it: '${prep} me'.`
      };
    }

    const adj = pick(COMP_ADJS, rng);
    return {
      id: nextId('pro'),
      category: 'pronouns',
      categoryLabel: CATEGORY_LABELS['pronouns'],
      difficulty: 'medium',
      prompt: `${name} climbs noticeably ${adj} than ___ do on steep cliffs.`,
      options: shuffle(['I', 'me'], rng),
      answer: 'i',
      acceptedAnswers: ['i'],
      ruleExplanation: "With the verb 'do' following 'than', the subjective pronoun 'I' is required ('than I do').",
      hint: "Read the verb 'do' right after the blank."
    };
  }

  const action = pick(PRAISE_VERBS, rng);
  const context = pick([
    'for reaching the top checkpoint',
    'after solving the tricky riddle',
    'before the countdown began'
  ], rng);
  return {
    id: nextId('pro'),
    category: 'pronouns',
    categoryLabel: CATEGORY_LABELS['pronouns'],
    difficulty: 'easy',
    prompt: `The team coach ${action} ${name} and ___ ${context}.`,
    options: shuffle(['me', 'I'], rng),
    answer: 'me',
    acceptedAnswers: ['me'],
    ruleExplanation: `The pronoun receives the action of '${action}' (direct object), so 'me' is required.`,
    hint: `Remove '${name} and': 'The team coach ${action} me.'`
  };
}

function generateComparative(rng: () => number, targetDiff?: 'easy' | 'medium' | 'hard'): GrammarQuestion {
  const roll = rng();

  if (targetDiff === 'hard' || (!targetDiff && roll > 0.7)) {
    const name = pick(NAMES, rng);
    const weatherEvent = pick(['gale', 'blizzard', 'rainstorm', 'headwind'], rng);
    const irregulars = [
      {
        prompt: `Today’s mountain ${weatherEvent} is even ___ than yesterday’s storm.`,
        ok: 'worse',
        opts: ['worse', 'badder', 'worst'],
        rule: "The comparative form of 'bad' is 'worse' ('badder' is nonstandard).",
        hint: 'Bad -> Worse -> Worst.'
      },
      {
        prompt: `Of all the climbers in the finals, ${name} performed the ___.`,
        ok: 'best',
        opts: ['best', 'better', 'goodest'],
        rule: "Comparing three or more requires the superlative 'best' (good/well -> better -> best).",
        hint: 'Good -> Better -> Best.'
      },
      {
        prompt: `${name} solves tricky word riddles ___ than anyone else on the squad.`,
        ok: 'better',
        opts: ['better', 'more well', 'gooder'],
        rule: "The comparative of the adverb 'well' is 'better'.",
        hint: 'Well -> Better -> Best.'
      },
      {
        prompt: `Among all five expeditions, this route required the ___ amount of gear.`,
        ok: 'least',
        opts: ['least', 'less', 'lessest'],
        rule: "Comparing three or more quantities uses the superlative 'least' (little -> less -> least).",
        hint: 'Little -> Less -> Least.'
      }
    ];
    const item = pick(irregulars, rng);
    return {
      id: nextId('comp'),
      category: 'comparatives',
      categoryLabel: CATEGORY_LABELS['comparatives'],
      difficulty: 'hard',
      prompt: item.prompt,
      options: shuffle(item.opts, rng),
      answer: item.ok,
      acceptedAnswers: [item.ok],
      ruleExplanation: item.rule,
      hint: item.hint
    };
  }

  if (targetDiff === 'medium' || (!targetDiff && roll > 0.35)) {
    const adj = pick(SHORT_ADJS, rng);
    const twoItems = rng() < 0.55;
    if (twoItems) {
      return {
        id: nextId('comp'),
        category: 'comparatives',
        categoryLabel: CATEGORY_LABELS['comparatives'],
        difficulty: 'medium',
        prompt: `Between the two paths, the left ${adj.noun} is clearly ___.`,
        options: shuffle([adj.comp, adj.sup, adj.fakeComp], rng),
        answer: adj.comp,
        acceptedAnswers: [adj.comp],
        ruleExplanation: `When comparing exactly two things, use the comparative form ('${adj.comp}'), not the superlative ('${adj.sup}').`,
        hint: 'Exactly TWO items are being compared.'
      };
    }
    return {
      id: nextId('comp'),
      category: 'comparatives',
      categoryLabel: CATEGORY_LABELS['comparatives'],
      difficulty: 'medium',
      prompt: `Of all seven peaks in the range, that ${adj.noun} is the ___.`,
      options: shuffle([adj.sup, adj.comp, adj.fakeComp], rng),
      answer: adj.sup,
      acceptedAnswers: [adj.sup],
      ruleExplanation: `Comparing three or more items requires the superlative ('${adj.sup}').`,
      hint: 'Seven items = superlative (-est).'
    };
  }

  const ladj = pick(LONG_ADJS, rng);
  return {
    id: nextId('comp'),
    category: 'comparatives',
    categoryLabel: CATEGORY_LABELS['comparatives'],
    difficulty: 'easy',
    prompt: `This ${ladj.noun} is much ___ than the one we saw yesterday.`,
    options: shuffle([ladj.comp, ladj.bad, ladj.sup], rng),
    answer: ladj.comp,
    acceptedAnswers: [ladj.comp],
    ruleExplanation: `Long adjectives with multiple syllables form the comparative with 'more' ('${ladj.comp}').`,
    hint: `Multi-syllable adjective + 'than' -> 'more ...'.`
  };
}

function generatePlural(rng: () => number, targetDiff?: 'easy' | 'medium' | 'hard'): GrammarQuestion {
  const filtered = targetDiff
    ? PLURAL_ITEMS.filter((p) => p.diff === targetDiff)
    : PLURAL_ITEMS;
  const item = pick(filtered.length > 0 ? filtered : PLURAL_ITEMS, rng);
  const quant = pick(PLURAL_QUANTIFIERS, rng);

  return {
    id: nextId('plu'),
    category: 'plurals',
    categoryLabel: CATEGORY_LABELS['plurals'],
    difficulty: item.diff,
    prompt: `${quant} ${item.sing === 'tooth' ? 'sharp ' : ''}___ ${item.ctx}.`,
    options: shuffle([item.plural, ...item.fakes], rng),
    answer: item.plural,
    acceptedAnswers: [item.plural],
    ruleExplanation: item.rule,
    hint: `Plural form of '${item.sing}'.`
  };
}

function generatePreposition(rng: () => number, targetDiff?: 'easy' | 'medium' | 'hard'): GrammarQuestion {
  const actor = pick(ACTORS, rng);
  const capActor = actor.charAt(0).toUpperCase() + actor.slice(1);
  if (rng() < 0.6) {
    const filtered = targetDiff
      ? PREP_COLLOCATIONS.filter((c) => c.diff === targetDiff)
      : PREP_COLLOCATIONS;
    const item = pick(filtered.length > 0 ? filtered : PREP_COLLOCATIONS, rng);
    return {
      id: nextId('prep'),
      category: 'prepositions',
      categoryLabel: CATEGORY_LABELS['prepositions'],
      difficulty: item.diff,
      prompt: `${capActor} is ${item.head} ___ ${item.clause}`,
      options: shuffle([item.prep, ...item.wrongs], rng),
      answer: item.prep,
      acceptedAnswers: [item.prep],
      ruleExplanation: `The adjective '${item.head}' standardly collocates with the preposition '${item.prep}'.`,
      hint: `${item.head} + ___`
    };
  }

  const filteredV = targetDiff
    ? PREP_VERBS.filter((v) => v.diff === targetDiff)
    : PREP_VERBS;
  const item = pick(filteredV.length > 0 ? filteredV : PREP_VERBS, rng);
  return {
    id: nextId('prep'),
    category: 'prepositions',
    categoryLabel: CATEGORY_LABELS['prepositions'],
    difficulty: item.diff,
    prompt: `${capActor} promised to ${item.verb} ___ ${item.tail}`,
    options: shuffle([item.prep, ...item.wrongs], rng),
    answer: item.prep,
    acceptedAnswers: [item.prep],
    ruleExplanation: `The verb '${item.verb}' pairs idiomatically with the preposition '${item.prep}'.`,
    hint: `${item.verb} + ___`
  };
}

function generateApostrophe(rng: () => number, targetDiff?: 'easy' | 'medium' | 'hard'): GrammarQuestion {
  if (targetDiff === 'hard' || (!targetDiff && rng() < 0.25)) {
    const item = pick(['backpack', 'compass', 'climbing rope', 'lantern', 'water flask'], rng);
    const place = pick(['base camp gate', 'crystal bridge', 'northern ridge', 'summit checkpoint'], rng);
    const contr = pick([
      {
        prompt: `___ ${item} was left near the ${place}?`,
        opts: ['Whose', "Who's"],
        ans: 'whose',
        rule: "'Whose' asks about possession. 'Who's' is a contraction meaning 'who is' or 'who has'.",
        hint: `Shows ownership of the ${item}.`
      },
      {
        prompt: `___ leading the climb up to the ${place} right now?`,
        opts: ["Who's", 'Whose'],
        ans: "who's",
        rule: "'Who's' is the contraction of 'Who is'.",
        hint: "Try substituting 'Who is'."
      },
      {
        prompt: `___ already checked the knot before crossing the ${place}?`,
        opts: ["Who's", 'Whose'],
        ans: "who's",
        rule: "'Who's' can also contract 'Who has' ('Who has already checked...').",
        hint: "Try substituting 'Who has'."
      }
    ], rng);
    return {
      id: nextId('apo'),
      category: 'apostrophes',
      categoryLabel: CATEGORY_LABELS['apostrophes'],
      difficulty: 'hard',
      prompt: contr.prompt,
      options: shuffle(contr.opts, rng),
      answer: contr.ans,
      acceptedAnswers: [contr.ans],
      ruleExplanation: contr.rule,
      hint: contr.hint
    };
  }

  if (targetDiff === 'medium' || (!targetDiff && rng() < 0.45)) {
    const irreg = pick(IRREG_OWNERS, rng);
    const bad1 = `${irreg.word}s'`;
    const bad2 = `${irreg.word}s`;
    return {
      id: nextId('apo'),
      category: 'apostrophes',
      categoryLabel: CATEGORY_LABELS['apostrophes'],
      difficulty: 'medium',
      prompt: `The ___ ${irreg.item} ${irreg.tail}`,
      options: shuffle([`${irreg.word}'s`, bad1, bad2], rng),
      answer: `${irreg.word}'s`,
      acceptedAnswers: [`${irreg.word}'s`],
      ruleExplanation: `Irregular plurals that do not end in -s ('${irreg.word}') form the possessive by adding 's (${irreg.word}'s).`,
      hint: `Irregular plural possessive adds 's.`
    };
  }

  const reg = pick(PLURAL_OWNERS, rng);
  const count = pick(['two', 'three', 'four', 'five'], rng);
  return {
    id: nextId('apo'),
    category: 'apostrophes',
    categoryLabel: CATEGORY_LABELS['apostrophes'],
    difficulty: 'easy',
    prompt: `All ${count} ___ ${reg.item} ${reg.tail}.`,
    options: shuffle([`${reg.plural}'`, `${reg.sing}'s`, reg.plural], rng),
    answer: `${reg.plural}'`,
    acceptedAnswers: [`${reg.plural}'`],
    ruleExplanation: `Regular plural nouns ending in -s (${reg.plural}) show possession by placing the apostrophe after the s (${reg.plural}').`,
    hint: `More than one ${reg.sing} -> plural possessive.`
  };
}

const ALL_CATEGORIES: GrammarCategory[] = [
  'subject-verb',
  'verb-tenses',
  'homophones',
  'pronouns',
  'comparatives',
  'plurals',
  'prepositions',
  'apostrophes'
];

/**
 * Generates a single procedural grammar question for an optional category and difficulty.
 */
export function generateProceduralQuestion(
  category?: GrammarCategory,
  difficulty?: 'easy' | 'medium' | 'hard',
  rng: () => number = Math.random
): GrammarQuestion {
  const cat = category ?? pick(ALL_CATEGORIES, rng);
  switch (cat) {
    case 'subject-verb':
      return generateSubjectVerb(rng, difficulty);
    case 'verb-tenses':
      return generateVerbTense(rng, difficulty);
    case 'homophones':
      return generateHomophone(rng, difficulty);
    case 'pronouns':
      return generatePronoun(rng, difficulty);
    case 'comparatives':
      return generateComparative(rng, difficulty);
    case 'plurals':
      return generatePlural(rng, difficulty);
    case 'prepositions':
      return generatePreposition(rng, difficulty);
    case 'apostrophes':
      return generateApostrophe(rng, difficulty);
  }
}

const RECENT_PROMPTS_STORAGE_KEY = 'grammar_tower_recent_prompts_v1';
const MAX_PERSISTED_PROMPTS = 300;

function loadRecentPrompts(): string[] {
  try {
    if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
      return [];
    }
    const raw = window.localStorage.getItem(RECENT_PROMPTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function saveRecentPrompts(prompts: Set<string>) {
  try {
    if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
      return;
    }
    const arr = Array.from(prompts);
    const trimmed = arr.length > MAX_PERSISTED_PROMPTS ? arr.slice(arr.length - MAX_PERSISTED_PROMPTS) : arr;
    window.localStorage.setItem(RECENT_PROMPTS_STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota or private mode issues
  }
}

/**
 * Endless Randomized Question Stream:
 * Remembers recently seen prompts across runs in localStorage, shuffles a balanced
 * category bag per cycle, and prioritizes fresh procedural combinations so every
 * playthrough feels unique.
 */
export class UnlimitedQuestionStream {
  private curatedQueue: GrammarQuestion[] = [];
  private categoryBag: GrammarCategory[] = [];
  private recentPrompts: Set<string> = new Set();
  private difficulty: 'all' | 'easy' | 'medium' | 'hard';
  private rng: () => number;
  private lastCategory: GrammarCategory | null = null;
  private persistHistory: boolean;

  constructor(
    difficulty: 'all' | 'easy' | 'medium' | 'hard' = 'all',
    rng: () => number = Math.random,
    persistHistory: boolean = true
  ) {
    this.difficulty = difficulty;
    this.rng = rng;
    this.persistHistory = persistHistory;

    if (persistHistory) {
      for (const p of loadRecentPrompts()) {
        this.recentPrompts.add(p);
      }
    }

    const filtered =
      difficulty === 'all'
        ? GRAMMAR_QUESTIONS
        : GRAMMAR_QUESTIONS.filter((q) => q.difficulty === difficulty);

    // Only keep curated questions the player hasn't seen recently
    const unseenCurated = filtered.filter((q) => !this.recentPrompts.has(q.prompt));
    this.curatedQueue = shuffle(unseenCurated, rng);
    this.categoryBag = shuffle(ALL_CATEGORIES, rng);
  }

  private recordPrompt(prompt: string) {
    this.recentPrompts.add(prompt);
    if (this.recentPrompts.size > MAX_PERSISTED_PROMPTS) {
      const first = this.recentPrompts.values().next().value;
      if (first) this.recentPrompts.delete(first);
    }
    if (this.persistHistory) {
      saveRecentPrompts(this.recentPrompts);
    }
  }

  private drawNextCategory(): GrammarCategory {
    if (this.categoryBag.length === 0) {
      this.categoryBag = shuffle(ALL_CATEGORIES, this.rng);
      // Avoid immediate repeat across bag boundary
      if (this.categoryBag[this.categoryBag.length - 1] === this.lastCategory && this.categoryBag.length > 1) {
        const swapIdx = 0;
        const lastIdx = this.categoryBag.length - 1;
        [this.categoryBag[swapIdx], this.categoryBag[lastIdx]] = [
          this.categoryBag[lastIdx],
          this.categoryBag[swapIdx]
        ];
      }
    }
    return this.categoryBag.pop()!;
  }

  public next(): GrammarQuestion {
    // Serve freshly generated questions most of the time (~80%) and sprinkle in
    // unseen curated questions (~20%) so every run starts differently.
    if (this.curatedQueue.length > 0 && this.rng() < 0.2) {
      const candidate = this.curatedQueue.pop()!;
      this.recordPrompt(candidate.prompt);
      this.lastCategory = candidate.category;
      return candidate;
    }

    const diffFilter = this.difficulty === 'all' ? undefined : this.difficulty;
    const chosenCategory = this.drawNextCategory();

    for (let attempt = 0; attempt < 20; attempt++) {
      const cat = attempt < 12 ? chosenCategory : pick(ALL_CATEGORIES, this.rng);
      const q = generateProceduralQuestion(cat, diffFilter, this.rng);
      if (!this.recentPrompts.has(q.prompt)) {
        this.recordPrompt(q.prompt);
        this.lastCategory = q.category;
        return q;
      }
    }

    // Fallback even if prompt pool saturated for a narrow filter
    const fallback = generateProceduralQuestion(chosenCategory, diffFilter, this.rng);
    this.recordPrompt(fallback.prompt);
    this.lastCategory = fallback.category;
    return fallback;
  }
}
