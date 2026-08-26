// ──────────────────────────────────────────────────
// Enhanced Audio Narration Engine
// Natural, teacher-like speech for young learners
// ──────────────────────────────────────────────────

let currentQueue = null;   // active narration queue id
let isSpeaking = false;
let currentAudio = null;   // Active HTMLAudioElement for ElevenLabs
let playId = 0;            // Counter to prevent delayed playback
const elevenLabsCache = new Map(); // Cache generated audio URLs

// New voice ID specified by user (Alice - Clear, Engaging Educator)
const ELEVENLABS_VOICE_ID = import.meta.env.VITE_ELEVENLABS_VOICE_ID || 'Xb7hH8MSUJpSbSDYk0k2';
const DEFAULT_API_KEY = 'sk_0af55b573c54fe31387443150c45624fed865ccc914cd486';

let audioMap = {};
try {
  // Import the generated map if it exists
  import('./audioMap.js').then(module => {
    audioMap = module.audioMap || {};
  }).catch(() => {
    // Ignore if not present yet
  });
} catch (e) { }

// ─── Speech Types (vary pitch/rate for natural delivery) ──
// Optimized for young learners (6-8 years old)
const SPEECH_STYLES = {
  statement: { rate: 0.85, pitch: 1.18, volume: 0.95 },
  question: { rate: 0.78, pitch: 1.32, volume: 0.98 },
  encouragement: { rate: 0.90, pitch: 1.35, volume: 1.0 },
  emphasis: { rate: 0.72, pitch: 1.25, volume: 0.98 },
  thinking: { rate: 0.80, pitch: 1.15, volume: 0.92 },
  celebration: { rate: 0.98, pitch: 1.42, volume: 1.0 },
  instruction: { rate: 0.82, pitch: 1.20, volume: 0.95 },
};

// Map our pedagogical styles to ElevenLabs emotional settings
const getElevenLabsSettings = (speechStyle) => {
  switch (speechStyle) {
    case 'celebration':
      return { stability: 0.12, similarity_boost: 0.45, style: 0.75, use_speaker_boost: true };
    case 'encouragement':
      return { stability: 0.16, similarity_boost: 0.50, style: 0.65, use_speaker_boost: true };
    case 'question':
      return { stability: 0.20, similarity_boost: 0.55, style: 0.55, use_speaker_boost: true };
    case 'emphasis':
      return { stability: 0.16, similarity_boost: 0.50, style: 0.60, use_speaker_boost: true };
    case 'thinking':
      return { stability: 0.24, similarity_boost: 0.60, style: 0.35, use_speaker_boost: true };
    default: // statement, instruction
      return { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true };
  }
};

function speakWebSpeech(text, style = 'statement') {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve();
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const config = SPEECH_STYLES[style] || SPEECH_STYLES.statement;
    utterance.rate = config.rate || 0.85;
    utterance.pitch = config.pitch || 1.1;
    utterance.volume = config.volume || 1.0;
    utterance.onend = () => {
      isSpeaking = false;
      resolve();
    };
    utterance.onerror = () => {
      isSpeaking = false;
      resolve();
    };
    window.speechSynthesis.speak(utterance);
  });
}

export async function getAudioUrl(text, style) {
  // 1. Check if we have a pre-generated static audio file for this exact text
  if (audioMap && audioMap[text]) {
    return audioMap[text];
  }

  const cacheKey = `${text}_${style}`;

  if (elevenLabsCache.has(cacheKey)) {
    return elevenLabsCache.get(cacheKey);
  }

  const fetchPromise = (async () => {
    const apiKey = import.meta.env.VITE_ELEVENLABS_API_KEY || DEFAULT_API_KEY;
    const voiceSettings = getElevenLabsSettings(style);

    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${ELEVENLABS_VOICE_ID}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'xi-api-key': apiKey },
      body: JSON.stringify({ text, model_id: 'eleven_multilingual_v2', voice_settings: voiceSettings })
    });

    if (!response || !response.ok) {
      throw new Error(`ElevenLabs API failed with status ${response ? response.status : 'no response'}`);
    }

    const blob = await response.blob();
    return URL.createObjectURL(blob);
  })();

  elevenLabsCache.set(cacheKey, fetchPromise);

  fetchPromise.catch(() => elevenLabsCache.delete(cacheKey));

  return fetchPromise;
}

// ─── Core: speak a single text ──────────────────
export function speak(text, enabled = true, style = 'statement') {
  return new Promise(async (resolve) => {
    if (!enabled || !text) {
      resolve();
      return;
    }

    playId++;
    const currentPlayId = playId;
    isSpeaking = true;

    try {
      const audioUrl = await getAudioUrl(text, style);

      if (currentPlayId !== playId) {
        isSpeaking = false;
        resolve();
        return;
      }

      if (currentAudio) {
        try {
          currentAudio.pause();
          currentAudio.currentTime = 0;
        } catch(e) {}
      }

      currentAudio = new Audio(audioUrl);
      currentAudio.onended = () => {
        isSpeaking = false;
        resolve();
      };
      currentAudio.onerror = () => {
        if (currentPlayId === playId) {
          speakWebSpeech(text, style).then(resolve);
        } else {
          isSpeaking = false;
          resolve();
        }
      };

      await currentAudio.play();
    } catch (error) {
      console.warn("ElevenLabs TTS error, falling back to Web Speech:", error);
      if (currentPlayId === playId) {
        await speakWebSpeech(text, style);
      } else {
        isSpeaking = false;
      }
      resolve();
    }
  });
}

// ─── Narration Segment Types ────────────────────
export function seg(text, style = 'statement', pause = 400) {
  return { text, style, pause };
}

// Shorthand helpers for common segment types
export const say = (text, pause = 0) => seg(text, 'statement', pause);
export const ask = (text, pause = 0) => seg(text, 'question', pause);
export const cheer = (text, pause = 0) => seg(text, 'encouragement', pause);
export const emphasize = (text, pause = 0) => seg(text, 'emphasis', pause);
export const think = (text, pause = 0) => seg(text, 'thinking', pause);
export const celebrate = (text, pause = 0) => seg(text, 'celebration', pause);
export const instruct = (text, pause = 0) => seg(text, 'instruction', pause);
export const pauseAudio = (ms = 0) => seg('', 'statement', ms);

export function preloadNarration(segments) {
  if (!segments) return;
  segments.forEach(seg => {
    if (seg.text && seg.text.trim()) {
      getAudioUrl(seg.text, seg.style).catch(() => { });
    }
  });
}

export function narrate(segments, enabled = true) {
  const queueId = Symbol('narration');
  currentQueue = queueId;
  let cancelled = false;

  const cancel = () => {
    cancelled = true;
    if (currentQueue === queueId) {
      isSpeaking = false;
      currentQueue = null;
    }
    stopNarration();
  };

  const promise = (async () => {
    if (!enabled || !segments || segments.length === 0) return;

    for (let i = 0; i < segments.length; i++) {
      const segment = segments[i];
      if (cancelled || currentQueue !== queueId) return;

      // Preload next
      if (i + 1 < segments.length) {
        const nextSeg = segments[i + 1];
        if (nextSeg.text && nextSeg.text.trim()) {
          getAudioUrl(nextSeg.text, nextSeg.style).catch(() => {});
        }
      }

      if (segment.text && segment.text.trim()) {
        await speak(segment.text, enabled, segment.style);
      }

      if (segment.pause > 0 && !cancelled && currentQueue === queueId) {
        await new Promise(r => setTimeout(r, segment.pause));
      }
    }
  })();

  return { cancel, promise };
}

export function stopNarration() {
  playId++; 
  currentQueue = null;
  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    } catch(e) {}
    currentAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  isSpeaking = false;
}

// ─── Tone generation ──────────────────
let audioCtx = null;
function getCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}

export function playTone(frequency, duration = 200) {
  try {
    const ctx = getCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration / 1000);
  } catch (e) { /* silent fallback */ }
}

export const sounds = {
  correct: () => { playTone(523, 150); setTimeout(() => playTone(659, 150), 150); setTimeout(() => playTone(784, 200), 300); },
  wrong: () => { playTone(220, 300); },
  badge: () => { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => playTone(f, 200), i * 150)); },
  click: () => playTone(440, 80),
  streak: () => { playTone(880, 100); setTimeout(() => playTone(1100, 150), 100); },
};
