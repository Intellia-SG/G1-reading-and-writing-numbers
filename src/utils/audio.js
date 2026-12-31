// ──────────────────────────────────────────────────
// Enhanced Audio Narration Engine (Zero Overlap)
// Plays pre-generated ElevenLabs .mp3 files from audioMap.js
// with clean Web Speech API fallback (NO API keys in frontend!)
// ──────────────────────────────────────────────────

import { audioMap } from './audioMap.js';

let currentQueue = null;     // active narration queue symbol
let currentAudio = null;     // active HTMLAudioElement
let pendingPauseTimer = null;
let pendingPauseResolve = null;
let playId = 0;              // monotonically increasing token to cancel stale playback

// Speech styles tuned for Grade 1 learners (6–8 years old)
const SPEECH_STYLES = {
  statement: { rate: 0.88, pitch: 1.12, volume: 0.95 },
  question: { rate: 0.82, pitch: 1.24, volume: 0.98 },
  encouragement: { rate: 0.92, pitch: 1.28, volume: 1.0 },
  emphasis: { rate: 0.78, pitch: 1.18, volume: 0.98 },
  thinking: { rate: 0.84, pitch: 1.10, volume: 0.92 },
  celebration: { rate: 0.98, pitch: 1.32, volume: 1.0 },
  instruction: { rate: 0.86, pitch: 1.15, volume: 0.95 },
};

function clearPendingPause() {
  if (pendingPauseTimer !== null) {
    clearTimeout(pendingPauseTimer);
    pendingPauseTimer = null;
  }
  if (pendingPauseResolve) {
    const res = pendingPauseResolve;
    pendingPauseResolve = null;
    res();
  }
}

function haltMedia() {
  clearPendingPause();
  if (currentAudio) {
    try {
      currentAudio.onended = null;
      currentAudio.onerror = null;
      currentAudio.pause();
      currentAudio.currentTime = 0;
    } catch {
      // ignore media cleanup errors
    }
    currentAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore speech synthesis cancel errors
    }
  }
}

function speakWebSpeech(text, style = 'statement', token = playId) {
  return new Promise((resolve) => {
    if (token !== playId || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve();
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const config = SPEECH_STYLES[style] || SPEECH_STYLES.statement;
      utterance.lang = 'en-US';
      utterance.rate = config.rate;
      utterance.pitch = config.pitch;
      utterance.volume = config.volume;
      utterance.onend = () => resolve();
      utterance.onerror = () => resolve();
      window.speechSynthesis.speak(utterance);
    } catch {
      resolve();
    }
  });
}

// Look up pre-generated static .mp3 URL from audioMap
export function getAudioUrl(text) {
  if (!text) return null;
  return audioMap[text] || null;
}

// Internal play using a specific token (does not reset active queue)
function playSingleSegment(text, enabled, style, token) {
  return new Promise((resolve) => {
    if (!enabled || !text || !text.trim() || token !== playId) {
      resolve();
      return;
    }

    // Always halt any currently playing audio first so nothing can ever overlap
    haltMedia();

    const audioUrl = getAudioUrl(text);
    if (!audioUrl) {
      speakWebSpeech(text, style, token).then(resolve);
      return;
    }

    const audio = new Audio(audioUrl);
    currentAudio = audio;

    audio.onended = () => {
      if (currentAudio === audio) currentAudio = null;
      resolve();
    };

    audio.onerror = () => {
      if (currentAudio === audio) currentAudio = null;
      if (token === playId) {
        speakWebSpeech(text, style, token).then(resolve);
      } else {
        resolve();
      }
    };

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        if (currentAudio === audio) currentAudio = null;
        if (token === playId) {
          speakWebSpeech(text, style, token).then(resolve);
        } else {
          resolve();
        }
      });
    }
  });
}

// ─── Core: immediately interrupt previous audio and speak one string ──
export function speak(text, enabled = true, style = 'statement') {
  if (!enabled || !text || !text.trim()) {
    return Promise.resolve();
  }
  playId++;
  currentQueue = null;
  const token = playId;
  return playSingleSegment(text, enabled, style, token);
}

// ─── Narration Segment Helpers ───────────────────
export function seg(text, style = 'statement', pause = 300) {
  return { text, style, pause };
}

export const say = (text, pause = 0) => seg(text, 'statement', pause);
export const ask = (text, pause = 0) => seg(text, 'question', pause);
export const cheer = (text, pause = 0) => seg(text, 'encouragement', pause);
export const emphasize = (text, pause = 0) => seg(text, 'emphasis', pause);
export const think = (text, pause = 0) => seg(text, 'thinking', pause);
export const celebrate = (text, pause = 0) => seg(text, 'celebration', pause);
export const instruct = (text, pause = 0) => seg(text, 'instruction', pause);
export const pauseAudio = (ms = 0) => seg('', 'statement', ms);

export function preloadNarration(segments) {
  if (!segments || typeof Audio === 'undefined') return;
  segments.forEach((segment) => {
    if (segment?.text) {
      const url = getAudioUrl(segment.text);
      if (url) {
        const a = new Audio();
        a.preload = 'auto';
        a.src = url;
      }
    }
  });
}

// ─── Sequenced Narration Queue (strictly single active queue) ───
export function narrate(segments, enabled = true) {
  // Always cancel any prior active narration immediately so nothing overlaps
  stopNarration();

  const queueId = Symbol('narration');
  currentQueue = queueId;
  const token = playId;
  let cancelled = false;

  const cancel = () => {
    if (cancelled) return;
    cancelled = true;
    if (currentQueue === queueId) {
      stopNarration();
    }
  };

  const promise = (async () => {
    if (!enabled || !segments || segments.length === 0) return;

    for (let i = 0; i < segments.length; i++) {
      const segment = segments[i];
      if (cancelled || currentQueue !== queueId || token !== playId) return;

      if (segment.text && segment.text.trim()) {
        await playSingleSegment(segment.text, enabled, segment.style, token);
      }

      if (segment.pause > 0 && !cancelled && currentQueue === queueId && token === playId) {
        await new Promise((resolve) => {
          pendingPauseResolve = resolve;
          pendingPauseTimer = setTimeout(() => {
            pendingPauseTimer = null;
            pendingPauseResolve = null;
            resolve();
          }, segment.pause);
        });
      }
    }

    if (currentQueue === queueId) {
      currentQueue = null;
    }
  })();

  return { cancel, promise };
}

export function stopNarration() {
  playId++;
  currentQueue = null;
  haltMedia();
}

// ─── Short UI Tone Feedback (Web Audio API) ──────
let audioCtx = null;
function getCtx() {
  if (typeof window === 'undefined') return null;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) audioCtx = new AudioContextClass();
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTone(frequency, duration = 180) {
  try {
    const ctx = getCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.22, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration / 1000);
  } catch {
    // silent fallback
  }
}

export const sounds = {
  correct: () => {
    playTone(523, 140);
    setTimeout(() => playTone(659, 140), 140);
    setTimeout(() => playTone(784, 200), 280);
  },
  wrong: () => {
    playTone(220, 260);
  },
  badge: () => {
    [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => playTone(f, 180), i * 140));
  },
  click: () => playTone(440, 70),
  streak: () => {
    playTone(880, 100);
    setTimeout(() => playTone(1100, 150), 100);
  },
};
