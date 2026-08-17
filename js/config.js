/**
 * config.js
 * Konfigurimi i ndryshueshëm i lojës: settings të përdoruesit, setup i ndeshjes
 * dhe modifikuesit e motit që ndikojnë fizikën.
 */

import { STORAGE_KEYS } from './constants.js';
import { Storage } from './storage.js';

/** Settings të parazgjedhur. */
const DEFAULT_SETTINGS = {
  musicVolume: 0.45,
  effectsVolume: 0.8,
  fullscreen: false,
  showFps: false,
  language: 'sq',
  matchTime: 90,
  shadows: true,
  particles: true
};

/** Setup i parazgjedhur i ndeshjes. */
const DEFAULT_SETUP = {
  mode: 'ai',            // 'ai' | 'versus'
  difficulty: 'medium',
  p1: { character: 'raul', team: 'crimson', ball: 'classic' },
  p2: { character: 'kaito', team: 'azzurro', ball: 'classic' },
  stadium: 'santa_arena',
  weather: 'sunny',
  time: 90
};

/**
 * Modifikuesit fizikë sipas motit.
 * Vlerat janë shumëzues ose forca shtesë të vogla — moti ndikon "pak" fizikën.
 */
export const WEATHER_MODIFIERS = Object.freeze({
  sunny:  { friction: 1.00, bounce: 1.00, wind: 0,    airDrag: 1.00, gravity: 1.00, light: 1.00 },
  cloudy: { friction: 1.02, bounce: 0.98, wind: 22,   airDrag: 1.02, gravity: 1.00, light: 0.92 },
  night:  { friction: 1.00, bounce: 1.00, wind: 0,    airDrag: 1.00, gravity: 1.00, light: 0.62 },
  rain:   { friction: 0.82, bounce: 0.88, wind: 46,   airDrag: 1.08, gravity: 1.02, light: 0.78 },
  snow:   { friction: 0.68, bounce: 0.74, wind: 30,   airDrag: 1.16, gravity: 0.97, light: 0.95 },
  wind:   { friction: 1.00, bounce: 1.00, wind: 138,  airDrag: 1.04, gravity: 1.00, light: 0.97 }
});

/** Objekti global i konfigurimit. */
class ConfigManager {
  constructor() {
    this.settings = { ...DEFAULT_SETTINGS, ...Storage.load(STORAGE_KEYS.SETTINGS, {}) };
    this.setup = this._mergeSetup(Storage.load(STORAGE_KEYS.LAST_SETUP, {}));
    this._listeners = new Set();
  }

  /** Bashkon setup-in e ruajtur me atë të parazgjedhur (deep, një nivel). */
  _mergeSetup(saved) {
    const base = JSON.parse(JSON.stringify(DEFAULT_SETUP));
    if (!saved || typeof saved !== 'object') return base;
    for (const key of Object.keys(base)) {
      if (saved[key] === undefined) continue;
      if (typeof base[key] === 'object' && base[key] !== null) {
        Object.assign(base[key], saved[key]);
      } else {
        base[key] = saved[key];
      }
    }
    return base;
  }

  /** Ndryshon një setting dhe e ruan menjëherë. */
  set(key, value) {
    this.settings[key] = value;
    this.save();
    this._emit(key, value);
  }

  get(key) {
    return this.settings[key];
  }

  save() {
    Storage.save(STORAGE_KEYS.SETTINGS, this.settings);
  }

  saveSetup() {
    Storage.save(STORAGE_KEYS.LAST_SETUP, this.setup);
  }

  /** Rikthen settings-at në gjendjen fillestare. */
  reset() {
    this.settings = { ...DEFAULT_SETTINGS };
    this.save();
    this._emit('*', this.settings);
  }

  /** Regjistron dëgjues për ndryshime settings-ash. */
  onChange(fn) {
    this._listeners.add(fn);
    return () => this._listeners.delete(fn);
  }

  _emit(key, value) {
    for (const fn of this._listeners) fn(key, value);
  }

  /** Modifikuesit fizikë të motit aktual. */
  get weather() {
    return WEATHER_MODIFIERS[this.setup.weather] || WEATHER_MODIFIERS.sunny;
  }
}

export const Config = new ConfigManager();
export { DEFAULT_SETTINGS, DEFAULT_SETUP };
