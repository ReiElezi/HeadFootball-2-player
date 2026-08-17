/**
 * ui/settings.js
 * Ekrani i cilësimeve: volumi i muzikës/efekteve, ekran i plotë, FPS,
 * gjuha, hijet, grimcat dhe fshirja e statistikave.
 */

import { Config } from '../config.js';
import { Audio } from '../audio.js';
import { LANGUAGES, applyTranslations } from './i18n.js';

export class SettingsScreen {
  /**
   * @param {ScreenManager} screens
   * @param {Function} onBack
   */
  constructor(screens, onBack) {
    this.screens = screens;
    this.el = screens.get('settings');
    this.onBack = onBack;
    this._buildLanguage();
    this._bind();
    this.sync();
  }

  /** Mbush listën e gjuhëve. */
  _buildLanguage() {
    const select = this.el.querySelector('#opt-language');
    if (!select) return;
    select.innerHTML = '';
    for (const lang of LANGUAGES) {
      const option = document.createElement('option');
      option.value = lang.id;
      option.textContent = lang.name;
      select.appendChild(option);
    }
  }

  /** Lidh kontrollet me Config. */
  _bind() {
    const el = this.el;

    el.querySelector('#opt-music').addEventListener('input', (e) => {
      Config.set('musicVolume', Number(e.target.value) / 100);
      this._updateOutputs();
    });

    el.querySelector('#opt-effects').addEventListener('input', (e) => {
      Config.set('effectsVolume', Number(e.target.value) / 100);
      this._updateOutputs();
    });
    el.querySelector('#opt-effects').addEventListener('change', () => Audio.play('click'));

    el.querySelector('#opt-fullscreen').addEventListener('change', (e) => {
      Config.set('fullscreen', e.target.checked);
      this._applyFullscreen(e.target.checked);
    });

    el.querySelector('#opt-fps').addEventListener('change', (e) => {
      Config.set('showFps', e.target.checked);
    });

    el.querySelector('#opt-shadows').addEventListener('change', (e) => {
      Config.set('shadows', e.target.checked);
    });

    el.querySelector('#opt-particles').addEventListener('change', (e) => {
      Config.set('particles', e.target.checked);
    });

    el.querySelector('#opt-language').addEventListener('change', (e) => {
      Config.set('language', e.target.value);
      applyTranslations(document);
    });

    el.addEventListener('click', (e) => {
      const action = e.target.closest('[data-action]')?.dataset.action;
      if (action === 'back') this.onBack();
    });

    // Sinkronizon checkbox-in nëse përdoruesi del nga fullscreen me ESC.
    document.addEventListener('fullscreenchange', () => {
      const checkbox = el.querySelector('#opt-fullscreen');
      const active = Boolean(document.fullscreenElement);
      checkbox.checked = active;
      Config.settings.fullscreen = active;
      Config.save();
    });
  }

  /** Aktivizon ose çaktivizon ekranin e plotë. */
  async _applyFullscreen(enabled) {
    try {
      if (enabled && !document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else if (!enabled && document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch (err) {
      console.warn('[Settings] Fullscreen refuzohet:', err.message);
    }
  }

  /** Reflekton vlerat aktuale në kontrolle. */
  sync() {
    const el = this.el;
    el.querySelector('#opt-music').value = Math.round(Config.get('musicVolume') * 100);
    el.querySelector('#opt-effects').value = Math.round(Config.get('effectsVolume') * 100);
    el.querySelector('#opt-fullscreen').checked = Boolean(document.fullscreenElement);
    el.querySelector('#opt-fps').checked = Config.get('showFps');
    el.querySelector('#opt-shadows').checked = Config.get('shadows');
    el.querySelector('#opt-particles').checked = Config.get('particles');
    el.querySelector('#opt-language').value = Config.get('language');
    this._updateOutputs();
  }

  /** Përditëson etiketat e përqindjes. */
  _updateOutputs() {
    const music = this.el.querySelector('#out-music');
    const effects = this.el.querySelector('#out-effects');
    if (music) music.textContent = `${Math.round(Config.get('musicVolume') * 100)}%`;
    if (effects) effects.textContent = `${Math.round(Config.get('effectsVolume') * 100)}%`;
  }

  open() {
    this.sync();
    this.screens.show('settings');
  }
}
