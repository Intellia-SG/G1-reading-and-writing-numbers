import { numberToWord } from './numberWords.js';

// High-quality illustrated item sprites (matching the storybook style)
export const ITEM_IMAGES = {
  apples: '/images/items/apple.jpg',
  stars: '/images/items/star.jpg',
  marbles: '/images/items/marble.jpg',
  crayons: '/images/items/crayon.jpg',
  books: '/images/items/book.jpg',
  flowers: '/images/items/flower.svg',
  shells: '/images/items/shell.svg',
  coins: '/images/items/coin.svg',
  toys: '/images/items/toy.svg',
  stickers: '/images/items/sticker.svg',
};

export const ITEM_FALLBACK_EMOJIS = {
  apples: '🍎',
  stars: '⭐',
  marbles: '🔵',
  crayons: '🖍️',
  books: '📚',
  flowers: '🌸',
  shells: '🐚',
  coins: '🪙',
  toys: '🧸',
  stickers: '💖',
};

export const SINGULAR_ITEM = {
  apples: 'apple',
  stars: 'star',
  marbles: 'marble',
  crayons: 'crayon',
  books: 'book',
  flowers: 'flower',
  shells: 'shell',
  coins: 'coin',
  toys: 'toy',
  stickers: 'sticker',
};

// 10 Singapore MOE Grade 1 Worlds — 10 unique questions each (100 total)
export const WORLDS = [
  { id: 0, name: 'Number Village', icon: '🏡', color: '#4caf50', desc: 'Count items 1–10', type: 'count_choose_numeral', count: 10 },
  { id: 1, name: 'Ten-Frame Meadow', icon: '🔟', color: '#00bcd4', desc: 'Ten-frames 1–10', type: 'tenframe_read', count: 10 },
  { id: 2, name: 'Word Woods', icon: '📖', color: '#8bc34a', desc: 'Numeral to word (0–20)', type: 'numeral_to_word', count: 10 },
  { id: 3, name: 'Spelling Springs', icon: '✍️', color: '#2196f3', desc: 'Word to numeral (0–20)', type: 'word_to_numeral', count: 10 },
  { id: 4, name: 'Sequence Station', icon: '🚂', color: '#ff9800', desc: 'Before & after (0–40)', type: 'before_after', count: 10 },
  { id: 5, name: 'Match Market', icon: '🧩', color: '#9c27b0', desc: 'Match numerals & words', type: 'match_numeral_word', count: 10 },
  { id: 6, name: 'Block Harbor', icon: '🧱', color: '#ff7043', desc: 'Base-10 blocks (10–60)', type: 'base10_read', count: 10 },
  { id: 7, name: 'Place Value Peak', icon: '🏔️', color: '#7c4dff', desc: 'Tens & ones (10–100)', type: 'tens_ones_fill', count: 10 },
  { id: 8, name: 'Order Oasis', icon: '🎢', color: '#009688', desc: 'Order numbers (0–100)', type: 'ordering', count: 10 },
  { id: 9, name: 'Century City', icon: '🚀', color: '#e91e63', desc: 'Word problems (0–100)', type: 'word_problem', count: 10 },
];

// Deterministic distractor generator so every question always has 4 unique valid choices
function makeNumericOptions(correct, distractors) {
  const unique = [correct, ...distractors.filter(d => d !== correct)];
  return unique.slice(0, 4).map(String);
}

// ─── World 0: Number Village (Counting Items 1–10) ─────────────────────────
const w0Specs = [
  { obj: 'apples', count: 3, dist: [2, 4, 5] },
  { obj: 'stars', count: 7, dist: [5, 6, 8] },
  { obj: 'marbles', count: 5, dist: [4, 6, 7] },
  { obj: 'crayons', count: 9, dist: [7, 8, 10] },
  { obj: 'books', count: 4, dist: [2, 3, 6] },
  { obj: 'flowers', count: 6, dist: [4, 5, 8] },
  { obj: 'shells', count: 8, dist: [6, 7, 9] },
  { obj: 'coins', count: 10, dist: [7, 8, 9] },
  { obj: 'toys', count: 2, dist: [1, 3, 4] },
  { obj: 'stickers', count: 1, dist: [0, 2, 3] },
];

const world0Questions = w0Specs.map((s, i) => {
  const sing = SINGULAR_ITEM[s.obj];
  return {
    id: `W01_Q${String(i + 1).padStart(2, '0')}`,
    worldId: 0,
    type: 'count_choose_numeral',
    difficulty: 1,
    questionText: `Count the ${s.obj} carefully. How many ${s.obj} are there?`,
    visual: 'objects',
    visualCount: s.count,
    visualObject: s.obj,
    options: makeNumericOptions(s.count, s.dist),
    correctAnswer: String(s.count),
    hint1: `Tap each ${sing} one by one to count them.`,
    hint2: s.count === 1
      ? `There is just 1 single ${sing} on the screen.`
      : `Start at 1 and keep counting until the very last ${sing}.`,
    explanation: `There ${s.count === 1 ? 'is' : 'are'} ${s.count} ${s.count === 1 ? sing : s.obj} (${numberToWord(s.count)}).`,
  };
});

// ─── World 1: Ten-Frame Meadow (Ten-Frame Reading 1–10) ──────────────────
const w1Specs = [
  { obj: 'apples', count: 4, dist: [3, 5, 6] },
  { obj: 'stars', count: 7, dist: [6, 8, 9] },
  { obj: 'marbles', count: 2, dist: [1, 3, 4] },
  { obj: 'crayons', count: 9, dist: [7, 8, 10] },
  { obj: 'books', count: 5, dist: [4, 6, 7] },
  { obj: 'flowers', count: 1, dist: [0, 2, 3] },
  { obj: 'shells', count: 8, dist: [6, 7, 9] },
  { obj: 'coins', count: 3, dist: [2, 4, 5] },
  { obj: 'toys', count: 6, dist: [5, 7, 8] },
  { obj: 'stickers', count: 10, dist: [8, 9, 7] },
];

const world1Questions = w1Specs.map((s, i) => {
  const sing = SINGULAR_ITEM[s.obj];
  const empty = 10 - s.count;
  return {
    id: `W02_Q${String(i + 1).padStart(2, '0')}`,
    worldId: 1,
    type: 'tenframe_read',
    difficulty: 1,
    questionText: `Look at the ten-frame. How many ${s.obj} fill the boxes?`,
    visual: 'tenframe',
    visualCount: s.count,
    visualObject: s.obj,
    options: makeNumericOptions(s.count, s.dist),
    correctAnswer: String(s.count),
    hint1: `The top row has 5 boxes and the bottom row has 5 boxes for the ${s.obj}.`,
    hint2: s.count <= 5
      ? `Count only the ${s.obj} in the top row — there are ${empty} empty boxes in total.`
      : `The top row is full with 5 ${s.obj}, then count ${s.count - 5} more in the bottom row.`,
    explanation: `The ten-frame shows ${s.count} ${s.count === 1 ? sing : s.obj} (${numberToWord(s.count)}).`,
  };
});

// ─── World 2: Word Woods (Numeral → Word, 0–20) ──────────────────────────
const w2Specs = [
  { num: 0, dist: [1, 2, 10] },
  { num: 3, dist: [2, 4, 13] },
  { num: 7, dist: [6, 8, 17] },
  { num: 10, dist: [9, 11, 20] },
  { num: 11, dist: [10, 12, 1] },
  { num: 12, dist: [11, 13, 20] },
  { num: 13, dist: [12, 14, 15] },
  { num: 15, dist: [14, 16, 5] },
  { num: 18, dist: [17, 19, 8] },
  { num: 20, dist: [12, 18, 19] },
];

const world2Questions = w2Specs.map((s, i) => {
  const word = numberToWord(s.num);
  return {
    id: `W03_Q${String(i + 1).padStart(2, '0')}`,
    worldId: 2,
    type: 'numeral_to_word',
    difficulty: 1,
    questionText: `Which number word matches the numeral ${s.num}?`,
    options: [word, ...s.dist.map(n => numberToWord(n))],
    correctAnswer: word,
    hint1: `Say the number ${s.num} out loud and listen to how it starts.`,
    hint2: s.num < 10
      ? `${s.num} is a single-digit number word — it starts with the letter ${word[0].toUpperCase()}.`
      : `${s.num} has ${Math.floor(s.num / 10)} ten and ${s.num % 10} ones, starting with "${word.slice(0, 3)}".`,
    explanation: `${s.num} is spelled "${word}".`,
  };
});

// ─── World 3: Spelling Springs (Word → Numeral, 0–20) ────────────────────
const w3Specs = [
  { num: 2, dist: [1, 3, 12] },
  { num: 4, dist: [3, 5, 14] },
  { num: 5, dist: [4, 6, 15] },
  { num: 6, dist: [5, 7, 16] },
  { num: 8, dist: [7, 9, 18] },
  { num: 9, dist: [6, 8, 19] },
  { num: 14, dist: [4, 13, 16] },
  { num: 16, dist: [6, 14, 17] },
  { num: 17, dist: [7, 16, 18] },
  { num: 19, dist: [9, 17, 18] },
];

const world3Questions = w3Specs.map((s, i) => {
  const word = numberToWord(s.num);
  return {
    id: `W04_Q${String(i + 1).padStart(2, '0')}`,
    worldId: 3,
    type: 'word_to_numeral',
    difficulty: 2,
    questionText: `Find the numeral for the number word "${word}".`,
    options: makeNumericOptions(s.num, s.dist),
    correctAnswer: String(s.num),
    hint1: `Read "${word}" slowly — is it smaller than ten or a teen number?`,
    hint2: s.num >= 11
      ? `Numbers ending in "-teen" always have a 1 in the tens place, so "${word}" starts with 1.`
      : `"${word}" is a one-digit number smaller than 10.`,
    explanation: `"${word}" is written as the numeral ${s.num}.`,
  };
});

// ─── World 4: Sequence Station (Before & After, 0–40) ────────────────────
const w4Specs = [
  { num: 9, dir: 'after', dist: [8, 11, 12] },
  { num: 10, dir: 'before', dist: [8, 11, 7] },
  { num: 15, dir: 'before', dist: [13, 16, 12] },
  { num: 19, dir: 'after', dist: [18, 21, 22] },
  { num: 20, dir: 'before', dist: [18, 21, 17] },
  { num: 24, dir: 'after', dist: [23, 26, 27] },
  { num: 29, dir: 'after', dist: [28, 31, 27] },
  { num: 30, dir: 'before', dist: [28, 31, 27] },
  { num: 36, dir: 'before', dist: [34, 37, 33] },
  { num: 39, dir: 'after', dist: [38, 41, 37] },
];

const world4Questions = w4Specs.map((s, i) => {
  const isBefore = s.dir === 'before';
  const correct = isBefore ? s.num - 1 : s.num + 1;
  return {
    id: `W05_Q${String(i + 1).padStart(2, '0')}`,
    worldId: 4,
    type: 'before_after',
    difficulty: 2,
    questionText: `What number comes ${s.dir} ${s.num}?`,
    options: makeNumericOptions(correct, s.dist),
    correctAnswer: String(correct),
    hint1: isBefore
      ? `Count backward by 1 from ${s.num}.`
      : `Count forward by 1 from ${s.num}.`,
    hint2: isBefore
      ? `Think about ${s.num} minus 1: what number sits right before ${s.num}?`
      : `Think about ${s.num} plus 1: what number sits right after ${s.num}?`,
    explanation: `The number ${s.dir} ${s.num} is ${correct} (${numberToWord(correct)}).`,
  };
});

// ─── World 5: Match Market (Match Numerals & Words, 0–40) ────────────────
const w5Specs = [
  { stall: 'Fruit Stall', nums: [1, 4, 7, 10] },
  { stall: 'Bakery Stall', nums: [2, 5, 8, 11] },
  { stall: 'Toy Stall', nums: [3, 6, 9, 12] },
  { stall: 'Book Stall', nums: [13, 15, 17, 19] },
  { stall: 'Flower Stall', nums: [14, 16, 18, 20] },
  { stall: 'Juice Stall', nums: [21, 23, 25, 27] },
  { stall: 'Candy Stall', nums: [22, 24, 26, 28] },
  { stall: 'Sticker Stall', nums: [29, 30, 32, 34] },
  { stall: 'Crayon Stall', nums: [31, 33, 35, 37] },
  { stall: 'Shell Stall', nums: [36, 38, 39, 40] },
];

const world5Questions = w5Specs.map((s, i) => {
  const pairs = s.nums.map(n => ({ numeral: String(n), word: numberToWord(n) }));
  return {
    id: `W06_Q${String(i + 1).padStart(2, '0')}`,
    worldId: 5,
    type: 'match_numeral_word',
    difficulty: 2,
    questionText: `${s.stall}: Match each numeral to its number word!`,
    matchPairs: pairs,
    correctAnswer: pairs,
    hint1: `For the ${s.stall}, read a numeral out loud and look for its matching word.`,
    hint2: `Start by matching ${s.nums[0]} with "${numberToWord(s.nums[0])}", then do the rest!`,
    explanation: pairs.map(p => `${p.numeral} = ${p.word}`).join(', '),
  };
});

// ─── World 6: Block Harbor (Base-10 Blocks, 10–60) ───────────────────────
const w6Specs = [
  { num: 14, label: 'Dock One', dist: [13, 15, 41] },
  { num: 20, label: 'Dock Two', dist: [12, 21, 30] },
  { num: 23, label: 'Dock Three', dist: [22, 24, 32] },
  { num: 31, label: 'Dock Four', dist: [13, 30, 32] },
  { num: 35, label: 'Dock Five', dist: [34, 36, 53] },
  { num: 42, label: 'Dock Six', dist: [24, 41, 43] },
  { num: 47, label: 'Dock Seven', dist: [46, 48, 74] },
  { num: 50, label: 'Dock Eight', dist: [15, 40, 51] },
  { num: 56, label: 'Dock Nine', dist: [55, 57, 65] },
  { num: 60, label: 'Dock Ten', dist: [16, 50, 61] },
];

const world6Questions = w6Specs.map((s, i) => {
  const t = Math.floor(s.num / 10);
  const o = s.num % 10;
  return {
    id: `W07_Q${String(i + 1).padStart(2, '0')}`,
    worldId: 6,
    type: 'base10_read',
    difficulty: 2,
    questionText: `${s.label}: What number do these base-10 blocks show?`,
    visual: 'blocks',
    visualTens: t,
    visualOnes: o,
    options: makeNumericOptions(s.num, s.dist),
    correctAnswer: String(s.num),
    hint1: `On ${s.label}, each orange stick equals 10 and each blue cube equals 1.`,
    hint2: `Count ${t} orange tens sticks (${t * 10}) and ${o} blue unit ${o === 1 ? 'cube' : 'cubes'}.`,
    explanation: `${t} tens (${t * 10}) + ${o} ones (${o}) = ${s.num} (${numberToWord(s.num)}).`,
  };
});

// ─── World 7: Place Value Peak (Tens & Ones, 10–100) ─────────────────────
const w7Specs = [
  { num: 12, dist: [21, 11, 13] },
  { num: 27, dist: [72, 26, 28] },
  { num: 38, dist: [83, 37, 39] },
  { num: 45, dist: [54, 44, 46] },
  { num: 59, dist: [95, 58, 60] },
  { num: 63, dist: [36, 62, 64] },
  { num: 74, dist: [47, 73, 75] },
  { num: 81, dist: [18, 80, 82] },
  { num: 96, dist: [69, 95, 97] },
  { num: 100, dist: [10, 90, 99] },
];

const world7Questions = w7Specs.map((s, i) => {
  const t = Math.floor(s.num / 10);
  const o = s.num % 10;
  return {
    id: `W08_Q${String(i + 1).padStart(2, '0')}`,
    worldId: 7,
    type: 'tens_ones_fill',
    difficulty: 3,
    questionText: `${t} ${t === 1 ? 'ten' : 'tens'} and ${o} ${o === 1 ? 'one' : 'ones'} make which number?`,
    visual: 'blocks',
    visualTens: t,
    visualOnes: o,
    options: makeNumericOptions(s.num, s.dist),
    correctAnswer: String(s.num),
    hint1: `Skip-count by tens for ${t} ${t === 1 ? 'ten' : 'tens'}.`,
    hint2: s.num === 100
      ? `10 tens equals one full hundred — that is a 1 followed by two zeros!`
      : `${t} tens equals ${t * 10}. Now add ${o} ${o === 1 ? 'one' : 'ones'}.`,
    explanation: `${t} tens + ${o} ones = ${t * 10} + ${o} = ${s.num} (${numberToWord(s.num)}).`,
  };
});

// ─── World 8: Order Oasis (Smallest → Largest, 0–100) ───────────────────
const w8Specs = [
  { nums: [7, 2, 9, 4], theme: 'Palm Pool' },
  { nums: [15, 8, 12, 5], theme: 'Cactus Path' },
  { nums: [21, 12, 34, 43], theme: 'Dune Trail' },
  { nums: [18, 25, 11, 30], theme: 'Camel Camp' },
  { nums: [40, 29, 35, 19], theme: 'Sunset Ridge' },
  { nums: [56, 65, 48, 84], theme: 'Mirror Lake' },
  { nums: [72, 27, 50, 39], theme: 'Starlight Well' },
  { nums: [63, 44, 78, 52], theme: 'Golden Gate' },
  { nums: [91, 88, 76, 99], theme: 'Windy Arch' },
  { nums: [100, 45, 67, 89], theme: 'Oasis Crown' },
];

const world8Questions = w8Specs.map((s, i) => {
  const sorted = [...s.nums].sort((a, b) => a - b);
  return {
    id: `W09_Q${String(i + 1).padStart(2, '0')}`,
    worldId: 8,
    type: 'ordering',
    difficulty: 3,
    questionText: `${s.theme}: Arrange from smallest to largest: ${s.nums.join(', ')}.`,
    orderNumbers: s.nums,
    correctAnswer: sorted.join(','),
    hint1: `Look at the tens digit first to spot the smallest number.`,
    hint2: `The smallest number in this group is ${sorted[0]}, and the largest is ${sorted[3]}.`,
    explanation: `From smallest to largest: ${sorted.join(', ')}.`,
  };
});

// ─── World 9: Century City (Singapore Word Problems, 0–100) ─────────────
const w9Specs = [
  {
    name: 'Megan', obj: 'apples', num: 12, toWord: false,
    text: 'Megan has twelve apples in her picnic basket. Write this as a numeral.',
    dist: [2, 11, 20],
  },
  {
    name: 'Wei Ming', obj: 'books', num: 24, toWord: true,
    text: 'Wei Ming counts 24 books on the shelf. Write this number in words.',
    dist: [42, 23, 25],
  },
  {
    name: 'Priya', obj: 'stickers', num: 35, toWord: false,
    text: 'Priya collects thirty-five shiny stickers. Write this as a numeral.',
    dist: [53, 34, 36],
  },
  {
    name: 'Raju', obj: 'marbles', num: 46, toWord: true,
    text: 'Raju holds 46 blue marbles in a jar. Write this number in words.',
    dist: [64, 45, 47],
  },
  {
    name: 'Ahmad', obj: 'crayons', num: 58, toWord: false,
    text: 'Ahmad brings fifty-eight crayons to art class. Write this as a numeral.',
    dist: [85, 57, 59],
  },
  {
    name: 'Siti', obj: 'flowers', num: 61, toWord: true,
    text: 'Siti plants 61 flowers in the school garden. Write this number in words.',
    dist: [16, 60, 62],
  },
  {
    name: 'Li Hua', obj: 'shells', num: 73, toWord: false,
    text: 'Li Hua finds seventy-three shells at East Coast Park. Write this as a numeral.',
    dist: [37, 72, 74],
  },
  {
    name: 'Arjun', obj: 'coins', num: 82, toWord: true,
    text: 'Arjun saves 82 coins in his piggy bank. Write this number in words.',
    dist: [28, 81, 83],
  },
  {
    name: 'Kavitha', obj: 'stars', num: 94, toWord: false,
    text: 'Kavitha folds ninety-four paper stars for her class. Write this as a numeral.',
    dist: [49, 93, 95],
  },
  {
    name: 'Zhi Hao', obj: 'toys', num: 100, toWord: true,
    text: 'Zhi Hao counts 100 toy blocks on the mat. Write this number in words.',
    dist: [10, 90, 99],
  },
];

const world9Questions = w9Specs.map((s, i) => {
  const word = numberToWord(s.num);
  const correct = s.toWord ? word : String(s.num);
  const options = s.toWord
    ? [word, ...s.dist.map(n => numberToWord(n))]
    : makeNumericOptions(s.num, s.dist);
  return {
    id: `W10_Q${String(i + 1).padStart(2, '0')}`,
    worldId: 9,
    type: 'word_problem',
    difficulty: 3,
    questionText: s.text,
    visual: 'objectBadge',
    visualObject: s.obj,
    visualCount: 1,
    options,
    correctAnswer: correct,
    hint1: s.toWord
      ? `Find the numeral ${s.num} in ${s.name}'s story and say it out loud.`
      : `Find the number word "${word}" in ${s.name}'s story.`,
    hint2: s.num === 100
      ? `100 is a very special three-digit number spelled "one hundred".`
      : `Break it into ${Math.floor(s.num / 10)} tens and ${s.num % 10} ones.`,
    explanation: `${s.name} has ${s.num} (${word}) ${s.obj}.`,
  };
});

// Master list of all 100 unique questions
export const ALL_100_QUESTIONS = [
  ...world0Questions,
  ...world1Questions,
  ...world2Questions,
  ...world3Questions,
  ...world4Questions,
  ...world5Questions,
  ...world6Questions,
  ...world7Questions,
  ...world8Questions,
  ...world9Questions,
];

export function getWorldQuestions(worldId) {
  return ALL_100_QUESTIONS.filter(q => q.worldId === worldId);
}

// Backward-compatible exports
export function generateQuestionBank() {
  return [...ALL_100_QUESTIONS];
}

export function generatePracticeSet() {
  return WORLDS.map(w => getWorldQuestions(w.id)[0]);
}
