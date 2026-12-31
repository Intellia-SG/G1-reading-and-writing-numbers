// ──────────────────────────────────────────────────
// Narration Scripts — Exact 1:1 Screen Text Match
// ──────────────────────────────────────────────────

import { say, ask, cheer, emphasize, celebrate, instruct, pauseAudio } from './audio.js';

// ─── INTRO SCREEN ────────────────────────────────
export function introNarration() {
  return [
    cheer("Ready for a number adventure?"),
    say("Join Wei Ming on a journey to read, write, and spell numbers 0 to 100 through stories, simulations, and fun games!"),
  ];
}

// ─── WONDER PHASE ────────────────────────────────
export const WONDER_QUESTIONS = [
  {
    question: "If you had 47 stars, could you write that number in words?",
    subtext: "What if there's a secret code to turn numbers into words?",
    emoji: "⭐",
    bgEmojis: ["⭐", "✨", "🌟", "💫"],
  },
  {
    question: "What if numbers could talk? What would 'sixty-seven' look like?",
    subtext: "Every number has a name — and a hidden shape made of tens and ones!",
    emoji: "🗣️",
    bgEmojis: ["🔢", "🗣️", "💬", "🧩"],
  },
  {
    question: "Can you guess how many blocks are hiding inside the number 83?",
    subtext: "Numbers are like treasure chests — let's open them and see what's inside!",
    emoji: "🧱",
    bgEmojis: ["🧱", "🔍", "💎", "🎁"],
  },
  {
    question: "If someone gave you twenty-five candies, how would you count them super fast?",
    subtext: "There's a magical trick using groups of ten!",
    emoji: "🍬",
    bgEmojis: ["🍬", "🍭", "🎯", "🚀"],
  },
  {
    question: "What comes after ninety-nine? And how do you write it?",
    subtext: "The biggest number we'll explore today has a very special name!",
    emoji: "💯",
    bgEmojis: ["💯", "🏆", "🎉", "🌈"],
  },
];

export function wonderNarration(questionText, subtext) {
  return [ask(questionText, 300), say(subtext)];
}

export function wonderDiscoverNarration() {
  return [cheer("Let's find out together!")];
}

// ─── STORY PHASE ─────────────────────────────────
export const STORY_NARRATION_TEXTS = [
  [
    { text: "One sunny morning, Wei Ming walked into the school library. He loved books, especially about dinosaurs! He looked around at the tall shelves full of colorful books and wondered...", style: 'statement', pause: 300 },
    { text: "How many books are here?", style: 'question', pause: 0 },
  ],
  [
    { text: "The librarian smiled and said, \"We have forty-two books about dinosaurs!\" Wei Ming was confused. Forty-two? That sounds like a lot! But what does forty-two really mean?", style: 'statement', pause: 300 },
    { text: "42 is forty-two", style: 'emphasis', pause: 0 },
  ],
  [
    { text: "Then his friend Priya showed him a trick! She grabbed 4 bundles of ten crayons and 2 single crayons. \"Look! 4 tens and 2 ones make 42!\" Suddenly, the number made sense!", style: 'statement', pause: 300 },
    { text: "4 tens plus 2 ones equals 42!", style: 'emphasis', pause: 0 },
  ],
  [
    { text: "Wei Ming was so excited! Now he could read any number from zero all the way to one hundred! \"Can we practice more?\" he asked. And so, the number adventure began...", style: 'statement', pause: 300 },
    { text: "Numbers 0 to 100 — here we come!", style: 'encouragement', pause: 0 },
  ],
];

export function getStoryNarration(slideIndex) {
  const slide = STORY_NARRATION_TEXTS[slideIndex];
  if (!slide) return [];
  return slide.map(s => ({ text: s.text, style: s.style, pause: s.pause }));
}

// ─── SIMULATE PHASE GUIDANCE ─────────────────────
export const SIMULATION_GUIDANCE = [
  "Station 1: Tap the squares in the ten-frame to count from zero to ten. Watch the number and word change together!",
  "Station 2: Use the minus and plus buttons to explore teen numbers from eleven to twenty. Watch ten ones regroup into a new ten!",
  "Station 3: Build any number from zero to one hundred using orange tens sticks and blue unit cubes. Notice how ten tens make one hundred!",
  "Station 4: Tap a numeral, then tap its matching number word. Listen carefully as each pair matches!",
];

export function getStationGuidance(stationIndex) {
  const line = SIMULATION_GUIDANCE[stationIndex];
  return line ? [instruct(line)] : [];
}

// ─── PLAY / PRACTICE PHASE ───────────────────────
export function playWorldIntro(worldName) {
  return [celebrate(`Welcome to ${worldName}!`)];
}

export function playWorldAndQuestionNarration(worldName, questionText) {
  return [
    celebrate(`Welcome to ${worldName}!`, 350),
    pauseAudio(150),
    ask(questionText),
  ];
}

export function practiceQuestionNarration(questionText) {
  return [ask(questionText)];
}

export function practiceHintNarration(hintText) {
  return [instruct(hintText)];
}

export function practiceCorrectNarration() {
  return [cheer("Correct! Well done!")];
}

export function practiceWrongNarration() {
  return [say("Good try! Check the answer and keep going.")];
}

// ─── REFLECT PHASE ───────────────────────────────
export const REFLECT_PROMPTS = {
  teachIntro: "Teach the mascot what you learned! Pick the best answer for each question.",
  favorite: "Pick your favorite number to see its word and tens and ones blocks!",
  confidence: "How do you feel about reading and writing numbers? Every answer is great!",
  certificate: "Journey Complete! Amazing job finishing all five phases!",
  correct: "Great explanation!",
};

export function reflectCorrectNarration() {
  return [cheer(REFLECT_PROMPTS.correct)];
}

export function getReflectStepNarration(step, questionText) {
  if (step === 0 && questionText) {
    return [instruct(REFLECT_PROMPTS.teachIntro, 250), ask(questionText)];
  }
  if (step === 1) return [instruct(REFLECT_PROMPTS.favorite)];
  if (step === 2) return [ask(REFLECT_PROMPTS.confidence)];
  if (step === 3) return [celebrate(REFLECT_PROMPTS.certificate)];
  return [];
}
