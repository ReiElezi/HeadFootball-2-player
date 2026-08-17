/**
 * ui/timer.js
 * Kronometri i ndeshjes: numërim mbrapsht, pauzë, kohë shtesë dhe
 * bip për sekondat e fundit.
 */

import { Audio } from '../audio.js';

export class MatchTimer {
  /** @param {number} duration kohëzgjatja në sekonda */
  constructor(duration = 90) {
    this.duration = duration;
    this.remaining = duration;
    this.running = false;
    this.finished = false;
    this.onEnd = null;
    this._lastWholeSecond = Math.ceil(duration);
  }

  /** Rikonfiguron kohëzgjatjen dhe rinis. */
  reset(duration = this.duration) {
    this.duration = duration;
    this.remaining = duration;
    this.running = false;
    this.finished = false;
    this._lastWholeSecond = Math.ceil(duration);
  }

  start() { if (!this.finished) this.running = true; }
  pause() { this.running = false; }
  resume() { if (!this.finished) this.running = true; }

  /** Përditëson kohën. */
  update(dt) {
    if (!this.running || this.finished) return;
    this.remaining = Math.max(0, this.remaining - dt);

    const whole = Math.ceil(this.remaining);
    if (whole !== this._lastWholeSecond) {
      this._lastWholeSecond = whole;
      // Bip për 5 sekondat e fundit.
      if (whole > 0 && whole <= 5) Audio.play('countdown', { last: whole === 1 });
    }

    if (this.remaining <= 0) {
      this.finished = true;
      this.running = false;
      if (this.onEnd) this.onEnd();
    }
  }

  /** Koha e formatuar mm:ss. */
  get text() {
    const total = Math.ceil(this.remaining);
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  /** A jemi në sekondat kritike (për ngjyrosje të kuqe). */
  get isCritical() {
    return this.remaining <= 10;
  }

  /** Përqindja e kohës së kaluar (0..1). */
  get progress() {
    return this.duration ? 1 - this.remaining / this.duration : 1;
  }

  /** Shton kohë (p.sh. kohë shtesë në barazim). */
  addTime(seconds) {
    this.remaining += seconds;
    this.duration += seconds;
    this.finished = false;
  }
}
