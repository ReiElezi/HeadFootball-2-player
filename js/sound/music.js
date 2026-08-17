/**
 * sound/music.js
 * Muzika e sfondit dhe ambienti i turmës — të dyja të sintetizuara.
 * Muzika është një sekuencë e shkurtër që përsëritet me variacione.
 */

/** Progresione akordesh (gjysmëtonet mbi tonikën). */
const PROGRESSIONS = {
  menu:   [[0, 4, 7], [5, 9, 12], [7, 11, 14], [3, 7, 10]],
  match:  [[0, 3, 7], [5, 8, 12], [3, 7, 10], [-2, 2, 5]],
  winner: [[0, 4, 7], [2, 5, 9], [4, 7, 11], [5, 9, 12]]
};

const midiToFreq = n => 440 * Math.pow(2, (n - 69) / 12);

/** Sekuencer i thjeshtë me look-ahead scheduling. */
export class MusicPlayer {
  /**
   * @param {AudioContext} ctx
   * @param {GainNode} dest bus-i i muzikës
   */
  constructor(ctx, dest) {
    this.ctx = ctx;
    this.dest = dest;
    this.playing = false;
    this.track = 'menu';
    this.bpm = 108;
    this.step = 0;
    this.nextTime = 0;
    this.timer = null;
    this.root = 45; // A2
  }

  /** Fillon (ose ndërron) një pjesë muzikore. */
  play(track = 'menu') {
    this.track = track;
    this.bpm = track === 'match' ? 128 : track === 'winner' ? 118 : 104;
    if (this.playing) return;
    this.playing = true;
    this.step = 0;
    this.nextTime = this.ctx.currentTime + 0.06;
    this.timer = setInterval(() => this._schedule(), 40);
  }

  /** Ndalon muzikën. */
  stop() {
    this.playing = false;
    clearInterval(this.timer);
    this.timer = null;
  }

  /** Planifikon notat e ardhshme brenda dritares look-ahead. */
  _schedule() {
    if (!this.playing) return;
    const stepDur = 60 / this.bpm / 2; // gjysmë rrahje
    while (this.nextTime < this.ctx.currentTime + 0.25) {
      this._playStep(this.step, this.nextTime, stepDur);
      this.nextTime += stepDur;
      this.step = (this.step + 1) % 32;
    }
  }

  /** Luan një hap të sekuencës (bas + akord + perkusion). */
  _playStep(step, time, dur) {
    const prog = PROGRESSIONS[this.track] || PROGRESSIONS.menu;
    const chord = prog[Math.floor(step / 8) % prog.length];

    // Basi në çdo rrahje.
    if (step % 2 === 0) {
      this._voice(midiToFreq(this.root + chord[0]), time, dur * 1.6, 'triangle', 0.30);
    }
    // Arpeggio.
    const arpNote = chord[step % chord.length] + 12;
    this._voice(midiToFreq(this.root + arpNote + 12), time, dur * 0.9, 'square', 0.10);
    // Pad i gjatë në fillim të taktit.
    if (step % 8 === 0) {
      chord.forEach(n => this._voice(midiToFreq(this.root + n + 12), time, dur * 7, 'sine', 0.06));
    }
    // Perkusion.
    if (step % 4 === 0) this._drum(time, 'kick');
    if (step % 8 === 4) this._drum(time, 'snare');
    if (step % 2 === 1) this._drum(time, 'hat');
  }

  /** Një zë melodik. */
  _voice(freq, time, dur, type, peak) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(peak, time + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    osc.connect(gain).connect(this.dest);
    osc.start(time);
    osc.stop(time + dur + 0.03);
  }

  /** Perkusion i sintetizuar. */
  _drum(time, kind) {
    const ctx = this.ctx;
    if (kind === 'kick') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.setValueAtTime(150, time);
      osc.frequency.exponentialRampToValueAtTime(45, time + 0.12);
      gain.gain.setValueAtTime(0.45, time);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.16);
      osc.connect(gain).connect(this.dest);
      osc.start(time); osc.stop(time + 0.18);
      return;
    }
    const frames = Math.floor(ctx.sampleRate * (kind === 'snare' ? 0.16 : 0.05));
    const buf = ctx.createBuffer(1, frames, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < frames; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / frames);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = kind === 'snare' ? 'bandpass' : 'highpass';
    filt.frequency.value = kind === 'snare' ? 1800 : 7000;
    const gain = ctx.createGain();
    gain.gain.value = kind === 'snare' ? 0.22 : 0.07;
    src.connect(filt).connect(gain).connect(this.dest);
    src.start(time);
  }
}

/**
 * Ambienti i turmës: zhurmë rozë e filtruar me lëvizje të ngadaltë,
 * plus "brohoritje" të rastësishme që intensifikohen sipas eksitimit.
 */
export class CrowdAmbience {
  constructor(ctx, dest) {
    this.ctx = ctx;
    this.dest = dest;
    this.excitement = 0.3;
    this.started = false;
  }

  /** Nis lakun e ambientit. */
  start() {
    if (this.started) return;
    const ctx = this.ctx;
    const frames = ctx.sampleRate * 3;
    const buf = ctx.createBuffer(1, frames, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < frames; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      d[i] = last * 3.2;
    }
    this.source = ctx.createBufferSource();
    this.source.buffer = buf;
    this.source.loop = true;

    this.filter = ctx.createBiquadFilter();
    this.filter.type = 'bandpass';
    this.filter.frequency.value = 700;
    this.filter.Q.value = 0.7;

    this.gain = ctx.createGain();
    this.gain.gain.value = 0.18;

    this.source.connect(this.filter).connect(this.gain).connect(this.dest);
    this.source.start();
    this.started = true;
  }

  /** Rregullon intensitetin (0..1) — p.sh. rritet pas golit. */
  setExcitement(value) {
    this.excitement = Math.max(0, Math.min(1, value));
    if (!this.started) return;
    const t = this.ctx.currentTime;
    this.gain.gain.linearRampToValueAtTime(0.10 + this.excitement * 0.42, t + 0.6);
    this.filter.frequency.linearRampToValueAtTime(600 + this.excitement * 900, t + 0.6);
  }

  /** Shpërthim brohoritjeje (gol). */
  cheer(duration = 2.4) {
    if (!this.started) return;
    this.setExcitement(1);
    setTimeout(() => this.setExcitement(0.35), duration * 1000);
  }

  stop() {
    if (!this.started) return;
    try { this.source.stop(); } catch (_) { /* tashmë i ndalur */ }
    this.started = false;
  }
}
