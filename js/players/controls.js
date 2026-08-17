/**
 * players/controls.js
 * Menaxhimi i hyrjeve: tastierë për dy lojtarë + prekje/klik për mobile.
 * Kthen gjendje "input" të pastër që përdoret njësoj nga lojtarët dhe AI.
 */

import { KEYS } from '../constants.js';

/** Gjendja bosh e hyrjeve. */
export function emptyInput() {
  return { left: false, right: false, jump: false, shoot: false, jumpPressed: false, shootPressed: false };
}

export class InputManager {
  constructor() {
    this.keys = new Set();
    this.previous = new Set();
    this.enabled = true;
    this.onPause = null;
    this._bind();
  }

  /** Lidh dëgjuesit e tastierës. */
  _bind() {
    window.addEventListener('keydown', (e) => {
      // Parandalon rrëshqitjen e faqes me shigjeta/space.
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
      if (e.repeat) return;
      this.keys.add(e.code);
      if ((e.code === 'Escape' || e.code === 'KeyM') && this.onPause) this.onPause(e.code);
    });

    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => this.keys.clear());
  }

  /** A është shtypur një tast tani. */
  isDown(code) { return this.enabled && this.keys.has(code); }

  /** A u shtyp pikërisht në këtë frame. */
  wasPressed(code) { return this.enabled && this.keys.has(code) && !this.previous.has(code); }

  /**
   * Gjendja e hyrjeve për një lojtar.
   * @param {'P1'|'P2'} slot
   */
  getInput(slot) {
    const map = KEYS[slot];
    return {
      left: this.isDown(map.left),
      right: this.isDown(map.right),
      jump: this.isDown(map.jump),
      shoot: this.isDown(map.shoot),
      jumpPressed: this.wasPressed(map.jump),
      shootPressed: this.wasPressed(map.shoot)
    };
  }

  /** Duhet thirrur në fund të çdo frame-i për të llogaritur "wasPressed". */
  endFrame() {
    this.previous = new Set(this.keys);
  }

  /** Aktivizon/çaktivizon hyrjet (p.sh. gjatë pauzës). */
  setEnabled(value) {
    this.enabled = value;
    if (!value) this.keys.clear();
  }
}

/**
 * Kontrolle me prekje për pajisjet mobile: butona virtualë të lidhur me DOM.
 * Elementët duhet të kenë atributin data-touch="left|right|jump|shoot".
 */
export class TouchControls {
  constructor(container, inputManager, slot = 'P1') {
    this.state = emptyInput();
    this.slot = slot;
    this.container = container;
    if (!container) return;

    container.querySelectorAll('[data-touch]').forEach((el) => {
      const action = el.dataset.touch;
      const press = (e) => { e.preventDefault(); this._set(action, true); el.classList.add('is-active'); };
      const release = (e) => { e.preventDefault(); this._set(action, false); el.classList.remove('is-active'); };
      el.addEventListener('touchstart', press, { passive: false });
      el.addEventListener('touchend', release, { passive: false });
      el.addEventListener('touchcancel', release, { passive: false });
      el.addEventListener('mousedown', press);
      el.addEventListener('mouseup', release);
      el.addEventListener('mouseleave', release);
    });
  }

  _set(action, value) {
    if (value && !this.state[action]) {
      if (action === 'jump') this.state.jumpPressed = true;
      if (action === 'shoot') this.state.shootPressed = true;
    }
    this.state[action] = value;
  }

  /** Bashkon hyrjet e prekjes me ato të tastierës. */
  merge(input) {
    return {
      left: input.left || this.state.left,
      right: input.right || this.state.right,
      jump: input.jump || this.state.jump,
      shoot: input.shoot || this.state.shoot,
      jumpPressed: input.jumpPressed || this.state.jumpPressed,
      shootPressed: input.shootPressed || this.state.shootPressed
    };
  }

  /** Pastron flamujt një-frame. */
  endFrame() {
    this.state.jumpPressed = false;
    this.state.shootPressed = false;
  }

  /** Shfaq ose fsheh kontrollet. */
  setVisible(visible) {
    if (this.container) this.container.classList.toggle('hidden', !visible);
  }
}
