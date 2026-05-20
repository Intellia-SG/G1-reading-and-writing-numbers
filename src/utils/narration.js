// ──────────────────────────────────────────────────
// Narration Scripts — Exact Screen Text Match
// ──────────────────────────────────────────────────

import { say, ask, cheer, emphasize, think, celebrate, instruct, pauseAudio } from './audio';

// ─── INTRO SCREEN ────────────────────────────────
export function introNarration() {
  return [
    cheer("Ready for a number adventure?"),
    say("Join Wei Ming on a journey to read, write, and spell numbers 0 to 100 through stories, simulations, and fun games!"),
  ];
}

// ─── WONDER PHASE ────────────────────────────────
export function wonderNarration(questionText, subtext) {
  // Since we have multiple randomized questions, we map the exact text.
  // The strings passed here must perfectly match the ones generated in `generate_audio.js`.
  return [
    ask(questionText),
    say(subtext),
  ];
}

export function wonderDiscoverNarration() {
  return [
    cheer("Let's find out together!")
  ];
}

// ─── STORY PHASE ─────────────────────────────────
export function getStoryNarration(slideIndex) {
  switch (slideIndex) {
    case 0:
      return [
        say("One sunny morning, Wei Ming walked into the school library. He loved books, especially about dinosaurs! He looked around at the tall shelves full of colorful books and wondered..."),
        ask("How many books are here?"),
      ];
    case 1:
      return [
        say("The librarian smiled and said, \"We have forty-two books about dinosaurs!\" Wei Ming was confused. Forty-two? That sounds like a lot! But what does forty-two really mean?"),
        emphasize("42 is forty-two"),
      ];
    case 2:
      return [
        say("Then his friend Priya showed him a trick! She grabbed 4 bundles of ten crayons and 2 single crayons. \"Look! 4 tens and 2 ones make 42!\" Suddenly, the number made sense!"),
        emphasize("4 tens plus 2 ones equals 42!"),
      ];
    case 3:
      return [
        say("Wei Ming was so excited! Now he could read any number from zero all the way to one hundred! \"Can we practice more?\" he asked. And so, the number adventure began..."),
        cheer("Numbers 0 to 100 — here we come!"),
      ];
    default:
      return [];
  }
}

// ─── PLAY PHASE ──────────────────────────────────
export function playWorldIntro(worldName) {
  return [
    celebrate(`Welcome to ${worldName}!`),
  ];
}

// ─── REFLECT/PRACTICE PHASES ─────────────────────
export function practiceCorrectNarration() {
  return [
    cheer("Correct! Well done!"),
  ];
}

export function reflectCorrectNarration() {
  return [
    cheer("Great explanation!"),
  ];
}
