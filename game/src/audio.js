// Tiny WebAudio chimes, synthesized on the spot — the game ships no
// sound files and asks the network for nothing.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, ctx.currentTime + at);
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(ctx.currentTime + at);
  osc.stop(ctx.currentTime + at + dur + 0.02);
}

function ready() {
  if (muted) return false;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  } catch { return false; }
}

export function chimeFound() {
  if (!ready()) return;
  tone(880, 0, 0.22);
  tone(1318, 0.09, 0.3);
}

export function buzzWrong() {
  if (!ready()) return;
  tone(196, 0, 0.22, 'triangle', 0.14);
  tone(185, 0.1, 0.26, 'triangle', 0.12);
}

export function fanfare() {
  if (!ready()) return;
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.42, 'sine', 0.15));
  tone(1318, 0.55, 0.6, 'sine', 0.13);
}
