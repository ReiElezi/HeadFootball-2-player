/**
 * sound/sfx.js
 * Efektet zanore sintetizohen në kohë reale me Web Audio API —
 * asnjë skedar audio i jashtëm, zero kohë ngarkimi.
 */

/** Krijon një zarf ADSR të thjeshtë mbi një GainNode. */
function envelope(ctx, gain, t0, { attack = 0.005, decay = 0.12, peak = 1, sustain = 0, hold = 0 }) {
  gain.gain.cancelScheduledValues(t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, peak), t0 + attack);
  if (hold > 0) gain.gain.setValueAtTime(Math.max(0.0001, peak), t0 + attack + hold);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, sustain || 0.0001), t0 + attack + hold + decay);
}

/** Oscilator i thjeshtë me zarf. */
function tone(ctx, dest, { freq = 440, type = 'sine', dur = 0.2, peak = 0.5, sweepTo = null, delay = 0 }) {
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (sweepTo) osc.frequency.exponentialRampToValueAtTime(Math.max(1, sweepTo), t0 + dur);
  envelope(ctx, gain, t0, { attack: 0.006, decay: dur, peak });
  osc.connect(gain).connect(dest);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
  return osc;
}

/** Shpërthim zhurme (noise burst) me filtër. */
function noise(ctx, dest, { dur = 0.2, peak = 0.5, type = 'lowpass', freq = 1200, q = 1, delay = 0 }) {
  const t0 = ctx.currentTime + delay;
  const frames = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i++) data[i] = Math.random() * 2 - 1;

  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.setValueAtTime(freq, t0);
  filter.Q.value = q;
  const gain = ctx.createGain();
  envelope(ctx, gain, t0, { attack: 0.004, decay: dur, peak });
  src.connect(filter).connect(gain).connect(dest);
  src.start(t0);
  src.stop(t0 + dur + 0.02);
  return src;
}

/**
 * Katalogu i efekteve. Çdo funksion merr (ctx, dest, opts).
 */
export const SFX = {
  /** Goditje topi — thump i thatë me klik. */
  kick(ctx, dest, { power = 1 } = {}) {
    tone(ctx, dest, { freq: 190 * (0.9 + power * 0.3), type: 'sine', dur: 0.12, peak: 0.55, sweepTo: 60 });
    noise(ctx, dest, { dur: 0.07, peak: 0.32 * power, type: 'bandpass', freq: 2600, q: 0.8 });
  },

  /** Prekje e lehtë (kokë / mur). */
  bounce(ctx, dest, { power = 1 } = {}) {
    tone(ctx, dest, { freq: 260 * (0.85 + power * 0.4), type: 'triangle', dur: 0.09, peak: 0.28, sweepTo: 120 });
  },

  /** Kërcimi i lojtarit. */
  jump(ctx, dest) {
    tone(ctx, dest, { freq: 320, type: 'square', dur: 0.16, peak: 0.16, sweepTo: 780 });
  },

  /** Ulja në tokë. */
  land(ctx, dest) {
    noise(ctx, dest, { dur: 0.12, peak: 0.22, type: 'lowpass', freq: 620 });
  },

  /** Fishkëllima e gjyqtarit. */
  whistle(ctx, dest, { long = false } = {}) {
    const dur = long ? 0.85 : 0.34;
    const osc = tone(ctx, dest, { freq: 2100, type: 'sine', dur, peak: 0.30 });
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 22;
    lfoGain.gain.value = 90;
    lfo.connect(lfoGain).connect(osc.frequency);
    lfo.start(ctx.currentTime);
    lfo.stop(ctx.currentTime + dur);
    noise(ctx, dest, { dur, peak: 0.06, type: 'bandpass', freq: 2400, q: 6 });
  },

  /** Gol — fanfarë ngjitëse. */
  goal(ctx, dest) {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      tone(ctx, dest, { freq: f, type: 'sawtooth', dur: 0.26, peak: 0.22, delay: i * 0.09 });
      tone(ctx, dest, { freq: f / 2, type: 'square', dur: 0.28, peak: 0.10, delay: i * 0.09 });
    });
    noise(ctx, dest, { dur: 0.9, peak: 0.16, type: 'highpass', freq: 900, delay: 0.3 });
  },

  /** Numërimi mbrapsht (3,2,1). */
  countdown(ctx, dest, { last = false } = {}) {
    tone(ctx, dest, { freq: last ? 880 : 520, type: 'square', dur: last ? 0.4 : 0.16, peak: 0.24 });
  },

  /** Fitorja. */
  win(ctx, dest) {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      tone(ctx, dest, { freq: f, type: 'triangle', dur: 0.42, peak: 0.22, delay: i * 0.13 });
    });
  },

  /** Humbja. */
  lose(ctx, dest) {
    [440, 392, 349.23, 261.63].forEach((f, i) => {
      tone(ctx, dest, { freq: f, type: 'sawtooth', dur: 0.5, peak: 0.16, delay: i * 0.17 });
    });
  },

  /** Hover mbi buton. */
  hover(ctx, dest) {
    tone(ctx, dest, { freq: 880, type: 'sine', dur: 0.06, peak: 0.10 });
  },

  /** Klikim buton. */
  click(ctx, dest) {
    tone(ctx, dest, { freq: 1200, type: 'square', dur: 0.05, peak: 0.14, sweepTo: 600 });
  },

  /** Sulm special / super goditje. */
  special(ctx, dest) {
    tone(ctx, dest, { freq: 120, type: 'sawtooth', dur: 0.5, peak: 0.30, sweepTo: 900 });
    noise(ctx, dest, { dur: 0.42, peak: 0.22, type: 'bandpass', freq: 1800, q: 2 });
  },

  /** Bilbili i fundit të lojës. */
  fulltime(ctx, dest) {
    SFX.whistle(ctx, dest, { long: true });
    setTimeout(() => SFX.whistle(ctx, dest, { long: false }), 260);
  }
};

export { tone, noise };
