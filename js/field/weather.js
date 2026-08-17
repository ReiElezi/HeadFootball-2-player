/**
 * field/weather.js
 * Sistemi i motit: qielli, retë, shiu, bora, era, nata me reflektorë.
 * Grimcat përdorin object pooling — pa alokime gjatë lojës.
 */

import { WORLD } from '../constants.js';
import { WEATHER_MODIFIERS } from '../config.js';
import { alpha, makeRandom } from '../art/artUtils.js';

const MAX_PARTICLES = 420;

export class Weather {
  /**
   * @param {string} type 'sunny'|'cloudy'|'night'|'rain'|'snow'|'wind'
   * @param {object} stadium përkufizimi i stadiumit (paleta e qiellit)
   */
  constructor(type, stadium) {
    this.type = type;
    this.stadium = stadium;
    this.mods = WEATHER_MODIFIERS[type] || WEATHER_MODIFIERS.sunny;
    this.time = 0;
    this.rand = makeRandom(1337);
    this.pool = [];
    this.clouds = [];
    this._initParticles();
    this._initClouds();
  }

  /** Krijon pool-in e grimcave një herë të vetme. */
  _initParticles() {
    const count = this.type === 'rain' ? MAX_PARTICLES
      : this.type === 'snow' ? Math.floor(MAX_PARTICLES * 0.6) : 0;
    for (let i = 0; i < count; i++) {
      this.pool.push(this._spawn({}, true));
    }
  }

  /** Rivendos një grimcë (rikthim në pool). */
  _spawn(p = {}, initial = false) {
    p.x = this.rand() * WORLD.WIDTH;
    p.y = initial ? this.rand() * WORLD.GROUND_Y : -20;
    if (this.type === 'rain') {
      p.vy = 1250 + this.rand() * 520;
      p.vx = this.mods.wind * 3 + this.rand() * 40;
      p.len = 16 + this.rand() * 20;
      p.alpha = 0.25 + this.rand() * 0.35;
    } else {
      p.vy = 90 + this.rand() * 110;
      p.vx = (this.rand() - 0.5) * 60 + this.mods.wind * 1.4;
      p.size = 2 + this.rand() * 4.5;
      p.alpha = 0.5 + this.rand() * 0.5;
      p.phase = this.rand() * Math.PI * 2;
    }
    return p;
  }

  /** Retë me parallax. */
  _initClouds() {
    const count = this.type === 'sunny' ? 4 : this.type === 'night' ? 3 : 8;
    for (let i = 0; i < count; i++) {
      this.clouds.push({
        x: this.rand() * WORLD.WIDTH * 1.3,
        y: 60 + this.rand() * 240,
        scale: 0.6 + this.rand() * 1.3,
        speed: 6 + this.rand() * 16,
        alpha: 0.18 + this.rand() * 0.32
      });
    }
  }

  /** Përditëson grimcat dhe retë. */
  update(dt) {
    this.time += dt;
    const gust = 1 + Math.sin(this.time * 0.7) * 0.35;

    for (const p of this.pool) {
      p.x += p.vx * gust * dt;
      p.y += p.vy * dt;
      if (this.type === 'snow') p.x += Math.sin(this.time * 1.6 + p.phase) * 22 * dt;
      if (p.y > WORLD.GROUND_Y || p.x < -60 || p.x > WORLD.WIDTH + 60) this._spawn(p);
    }

    for (const c of this.clouds) {
      c.x += (c.speed + this.mods.wind * 0.35) * dt;
      if (c.x > WORLD.WIDTH + 400) c.x = -400;
    }
  }

  /** Qielli dhe retë — shtresa më e thellë. */
  renderSky(ctx) {
    const [top, bottom] = this.stadium.palette.sky;
    const nightTop = '#0a1020', nightBottom = '#1b2740';
    const isNight = this.type === 'night';
    const g = ctx.createLinearGradient(0, 0, 0, WORLD.GROUND_Y);
    g.addColorStop(0, isNight ? nightTop : top);
    g.addColorStop(1, isNight ? nightBottom : bottom);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, WORLD.WIDTH, WORLD.GROUND_Y);

    if (isNight) this._renderStars(ctx);
    this._renderClouds(ctx, isNight);
    if (this.type === 'sunny') this._renderSun(ctx);
  }

  _renderStars(ctx) {
    const rand = makeRandom(99);
    ctx.save();
    for (let i = 0; i < 90; i++) {
      const x = rand() * WORLD.WIDTH;
      const y = rand() * 420;
      const tw = 0.5 + 0.5 * Math.sin(this.time * 2 + i);
      ctx.fillStyle = alpha('#ffffff', 0.35 + tw * 0.45);
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.restore();
  }

  _renderSun(ctx) {
    const x = WORLD.WIDTH * 0.78, y = 150;
    const g = ctx.createRadialGradient(x, y, 10, x, y, 260);
    g.addColorStop(0, 'rgba(255,246,200,0.95)');
    g.addColorStop(0.25, 'rgba(255,232,150,0.35)');
    g.addColorStop(1, 'rgba(255,232,150,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 280, y - 280, 560, 560);
  }

  _renderClouds(ctx, isNight) {
    ctx.save();
    for (const c of this.clouds) {
      ctx.globalAlpha = c.alpha * (isNight ? 0.5 : 1);
      ctx.fillStyle = isNight ? '#4a5570' : '#ffffff';
      const s = c.scale;
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, 120 * s, 42 * s, 0, 0, Math.PI * 2);
      ctx.ellipse(c.x + 80 * s, c.y + 12 * s, 90 * s, 34 * s, 0, 0, Math.PI * 2);
      ctx.ellipse(c.x - 90 * s, c.y + 14 * s, 78 * s, 30 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  /** Grimcat e motit — mbi fushë, nën HUD. */
  renderParticles(ctx) {
    if (!this.pool.length) return;
    ctx.save();
    if (this.type === 'rain') {
      ctx.strokeStyle = 'rgba(190,220,255,0.75)';
      ctx.lineWidth = 2;
      for (const p of this.pool) {
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 0.012, p.y - p.len);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = '#ffffff';
      for (const p of this.pool) {
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  /** Shtresa e ndriçimit: errësim nate, reflektorë, mjegull shiu. */
  renderLighting(ctx) {
    const light = this.mods.light;
    if (light < 1) {
      ctx.save();
      ctx.fillStyle = alpha('#0a1428', (1 - light) * 0.75);
      ctx.fillRect(0, 0, WORLD.WIDTH, WORLD.HEIGHT);
      ctx.restore();
    }

    if (this.type === 'night') this._renderFloodlights(ctx);

    if (this.type === 'rain' || this.type === 'snow') {
      ctx.save();
      ctx.globalCompositeOperation = 'overlay';
      ctx.fillStyle = alpha(this.type === 'rain' ? '#3a5a8a' : '#cfe4ff', 0.16);
      ctx.fillRect(0, 0, WORLD.WIDTH, WORLD.HEIGHT);
      ctx.restore();
    }

    // Era: vija të holla horizontale që lëvizin.
    if (this.type === 'wind') this._renderWindStreaks(ctx);
  }

  /** Konet e dritës nga reflektorët. */
  _renderFloodlights(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) {
      const x = 240 + i * 480;
      const g = ctx.createRadialGradient(x, 40, 20, x, WORLD.GROUND_Y, 700);
      g.addColorStop(0, 'rgba(255,250,220,0.28)');
      g.addColorStop(1, 'rgba(255,250,220,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x - 60, 30);
      ctx.lineTo(x + 60, 30);
      ctx.lineTo(x + 520, WORLD.GROUND_Y + 60);
      ctx.lineTo(x - 520, WORLD.GROUND_Y + 60);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  /** Vija ere. */
  _renderWindStreaks(ctx) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 14; i++) {
      const y = 120 + i * 58;
      const offset = (this.time * 320 + i * 210) % (WORLD.WIDTH + 400) - 200;
      ctx.beginPath();
      ctx.moveTo(offset, y);
      ctx.lineTo(offset + 160 + (i % 3) * 60, y);
      ctx.stroke();
    }
    ctx.restore();
  }
}
