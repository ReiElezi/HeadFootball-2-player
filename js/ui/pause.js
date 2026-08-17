/**
 * ui/pause.js
 * Menuja e pauzës: Resume, Restart, Settings, Main Menu.
 * Pauza ndalon fizikën, kohën dhe audion pa e prishur gjendjen e ndeshjes.
 */

import { Audio } from '../audio.js';

export class PauseMenu {
  /**
   * @param {ScreenManager} screens
   * @param {object} actions {onResume, onRestart, onSettings, onMainMenu}
   */
  constructor(screens, actions) {
    this.screens = screens;
    this.el = screens.get('pause');
    this.actions = actions;
    this.open = false;
    this._bind();
  }

  _bind() {
    this.el.addEventListener('click', (e) => {
      const action = e.target.closest('[data-action]')?.dataset.action;
      if (!action) return;
      switch (action) {
        case 'resume': this.actions.onResume?.(); break;
        case 'restart': this.actions.onRestart?.(); break;
        case 'settings': this.actions.onSettings?.(); break;
        case 'menu': this.actions.onMainMenu?.(); break;
        default: break;
      }
    });
  }

  /** Shfaq pauzën. */
  show(matchInfo = null) {
    this.open = true;
    if (matchInfo) this._renderInfo(matchInfo);
    this.screens.show('pause');
    Audio.setCrowdExcitement(0.12);
  }

  /** Fsheh pauzën. */
  hide() {
    this.open = false;
    this.screens.hideAll();
    Audio.setCrowdExcitement(0.35);
  }

  /** Tregon rezultatin aktual brenda menusë së pauzës. */
  _renderInfo(info) {
    const box = this.el.querySelector('#pause-info');
    if (!box) return;
    box.innerHTML = `
      <span class="pause-team">${info.teamA.short}</span>
      <span class="pause-score">${info.scoreA} – ${info.scoreB}</span>
      <span class="pause-team">${info.teamB.short}</span>
      <span class="pause-time">${info.time}</span>
    `;
  }
}
