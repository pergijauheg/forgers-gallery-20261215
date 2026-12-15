// Tiny WebAudio chimes for The Forger's Gallery. No audio files: every
// sound is an oscillator envelope, created lazily on the first user gesture
// so the page stays silent (and autoplay-safe) until the player clicks.

let ctx = null;
let muted = false;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.12) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const env = ac.createGain();
  const t0 = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }

/** A forgery exposed: bright two-note chime, higher with the streak. */
export function soundFound(streak = 0) {
  const base = 660 + Math.min(streak, 8) * 45;
  tone(base, 0, 0.22, 'sine', 0.14);
  tone(base * 1.5, 0.09, 0.3, 'sine', 0.12);
}
/** A wrong accusation: low wooden thunk. */
export function soundWrong() {
  tone(150, 0, 0.18, 'triangle', 0.16);
  tone(98, 0.02, 0.24, 'sine', 0.14);
}
/** The hint lantern: soft shimmer. */
export function soundHint() {
  tone(1180, 0, 0.35, 'sine', 0.07);
  tone(1560, 0.08, 0.4, 'sine', 0.05);
}
/** Painting cleared: a small gallery fanfare. */
export function soundCleared() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.42, 'triangle', 0.13));
}
/** The whole gallery authenticated. */
export function soundGallery() {
  [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.13, 0.6, 'triangle', 0.13));
}
