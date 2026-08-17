/**
 * ui/select.js
 * Ekrani i përgatitjes së ndeshjes: çdo lojtar zgjedh personazhin, ekipin
 * dhe topin; të dy bien dakord për stadiumin, motin dhe kohën.
 */

import { CHARACTERS, getCharacter } from '../data/characters.js';
import { TEAMS, getTeam } from '../data/teams.js';
import { BALLS } from '../data/balls.js';
import { STADIUMS, WEATHER_OPTIONS, TIME_OPTIONS } from '../data/stadiums.js';
import { Assets } from '../assets.js';
import { Config } from '../config.js';
import { createCard, bindCardGroup, cloneCanvas } from './screens.js';
import { t } from './i18n.js';
import { DIFFICULTY } from '../constants.js';

export class SelectScreen {
  /**
   * @param {ScreenManager} screens
   * @param {object} actions {onStart, onBack}
   */
  constructor(screens, actions) {
    this.screens = screens;
    this.actions = actions;
    this.el = screens.get('select');
    this.setup = Config.setup;
    this._build();
    this._bindActions();
  }

  /** Ndërton të gjitha listat e kartave. */
  _build() {
    for (const slot of ['p1', 'p2']) {
      this._buildCharacters(slot);
      this._buildTeams(slot);
      this._buildBalls(slot);
    }
    this._buildStadiums();
    this._buildWeather();
    this._buildTimes();
    this._buildMode();
    this._buildDifficulty();
    this._updatePreviews();
  }

  /** Lista e personazheve për një lojtar. */
  _buildCharacters(slot) {
    const container = this.el.querySelector(`#${slot}-characters`);
    container.innerHTML = '';
    for (const c of CHARACTERS) {
      const head = cloneCanvas(Assets.head(c.id), 150);
      container.appendChild(createCard({
        id: c.id, title: c.name, subtitle: `${c.country} · ${c.tagline}`,
        image: head, color: c.special.color
      }));
    }
    bindCardGroup(container, this.setup[slot].character, (id) => {
      this.setup[slot].character = id;
      this._updatePreviews();
      Config.saveSetup();
    });
  }

  /** Lista e ekipeve për një lojtar. */
  _buildTeams(slot) {
    const container = this.el.querySelector(`#${slot}-teams`);
    container.innerHTML = '';
    for (const team of TEAMS) {
      const crest = cloneCanvas(Assets.crest(team.id), 130);
      container.appendChild(createCard({
        id: team.id, title: team.short, subtitle: team.name,
        image: crest, color: team.colors.primary
      }));
    }
    bindCardGroup(container, this.setup[slot].team, (id) => {
      this.setup[slot].team = id;
      this._updatePreviews();
      Config.saveSetup();
    });
  }

  /** Lista e topave për një lojtar. */
  _buildBalls(slot) {
    const container = this.el.querySelector(`#${slot}-balls`);
    container.innerHTML = '';
    for (const ball of BALLS) {
      const tex = cloneCanvas(Assets.ballTexture(ball.id), 110);
      container.appendChild(createCard({
        id: ball.id, title: ball.name, subtitle: ball.desc,
        image: tex, color: ball.trail.color
      }));
    }
    bindCardGroup(container, this.setup[slot].ball, (id) => {
      this.setup[slot].ball = id;
      Config.saveSetup();
    });
  }

  /** Stadiumet. */
  _buildStadiums() {
    const container = this.el.querySelector('#stadium-list');
    container.innerHTML = '';
    for (const s of STADIUMS) {
      const card = createCard({
        id: s.id, title: s.name, subtitle: `${s.city} · ${(s.capacity / 1000).toFixed(0)}k`,
        color: s.palette.accent
      });
      card.prepend(this._stadiumThumb(s));
      container.appendChild(card);
    }
    bindCardGroup(container, this.setup.stadium, (id) => {
      this.setup.stadium = id;
      Config.saveSetup();
    });
  }

  /** Miniaturë e shpejtë e stadiumit (pa gjeneruar shtresat e plota). */
  _stadiumThumb(stadium) {
    const canvas = document.createElement('canvas');
    canvas.width = 220; canvas.height = 120;
    canvas.className = 'card-canvas';
    const ctx = canvas.getContext('2d');
    const p = stadium.palette;

    const sky = ctx.createLinearGradient(0, 0, 0, 120);
    sky.addColorStop(0, p.sky[0]);
    sky.addColorStop(1, p.sky[1]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 220, 120);

    ctx.fillStyle = p.roof;
    ctx.fillRect(0, 12, 220, 16);
    ctx.fillStyle = p.deck;
    ctx.fillRect(0, 28, 220, 44);
    ctx.fillStyle = p.seatA;
    for (let x = 4; x < 216; x += 9) ctx.fillRect(x, 34 + (x % 18 === 4 ? 4 : 0), 5, 8);
    ctx.fillStyle = p.seatB;
    for (let x = 8; x < 216; x += 13) ctx.fillRect(x, 50, 5, 8);
    ctx.fillStyle = stadium.grass.light;
    ctx.fillRect(0, 72, 220, 48);
    ctx.fillStyle = stadium.grass.dark;
    for (let x = 0; x < 220; x += 24) ctx.fillRect(x, 72, 12, 48);
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(110, 74); ctx.lineTo(110, 118); ctx.stroke();
    return canvas;
  }

  /** Opsionet e motit. */
  _buildWeather() {
    const container = this.el.querySelector('#weather-list');
    container.innerHTML = '';
    for (const w of WEATHER_OPTIONS) {
      container.appendChild(createCard({
        id: w.id, title: w.name, subtitle: w.desc, icon: w.icon
      }));
    }
    bindCardGroup(container, this.setup.weather, (id) => {
      this.setup.weather = id;
      Config.saveSetup();
    });
  }

  /** Kohëzgjatja e ndeshjes. */
  _buildTimes() {
    const container = this.el.querySelector('#time-list');
    container.innerHTML = '';
    for (const seconds of TIME_OPTIONS) {
      container.appendChild(createCard({
        id: String(seconds), title: `${seconds}s`,
        subtitle: seconds === 90 ? 'Default' : ''
      }));
    }
    bindCardGroup(container, String(this.setup.time), (id) => {
      this.setup.time = Number(id);
      Config.set('matchTime', Number(id));
      Config.saveSetup();
    });
  }

  /** Modaliteti: kundër AI ose 2 lojtarë. */
  _buildMode() {
    const container = this.el.querySelector('#mode-list');
    container.innerHTML = '';
    container.appendChild(createCard({ id: 'ai', title: t('vsAi'), icon: '🤖' }));
    container.appendChild(createCard({ id: 'versus', title: t('vsHuman'), icon: '👥' }));
    bindCardGroup(container, this.setup.mode, (id) => {
      this.setup.mode = id;
      this._syncDifficultyVisibility();
      Config.saveSetup();
    });
    this._syncDifficultyVisibility();
  }

  /** Nivelet e AI. */
  _buildDifficulty() {
    const container = this.el.querySelector('#difficulty-list');
    container.innerHTML = '';
    for (const key of Object.keys(DIFFICULTY)) {
      container.appendChild(createCard({ id: key, title: t(key) }));
    }
    bindCardGroup(container, this.setup.difficulty, (id) => {
      this.setup.difficulty = id;
      Config.saveSetup();
    });
  }

  /** Fsheh vështirësinë në modalitetin me dy lojtarë. */
  _syncDifficultyVisibility() {
    const block = this.el.querySelector('#difficulty-block');
    if (block) block.classList.toggle('hidden', this.setup.mode !== 'ai');
  }

  /** Përditëson pamjen paraprake të dy lojtarëve. */
  _updatePreviews() {
    for (const slot of ['p1', 'p2']) {
      const holder = this.el.querySelector(`#${slot}-preview`);
      if (!holder) continue;
      const character = getCharacter(this.setup[slot].character);
      const team = getTeam(this.setup[slot].team);
      holder.innerHTML = '';
      holder.style.setProperty('--preview-accent', team.colors.primary);
      holder.appendChild(cloneCanvas(Assets.head(character.id), 190));
      holder.appendChild(cloneCanvas(Assets.jersey(team.id, character.look.shirtNumber), 170));
      const name = document.createElement('div');
      name.className = 'preview-name';
      name.innerHTML = `<strong>${character.name}</strong><span>${team.name}</span>`;
      holder.appendChild(name);
    }
  }

  /** Butonat Start / Back. */
  _bindActions() {
    this.el.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      if (btn.dataset.action === 'start') {
        Config.saveSetup();
        this.actions.onStart?.(this.setup);
      } else if (btn.dataset.action === 'back') {
        this.actions.onBack?.();
      }
    });
  }

  open() {
    this._updatePreviews();
    this.screens.show('select');
  }
}
