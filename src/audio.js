// Built-in sound effects (WebAudio, no audio files) and vibration.

let ctx = null;
let master = null;
let enabled = true;
let vibrationOn = true;

export function setSoundEnabled(value) {
  enabled = Boolean(value);
}

export function setVibrationEnabled(value) {
  vibrationOn = Boolean(value);
}

export function unlockAudio() {
  if (typeof window === 'undefined') return;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return;
  try {
    if (!ctx) {
      ctx = new Ctor();
      master = ctx.createGain();
      master.gain.value = 0.55;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  } catch {
    ctx = null;
  }
}

function ready() {
  if (!enabled) return false;
  unlockAudio();
  return Boolean(ctx && master);
}

function tone({ freq, to = null, dur = 0.1, type = 'sine', vol = 0.08, delay = 0 }) {
  if (!ready()) return;
  try {
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
  } catch {
    /* ignore audio errors */
  }
}

function noise({ dur = 0.12, vol = 0.05, delay = 0, freq = 1400 }) {
  if (!ready()) return;
  try {
    const t0 = ctx.currentTime + delay;
    const len = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = 0.8;
    const gain = ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(t0);
  } catch {
    /* ignore */
  }
}

export const sfx = {
  click() {
    tone({ freq: 660, to: 520, dur: 0.055, type: 'triangle', vol: 0.07 });
  },
  card() {
    noise({ dur: 0.14, vol: 0.07, freq: 1700 });
    tone({ freq: 240, to: 160, dur: 0.09, type: 'triangle', vol: 0.06 });
  },
  flip() {
    noise({ dur: 0.1, vol: 0.06, freq: 2400 });
    tone({ freq: 880, to: 1180, dur: 0.09, type: 'sine', vol: 0.05, delay: 0.05 });
  },
  coin() {
    tone({ freq: 1320, dur: 0.09, type: 'sine', vol: 0.07 });
    tone({ freq: 1760, dur: 0.16, type: 'sine', vol: 0.06, delay: 0.06 });
  },
  truth() {
    tone({ freq: 523.25, dur: 0.16, type: 'triangle', vol: 0.08 });
    tone({ freq: 659.25, dur: 0.2, type: 'triangle', vol: 0.08, delay: 0.1 });
    tone({ freq: 783.99, dur: 0.3, type: 'triangle', vol: 0.07, delay: 0.2 });
  },
  lie() {
    tone({ freq: 196, to: 130, dur: 0.28, type: 'sawtooth', vol: 0.055 });
    tone({ freq: 146, to: 98, dur: 0.3, type: 'triangle', vol: 0.08, delay: 0.08 });
  },
  turn() {
    tone({ freq: 740, dur: 0.09, type: 'sine', vol: 0.05 });
    tone({ freq: 988, dur: 0.12, type: 'sine', vol: 0.045, delay: 0.08 });
  },
  win() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, i) => tone({ freq: f, dur: 0.28, type: 'triangle', vol: 0.085, delay: i * 0.12 }));
    tone({ freq: 1046.5, dur: 0.5, type: 'sine', vol: 0.05, delay: 0.62 });
  },
  lose() {
    const notes = [392, 329.63, 261.63, 196];
    notes.forEach((f, i) => tone({ freq: f, dur: 0.3, type: 'triangle', vol: 0.08, delay: i * 0.16 }));
  },
};

export function vibrate(pattern) {
  if (!vibrationOn) return;
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    /* ignore */
  }
}
