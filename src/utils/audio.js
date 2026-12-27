// src/utils/audio.js
// Unified Alice-voice audio engine: static (.mp3 in audioMap) -> dynamic ElevenLabs -> silent skip.
// Guarantees single active narration playback (no overlapping voices).

import { audioMap } from './audioMap.js';
import { VOICE_ID, VOICE_MODEL, VOICE_SETTINGS } from '../config/audio.config.js';

const BASE_URL = import.meta.env?.BASE_URL || '/';

let _currentAudio = null;
let _isMuted = false;
let _playbackSession = 0;
const _elevenLabsCache = new Map();

export function setMuted(muted) {
  _isMuted = Boolean(muted);
  if (_isMuted) {
    stopAudio();
  }
}

export function isMuted() {
  return _isMuted;
}

export function isAudioMuted() {
  return _isMuted;
}

/**
 * Resolve a playable URL for a narration segment ({ text, style } or string).
 */
export async function getAudioUrl(segment) {
  const text = typeof segment === 'string' ? segment : segment?.text;
  const style = (typeof segment === 'object' ? segment?.style : null) || 'statement';
  if (!text) return null;

  // 1. Static pre-generated asset
  if (audioMap[text]) {
    const path = audioMap[text];
    return path.startsWith('http') ? path : `${BASE_URL}${path.replace(/^\//, '')}`;
  }

  // 2. Dynamic generation via ElevenLabs (if VITE_ELEVENLABS_API_KEY is configured)
  const apiKey = import.meta.env?.VITE_ELEVENLABS_API_KEY;
  if (!apiKey) return null;

  const cacheKey = `${style}::${text}`;
  if (_elevenLabsCache.has(cacheKey)) {
    return _elevenLabsCache.get(cacheKey);
  }

  try {
    const settings = VOICE_SETTINGS[style] || VOICE_SETTINGS.statement;
    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'xi-api-key': apiKey,
        },
        body: JSON.stringify({
          text,
          model_id: VOICE_MODEL,
          voice_settings: settings,
        }),
      }
    );

    if (!response.ok) return null;

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    _elevenLabsCache.set(cacheKey, url);
    return url;
  } catch {
    return null;
  }
}

/**
 * Stop any currently playing narration and invalidate pending async fetches.
 */
export function stopAudio() {
  _playbackSession += 1;
  if (_currentAudio) {
    _currentAudio.pause();
    _currentAudio.onended = null;
    _currentAudio.onerror = null;
    _currentAudio.currentTime = 0;
    _currentAudio = null;
  }
}

export const stopNarration = stopAudio;

/**
 * Play a sequence of narration segments (or a single string/segment) back-to-back.
 * Always stops previous narration first so Alice never talks over herself.
 */
export async function narrate(segments, optsOrRestart = {}) {
  const opts = typeof optsOrRestart === 'boolean' ? {} : (optsOrRestart || {});
  const { onSegmentStart, shouldContinue } = opts;

  if (_isMuted) return;
  const list = Array.isArray(segments) ? segments : [segments];
  const normalized = list
    .map((item) => (typeof item === 'string' ? { text: item, style: 'statement' } : item))
    .filter((item) => item && item.text);

  if (normalized.length === 0) return;

  stopAudio();
  const mySession = _playbackSession;

  let nextUrlPromise = getAudioUrl(normalized[0]);

  for (let i = 0; i < normalized.length; i++) {
    if (mySession !== _playbackSession) return;
    if (shouldContinue && !shouldContinue()) return;
    if (_isMuted) return;

    const url = await nextUrlPromise;

    if (mySession !== _playbackSession) return;
    if (shouldContinue && !shouldContinue()) return;

    if (i + 1 < normalized.length) {
      nextUrlPromise = getAudioUrl(normalized[i + 1]);
    }

    if (onSegmentStart) onSegmentStart(i, normalized[i]);
    if (!url) continue;

    await new Promise((resolve) => {
      if (_currentAudio) {
        _currentAudio.pause();
        _currentAudio.onended = null;
        _currentAudio.onerror = null;
      }
      const audio = new Audio(url);
      _currentAudio = audio;
      const done = () => {
        if (_currentAudio === audio) _currentAudio = null;
        resolve();
      };
      audio.onended = done;
      audio.onerror = done;
      audio.play().catch(done);
    });
  }
}

export function preloadNarration(segment) {
  return getAudioUrl(segment);
}

// ── Web Audio API sound effects ──────────────────────────────────────────────
let _audioCtx = null;
function getCtx() {
  if (!_audioCtx && typeof window !== 'undefined') {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) _audioCtx = new AC();
  }
  if (_audioCtx && _audioCtx.state === 'suspended') {
    _audioCtx.resume().catch(() => {});
  }
  return _audioCtx;
}

function tone(freq, dur, type = 'sine', vol = 0.2) {
  if (_isMuted) return;
  try {
    const ctx = getCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch {
    // Ignore audio context blocked errors
  }
}

export function playClickSound() {
  tone(520, 0.05, 'sine', 0.1);
}

export function playCorrectChime() {
  tone(523.25, 0.11, 'triangle', 0.16);
  setTimeout(() => tone(659.25, 0.11, 'triangle', 0.16), 80);
  setTimeout(() => tone(783.99, 0.2, 'triangle', 0.18), 160);
}

export const sounds = {
  click: playClickSound,
  correct: playCorrectChime,
  wrong: () => tone(190, 0.22, 'sawtooth', 0.14),
  streak: () => {
    tone(659, 0.1);
    setTimeout(() => tone(880, 0.18), 80);
  },
  badge: () => {
    tone(523, 0.12);
    setTimeout(() => tone(659, 0.12), 100);
    setTimeout(() => tone(880, 0.2), 200);
  },
};
