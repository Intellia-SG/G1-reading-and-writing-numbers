import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

import { ALL_NUMBER_WORDS } from '../src/utils/numberWords.js';
import { WORLDS, ALL_100_QUESTIONS } from '../src/utils/questionBank.js';
import {
  WONDER_QUESTIONS,
  STORY_NARRATION_TEXTS,
  SIMULATION_GUIDANCE,
  REFLECT_PROMPTS,
} from '../src/utils/narration.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.join(__dirname, '..');
const audioDir = path.join(rootDir, 'public/assets/audio');
const mapFile = path.join(rootDir, 'src/utils/audioMap.js');

// Load .env.local (or fallback .env) — NEVER use a VITE_ prefix for secret API keys!
dotenv.config({ path: path.join(rootDir, '.env.local') });
dotenv.config({ path: path.join(rootDir, '.env') });

const apiKey = process.env.ELEVENLABS_API_KEY;
const voiceId = process.env.ELEVENLABS_VOICE_ID || 'Xb7hH8MSUJpSbSDYk0k2'; // Alice
const isDryRun = process.argv.includes('--dry-run');

if (!fs.existsSync(audioDir)) {
  fs.mkdirSync(audioDir, { recursive: true });
}

// Map pedagogical styles to ElevenLabs voice settings
function getElevenLabsSettings(style) {
  switch (style) {
    case 'celebration':
      return { stability: 0.22, similarity_boost: 0.55, style: 0.7, use_speaker_boost: true };
    case 'encouragement':
      return { stability: 0.26, similarity_boost: 0.6, style: 0.6, use_speaker_boost: true };
    case 'question':
      return { stability: 0.30, similarity_boost: 0.62, style: 0.5, use_speaker_boost: true };
    case 'emphasis':
      return { stability: 0.28, similarity_boost: 0.6, style: 0.55, use_speaker_boost: true };
    case 'thinking':
      return { stability: 0.32, similarity_boost: 0.65, style: 0.35, use_speaker_boost: true };
    case 'instruction':
      return { stability: 0.32, similarity_boost: 0.65, style: 0.45, use_speaker_boost: true };
    default:
      return { stability: 0.30, similarity_boost: 0.62, style: 0.45, use_speaker_boost: true };
  }
}

// Load any existing audioMap so existing .mp3 files are preserved without regenerating
function loadExistingAudioMap() {
  if (!fs.existsSync(mapFile)) return {};
  try {
    const content = fs.readFileSync(mapFile, 'utf8');
    const match = content.match(/export const audioMap = (\{[\s\S]*\});/);
    if (match && match[1]) {
      return JSON.parse(match[1]);
    }
  } catch (err) {
    console.warn('Warning: could not parse existing audioMap.js:', err.message);
  }
  return {};
}

// Build complete deduplicated list of all narration lines
function collectPhrases() {
  const seen = new Map();
  const add = (text, style = 'statement', category = 'general') => {
    const clean = String(text || '').trim();
    if (!clean || seen.has(clean)) return;
    seen.set(clean, { text: clean, style, category });
  };

  // 1. Intro
  add('Ready for a number adventure?', 'encouragement', 'intro');
  add('Join Wei Ming on a journey to read, write, and spell numbers 0 to 100 through stories, simulations, and fun games!', 'statement', 'intro');

  // 2. Wonder phase
  for (const w of WONDER_QUESTIONS) {
    add(w.question, 'question', 'wonder');
    add(w.subtext, 'statement', 'wonder');
  }
  add("Let's find out together!", 'encouragement', 'wonder');

  // 3. Story phase (all 4 slides)
  for (const slide of STORY_NARRATION_TEXTS) {
    for (const seg of slide) {
      add(seg.text, seg.style, 'story');
    }
  }

  // 4. Simulation guidance (all 4 stations)
  for (const line of SIMULATION_GUIDANCE) {
    add(line, 'instruction', 'simulate');
  }

  // 5. All 10 World Intros
  for (const w of WORLDS) {
    add(`Welcome to ${w.name}!`, 'celebration', 'world_intro');
  }

  // 6. All 100 unique Practice questions + both hints (200 hints)
  for (const q of ALL_100_QUESTIONS) {
    add(q.questionText, 'question', 'question');
    add(q.hint1, 'instruction', 'hint');
    add(q.hint2, 'instruction', 'hint');
  }

  // 7. Practice & Reflect feedback / prompts
  add('Correct! Well done!', 'encouragement', 'feedback');
  add('Good try! Check the answer and keep going.', 'statement', 'feedback');
  add(REFLECT_PROMPTS.teachIntro, 'instruction', 'reflect');
  add('What does the number 35 mean?', 'question', 'reflect');
  add("How do you write 'seventy-eight' as a numeral?", 'question', 'reflect');
  add('Which is bigger: 49 or 94?', 'question', 'reflect');
  add(REFLECT_PROMPTS.favorite, 'instruction', 'reflect');
  add(REFLECT_PROMPTS.confidence, 'question', 'reflect');
  add(REFLECT_PROMPTS.certificate, 'celebration', 'reflect');
  add(REFLECT_PROMPTS.correct, 'encouragement', 'reflect');

  // 8. Number words 0–100 (for simulations, tap-to-count, favorite number)
  for (const word of ALL_NUMBER_WORDS) {
    add(word, 'emphasis', 'number_word');
  }

  return [...seen.values()];
}

function makeFilename(text) {
  const slug = text.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').substring(0, 42);
  const hash = crypto.createHash('sha1').update(text).digest('hex').slice(0, 8);
  return `audio_${slug}_${hash}.mp3`;
}

async function fetchTTS(text, style, retries = 2) {
  const settings = getElevenLabsSettings(style);
  for (let attempt = 0; attempt <= retries; attempt++) {
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'xi-api-key': apiKey,
      },
      body: JSON.stringify({
        text,
        model_id: 'eleven_multilingual_v2',
        voice_settings: settings,
      }),
    });

    if (res.ok) {
      return Buffer.from(await res.arrayBuffer());
    }

    const errText = await res.text();
    if (res.status === 429 && attempt < retries) {
      console.warn(`Rate limited on "${text.slice(0, 40)}...", waiting 3s before retry...`);
      await new Promise(r => setTimeout(r, 3000));
      continue;
    }
    throw new Error(`${res.status} ${res.statusText}: ${errText}`);
  }
}

async function generate() {
  const existingMap = loadExistingAudioMap();
  const phrases = collectPhrases();

  const counts = phrases.reduce((acc, p) => {
    acc[p.category] = (acc[p.category] || 0) + 1;
    return acc;
  }, {});

  console.log(`Voice ID: ${voiceId}`);
  console.log(`Total unique narration phrases: ${phrases.length}`);
  console.log('Breakdown by category:', counts);

  if (isDryRun) {
    let existingCount = 0;
    for (const p of phrases) {
      const existingUrl = existingMap[p.text];
      const existingPath = existingUrl ? path.join(rootDir, 'public', existingUrl.replace(/^\//, '')) : null;
      const hashedPath = path.join(audioDir, makeFilename(p.text));
      if ((existingPath && fs.existsSync(existingPath)) || fs.existsSync(hashedPath)) {
        existingCount++;
      }
    }
    console.log(`Already on disk: ${existingCount} | Would generate: ${phrases.length - existingCount}`);
    return;
  }

  if (!apiKey) {
    console.error('\nERROR: ELEVENLABS_API_KEY is not set.');
    console.error('Create .env.local in the project root with:');
    console.error('  ELEVENLABS_API_KEY=your_elevenlabs_api_key_here');
    console.error('  ELEVENLABS_VOICE_ID=Xb7hH8MSUJpSbSDYk0k2');
    console.error('Then re-run: node scripts/generate_audio.js');
    process.exit(1);
  }

  const finalMap = {};
  let generated = 0;
  let skipped = 0;
  let failed = 0;

  for (let i = 0; i < phrases.length; i++) {
    const { text, style, category } = phrases[i];

    // Preserve existing mapped file if it still exists on disk
    const existingUrl = existingMap[text];
    if (existingUrl) {
      const existingPath = path.join(rootDir, 'public', existingUrl.replace(/^\//, ''));
      if (fs.existsSync(existingPath)) {
        finalMap[text] = existingUrl;
        skipped++;
        continue;
      }
    }

    const filename = makeFilename(text);
    const filepath = path.join(audioDir, filename);

    if (fs.existsSync(filepath)) {
      finalMap[text] = `/assets/audio/${filename}`;
      skipped++;
      continue;
    }

    console.log(`[${i + 1}/${phrases.length}] (${category}) Generating: ${text.slice(0, 60)}${text.length > 60 ? '...' : ''}`);
    try {
      const audioBuf = await fetchTTS(text, style);
      fs.writeFileSync(filepath, audioBuf);
      finalMap[text] = `/assets/audio/${filename}`;
      generated++;
    } catch (err) {
      console.error(`  FAILED: ${err.message}`);
      failed++;
    }

    // Gentle pacing to avoid rate limits
    await new Promise(r => setTimeout(r, 350));

    // Periodically save map so progress isn't lost if interrupted
    if ((generated > 0) && generated % 20 === 0) {
      fs.writeFileSync(mapFile, `export const audioMap = ${JSON.stringify(finalMap, null, 2)};\n`);
    }
  }

  // Only include entries whose files actually exist on disk
  fs.writeFileSync(mapFile, `export const audioMap = ${JSON.stringify(finalMap, null, 2)};\n`);
  console.log(`\nDone! Generated: ${generated} | Preserved/Skipped: ${skipped} | Failed: ${failed}`);
  console.log(`Updated ${mapFile} with ${Object.keys(finalMap).length} verified audio entries.`);
}

generate();
