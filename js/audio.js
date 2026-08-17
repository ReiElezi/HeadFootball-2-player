/**
 * audio.js
 * Fasada e sistemit audio: bus-e volumi, inicializim me gjestin e parë
 * të përdoruesit (kërkesë e shfletuesve), efekte dhe muzikë.
 */

import { SFX } from './sound/sfx.js';
import { MusicPlayer, CrowdAmbience } from './sound/music.js';
import { Config } from './config.js';

class AudioManager {
  constructor() {
    this.ctx = null;
    this.ready = false;
    this.muted = false;
    this._pendingMusic = null;
  }

  /** Inicializon AudioContext-in (thirret në gjestin e parë). */
  init() {
    if (this.ready) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { console.warn('[Audio] Web Audio nuk mbështetet.'); return; }

    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.9;
    this.master.connect(this.ctx.destination);

    this.sfxBus = this.ctx.createGain();
    this.musicBus = this.ctx.createGain();
    this.crowdBus = this.ctx.createGain();
    this.sfxBus.connect(this.master);
    this.musicBus.connect(this.master);
    this.crowdBus.connect(this.master);

    // Kompresor i lehtë që zërat të mos "shpërthejnë".
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -12;
    comp.ratio.value = 6;
    this.master.disconnect();
    this.master.connect(comp).connect(this.ctx.destination);

    this.music = new MusicPlayer(this.ctx, this.musicBus);
    this.crowd = new CrowdAmbience(this.ctx, this.crowdBus);

    this.applyVolumes();
    this.ready = true;

    if (this._pendingMusic) {
      this.playMusic(this._pendingMusic);
      this._pendingMusic = null;
    }
  }

  /** Rifillon kontekstin nëse shfletuesi e ka pezulluar. */
  resume() {
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  /** Zbaton volumet nga Config. */
  applyVolumes() {
    if (!this.ready) return;
    const m = this.muted ? 0 : 1;
    this.sfxBus.gain.value = Config.get('effectsVolume') * m;
    this.musicBus.gain.value = Config.get('musicVolume') * m;
    this.crowdBus.gain.value = Config.get('effectsVolume') * 0.7 * m;
  }

  /**
   * Luan një efekt zanor.
   * @param {string} name emri i efektit në SFX
   * @param {object} opts parametra shtesë (p.sh. power)
   */
  play(name, opts = {}) {
    if (!this.ready || this.muted) return;
    const fn = SFX[name];
    if (!fn) { console.warn('[Audio] Efekt i panjohur:', name); return; }
    this.resume();
    try { fn(this.ctx, this.sfxBus, opts); } catch (err) { console.warn('[Audio]', err); }
  }

  /** Nis muzikën e një skene ('menu' | 'match' | 'winner'). */
  playMusic(track) {
    if (!this.ready) { this._pendingMusic = track; return; }
    this.resume();
    if (this.music.playing && this.music.track === track) return;
    this.music.stop();
    this.music.play(track);
  }

  stopMusic() {
    if (this.ready) this.music.stop();
  }

  /** Nis ambientin e turmës. */
  startCrowd() {
    if (!this.ready) return;
    this.resume();
    this.crowd.start();
    this.crowd.setExcitement(0.32);
  }

  stopCrowd() {
    if (this.ready) this.crowd.stop();
  }

  /** Rrit ose ul emocionin e turmës (0..1). */
  setCrowdExcitement(v) {
    if (this.ready) this.crowd.setExcitement(v);
  }

  /** Brohoritje pas golit. */
  cheer(duration = 2.4) {
    if (this.ready) this.crowd.cheer(duration);
  }

  /** Heshtje totale on/off. */
  setMuted(value) {
    this.muted = value;
    this.applyVolumes();
  }
}

export const Audio = new AudioManager();

// Volumet ndjekin automatikisht ndryshimet e settings-ave.
Config.onChange((key) => {
  if (key === 'musicVolume' || key === 'effectsVolume' || key === '*') Audio.applyVolumes();
});
