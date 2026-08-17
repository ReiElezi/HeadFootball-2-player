/**
 * main.js
 * Pika e hyrjes: inicializon canvas-in, ngarkon asetet, lidh ekranet e
 * ndërfaqes dhe drejton ciklin kryesor me delta time + requestAnimationFrame.
 */

import { WORLD, GAME_STATE } from './constants.js';
import { Config } from './config.js';
import { Assets } from './assets.js';
import { Audio } from './audio.js';
import { Game } from './game.js';
import { InputManager, TouchControls } from './players/controls.js';
import { ScreenManager } from './ui/screens.js';
import { MainMenu } from './ui/menu.js';
import { SelectScreen } from './ui/select.js';
import { SettingsScreen } from './ui/settings.js';
import { PauseMenu } from './ui/pause.js';
import { WinnerScreen } from './ui/winner.js';
import { applyTranslations } from './ui/i18n.js';

class Application {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d', { alpha: false });
    this.canvas.width = WORLD.WIDTH;
    this.canvas.height = WORLD.HEIGHT;
    this.ctx.imageSmoothingQuality = 'high';

    this.input = new InputManager();
    this.touch = new TouchControls(document.getElementById('touch-controls'), this.input);
    this.screens = new ScreenManager('#ui');
    this.fpsEl = document.getElementById('fps');

    this.lastTime = performance.now();
    this.fpsSamples = [];
    this.settingsReturn = 'menu';

    this._setupResize();
    this._setupScreens();
    this._setupAudioGesture();
  }

  /** Përshtat canvas-in me dritaren duke ruajtur raportin 16:9. */
  _setupResize() {
    const resize = () => {
      const scale = Math.min(window.innerWidth / WORLD.WIDTH, window.innerHeight / WORLD.HEIGHT);
      this.canvas.style.width = `${Math.floor(WORLD.WIDTH * scale)}px`;
      this.canvas.style.height = `${Math.floor(WORLD.HEIGHT * scale)}px`;
      document.documentElement.style.setProperty('--game-scale', String(scale));
    };
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', resize);
    resize();
  }

  /** Audio nis vetëm pas gjestit të parë (kërkesë e shfletuesve). */
  _setupAudioGesture() {
    const start = () => {
      Audio.init();
      Audio.playMusic('menu');
      window.removeEventListener('pointerdown', start);
      window.removeEventListener('keydown', start);
    };
    window.addEventListener('pointerdown', start);
    window.addEventListener('keydown', start);
  }

  /** Krijon dhe lidh të gjitha ekranet e ndërfaqes. */
  _setupScreens() {
    this.menu = new MainMenu(this.screens, {
      onPlay: () => this.select.open(),
      onSettings: () => { this.settingsReturn = 'menu'; this.settings.open(); }
    });

    this.select = new SelectScreen(this.screens, {
      onStart: (setup) => this.startMatch(setup),
      onBack: () => this.menu.open()
    });

    this.settings = new SettingsScreen(this.screens, () => {
      if (this.settingsReturn === 'pause') this.pause.show(this.game?.info);
      else this.menu.open();
    });

    this.pause = new PauseMenu(this.screens, {
      onResume: () => this.resumeMatch(),
      onRestart: () => { this.pause.hide(); this.game.restart(); this.input.setEnabled(true); },
      onSettings: () => { this.settingsReturn = 'pause'; this.settings.open(); },
      onMainMenu: () => this.quitToMenu()
    });

    this.winner = new WinnerScreen(this.screens, {
      onPlayAgain: () => { this.screens.hideAll(); this.game.restart(); this.input.setEnabled(true); },
      onMainMenu: () => this.quitToMenu()
    });

    this.game = new Game(this.input, {
      onFullTime: (result) => this.winner.show(result)
    });

    // ESC / M hap e mbyll pauzën gjatë ndeshjes.
    this.input.onPause = () => {
      if (!this.game.setup) return;
      if (this.screens.isActive('pause')) this.resumeMatch();
      else if (this.screens.current === null) this.pauseMatch();
    };
  }

  /** Ngarkon asetet bazë me ekran progresi. */
  async boot() {
    applyTranslations(document);
    this.screens.show('loading');
    const bar = document.getElementById('load-bar');
    const label = document.getElementById('load-label');

    await Assets.preloadCore((progress, name) => {
      if (bar) bar.style.width = `${Math.round(progress * 100)}%`;
      if (label) label.textContent = name;
    });

    this.menu.open();
    this.loop(performance.now());
  }

  /** Fillon një ndeshje të re. */
  async startMatch(setup) {
    this.screens.show('loading');
    await Assets.preloadMatch(setup, (p) => {
      const bar = document.getElementById('load-bar');
      if (bar) bar.style.width = `${Math.round(p * 100)}%`;
    });
    this.game.start(setup);
    this.screens.hideAll();
    this.input.setEnabled(true);
    this.touch.setVisible(isTouchDevice());
  }

  pauseMatch() {
    this.game.pause();
    this.input.setEnabled(false);
    this.pause.show(this.game.info);
  }

  resumeMatch() {
    this.pause.hide();
    this.game.resume();
    this.input.setEnabled(true);
  }

  /** Kthehet në menunë kryesore. */
  quitToMenu() {
    this.game.state = GAME_STATE.BOOT;
    this.input.setEnabled(true);
    this.touch.setVisible(false);
    Audio.stopCrowd();
    this.menu.open();
  }

  /** Cikli kryesor: delta time i qëndrueshëm + render. */
  loop(now) {
    requestAnimationFrame((t) => this.loop(t));

    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;

    if (this.game.state !== GAME_STATE.BOOT) {
      this.game.update(dt);
      this.game.render(this.ctx);
    } else {
      this._renderIdleBackdrop();
    }

    this._updateFps(dt);
    this.input.endFrame();
    this.touch.endFrame();
  }

  /** Sfond i qetë kur jemi në menu (pa ndeshje aktive). */
  _renderIdleBackdrop() {
    const ctx = this.ctx;
    const g = ctx.createLinearGradient(0, 0, 0, WORLD.HEIGHT);
    g.addColorStop(0, '#0a1424');
    g.addColorStop(0.55, '#10233c');
    g.addColorStop(1, '#071019');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, WORLD.WIDTH, WORLD.HEIGHT);

    // Rrathë drite që lëvizin ngadalë.
    const time = performance.now() / 1000;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i++) {
      const x = WORLD.WIDTH * (0.15 + 0.18 * i) + Math.sin(time * 0.4 + i) * 90;
      const y = WORLD.HEIGHT * 0.5 + Math.cos(time * 0.3 + i * 1.7) * 180;
      const r = 240 + Math.sin(time * 0.6 + i) * 60;
      const glow = ctx.createRadialGradient(x, y, 10, x, y, r);
      glow.addColorStop(0, 'rgba(60,120,200,0.16)');
      glow.addColorStop(1, 'rgba(60,120,200,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    ctx.restore();
  }

  /** Numëruesi i FPS-ve. */
  _updateFps(dt) {
    if (!this.fpsEl) return;
    const show = Config.get('showFps');
    this.fpsEl.classList.toggle('hidden', !show);
    if (!show) return;
    this.fpsSamples.push(1 / Math.max(dt, 1e-4));
    if (this.fpsSamples.length > 30) this.fpsSamples.shift();
    const avg = this.fpsSamples.reduce((a, b) => a + b, 0) / this.fpsSamples.length;
    this.fpsEl.textContent = `${Math.round(avg)} FPS`;
  }
}

/** A është pajisje me prekje. */
function isTouchDevice() {
  return window.matchMedia('(pointer: coarse)').matches;
}

// Nisja e aplikacionit.
const app = new Application();
window.UHF = app;              // akses për debug në console
app.boot();
