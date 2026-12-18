// Tiny WebAudio synth: no audio files, no network. Card snaps, lane chimes,
// a low harbour bell for the Undertow, and a win/loss sting.

let ctx = null;
let muted = false;
let ambientNodes = null;

export function isMuted() {
  return muted;
}

export function setMuted(value) {
  muted = value;
  if (muted) stopAmbient();
  return muted;
}

function ensureCtx() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, { type = 'sine', dur = 0.18, gain = 0.12, delay = 0, slide = 0 } = {}) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst({ dur = 0.08, gain = 0.08, delay = 0, freq = 1800 } = {}) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  select() { tone(660, { type: 'triangle', dur: 0.07, gain: 0.05 }); },
  play() {
    noiseBurst({ dur: 0.06, gain: 0.1, freq: 2400 }); // card snap
    tone(220, { type: 'triangle', dur: 0.12, gain: 0.08, slide: 160 });
  },
  draw() { noiseBurst({ dur: 0.09, gain: 0.05, freq: 1200 }); },
  combo(step = 1) { tone(520 + step * 90, { type: 'triangle', dur: 0.14, gain: 0.09 }); },
  shield() { tone(340, { type: 'sine', dur: 0.22, gain: 0.09 }); tone(510, { dur: 0.2, gain: 0.05, delay: 0.05 }); },
  heal() { tone(440, { dur: 0.2, gain: 0.07 }); tone(554, { dur: 0.24, gain: 0.07, delay: 0.09 }); tone(659, { dur: 0.3, gain: 0.07, delay: 0.18 }); },
  pierce() { tone(980, { type: 'sawtooth', dur: 0.16, gain: 0.06, slide: -620 }); },
  hex() { tone(196, { type: 'square', dur: 0.2, gain: 0.045, slide: -60 }); },
  enemyPlay() { tone(98, { type: 'sine', dur: 0.5, gain: 0.14 }); tone(147, { dur: 0.4, gain: 0.06, delay: 0.03 }); },
  laneWin() { tone(523, { type: 'triangle', dur: 0.16, gain: 0.1 }); tone(784, { type: 'triangle', dur: 0.24, gain: 0.1, delay: 0.1 }); },
  laneLoss() { tone(233, { type: 'triangle', dur: 0.28, gain: 0.1, slide: -70 }); },
  laneTie() { tone(392, { type: 'triangle', dur: 0.18, gain: 0.07 }); },
  perfect() { [523, 659, 784, 1047].forEach((f, i) => tone(f, { type: 'triangle', dur: 0.3, gain: 0.1, delay: i * 0.11 })); },
  draft() { tone(880, { type: 'sine', dur: 0.35, gain: 0.08 }); tone(1175, { dur: 0.4, gain: 0.06, delay: 0.12 }); },
  relic() { [659, 880, 1319].forEach((f, i) => tone(f, { type: 'sine', dur: 0.32, gain: 0.08, delay: i * 0.09 })); },
  error() { tone(160, { type: 'square', dur: 0.12, gain: 0.05 }); },
  win() { [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, { type: 'triangle', dur: 0.5, gain: 0.11, delay: i * 0.14 })); },
  loss() { [392, 330, 262, 196].forEach((f, i) => tone(f, { type: 'sine', dur: 0.6, gain: 0.11, delay: i * 0.22 })); },
  bell() { tone(174, { type: 'sine', dur: 1.1, gain: 0.1 }); tone(261, { dur: 0.8, gain: 0.045 }); tone(349, { dur: 0.5, gain: 0.03 }); },
};

/** Slow harbour ambience: two detuned low sines through a gentle LFO gain. */
export function startAmbient() {
  if (muted || ambientNodes) return;
  const ac = ensureCtx();
  if (!ac) return;
  const gain = ac.createGain();
  gain.gain.value = 0.016;
  const lfo = ac.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ac.createGain();
  lfoGain.gain.value = 0.008;
  lfo.connect(lfoGain).connect(gain.gain);
  const oscA = ac.createOscillator();
  oscA.type = 'sine';
  oscA.frequency.value = 73.4; // D2
  const oscB = ac.createOscillator();
  oscB.type = 'sine';
  oscB.frequency.value = 110; // A2
  oscA.connect(gain);
  oscB.connect(gain);
  gain.connect(ac.destination);
  oscA.start(); oscB.start(); lfo.start();
  ambientNodes = { gain, oscA, oscB, lfo };
}

export function stopAmbient() {
  if (!ambientNodes) return;
  try {
    ambientNodes.oscA.stop();
    ambientNodes.oscB.stop();
    ambientNodes.lfo.stop();
    ambientNodes.gain.disconnect();
  } catch { /* already stopped */ }
  ambientNodes = null;
}
