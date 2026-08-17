/**
 * ui/winner.js
 * Ekrani i fundit: fitues ose barazim, rezultati, Play Again dhe Main Menu.
 */

import { Assets } from '../assets.js';
import { cloneCanvas } from './screens.js';
import { t } from './i18n.js';
import { Audio } from '../audio.js';

export class WinnerScreen {
  /**
   * @param {ScreenManager} screens
   * @param {object} actions {onPlayAgain, onMainMenu}
   */
  constructor(screens, actions) {
    this.screens = screens;
    this.el = screens.get('winner');
    this.actions = actions;
    this._bind();
  }

  _bind() {
    this.el.addEventListener('click', (e) => {
      const action = e.target.closest('[data-action]')?.dataset.action;
      if (action === 'again') this.actions.onPlayAgain?.();
      if (action === 'menu') this.actions.onMainMenu?.();
    });
  }

  /**
   * Shfaq rezultatin final.
   * @param {object} result {teamA, teamB, scoreA, scoreB, charA, charB, duration}
   */
  show(result) {
    const draw = result.scoreA === result.scoreB;
    const winnerIsA = result.scoreA > result.scoreB;
    const winnerTeam = draw ? null : (winnerIsA ? result.teamA : result.teamB);
    const winnerChar = draw ? null : (winnerIsA ? result.charA : result.charB);

    const title = this.el.querySelector('#winner-title');
    title.textContent = draw ? t('draw') : t('winner');
    title.style.color = draw ? '#8ee6ff' : (winnerTeam?.colors.accent || '#ffd54a');

    this.el.querySelector('#winner-name').textContent =
      draw ? '' : `${winnerChar.name} · ${winnerTeam.name}`;

    const art = this.el.querySelector('#winner-art');
    art.innerHTML = '';
    if (draw) {
      art.appendChild(cloneCanvas(Assets.head(result.charA.id, 'normal'), 190));
      art.appendChild(cloneCanvas(Assets.head(result.charB.id, 'normal'), 190));
    } else {
      art.appendChild(cloneCanvas(Assets.head(winnerChar.id, 'happy'), 240));
      art.appendChild(cloneCanvas(Assets.crest(winnerTeam.id), 150));
    }

    this.el.querySelector('#winner-score').textContent =
      `${result.teamA.short} ${result.scoreA} – ${result.scoreB} ${result.teamB.short}`;

    this.screens.show('winner');

    Audio.stopMusic();
    Audio.play(draw ? 'whistle' : (winnerIsA ? 'win' : 'lose'));
    setTimeout(() => Audio.playMusic('winner'), 900);
  }
}
