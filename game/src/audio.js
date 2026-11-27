// Tiny WebAudio sounds: short beeps for jump, corn, hits and the escape.
// No audio files, no network. The context is created lazily on the first
// user gesture, so browsers that block autoplay stay quiet until then.

let ctx = null;

function audioCtx() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

// Call this from any user gesture (key, click) so sound is allowed.
export function unlockAudio() {
  const c = audioCtx();
  if (c && c.state === 'suspended') c.resume();
}

function beep(freq, dur, type, vol, slideTo) {
  const c = audioCtx();
  if (!c) return;
  const t = c.currentTime;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type || 'square';
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  gain.gain.setValueAtTime(vol || 0.08, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export function playJump() {
  beep(300, 0.16, 'square', 0.07, 620);
}

export function playCorn() {
  beep(880, 0.09, 'sine', 0.09);
  const c = audioCtx();
  if (!c) return;
  setTimeout(() => beep(1320, 0.1, 'sine', 0.08), 60);
}

export function playHit() {
  beep(180, 0.25, 'sawtooth', 0.1, 70);
}

export function playStumble() {
  beep(220, 0.12, 'square', 0.07, 140);
}

export function playCaught() {
  beep(320, 0.5, 'sawtooth', 0.1, 60);
}

export function playWin() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((n, i) => setTimeout(() => beep(n, 0.18, 'triangle', 0.1), i * 120));
}

export function playClick() {
  beep(660, 0.06, 'square', 0.05);
}
