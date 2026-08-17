/**
 * ui/menu.js
 * Menuja kryesore: Play, Settings, Exit + përmbledhja e kontrolleve.
 */

import { Audio } from '../audio.js';

export class MainMenu {
  /**
   * @param {ScreenManager} screens
   * @param {object} actions {onPlay, onSettings}
   */
  constructor(screens, actions) {
    this.screens = screens;
    this.actions = actions;
    this.el = screens.get('menu');
    this._bind();
  }

  /** Lidh butonat e menusë. */
  _bind() {
    this.el.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      switch (btn.dataset.action) {
        case 'play': this.actions.onPlay?.(); break;
        case 'settings': this.actions.onSettings?.(); break;
        case 'exit': this._exit(); break;
        default: break;
      }
    });
  }

  /** Shfaq menunë. */
  open() {
    this.screens.show('menu');
    Audio.playMusic('menu');
  }

  /** "Exit": mbyll skedën nëse lejohet, përndryshe shfaq një njoftim. */
  _exit() {
    const farewell = this.el.querySelector('#exit-note');
    window.close();
    // Shumica e shfletuesve nuk lejojnë mbylljen e një skede të hapur nga përdoruesi.
    if (farewell) {
      farewell.classList.add('is-visible');
      setTimeout(() => farewell.classList.remove('is-visible'), 3200);
    }
  }
}
