/**
 * field/field.js
 * Fusha dhe sfondi: qielli, stadiumi me parallax, bari me teksturë,
 * vijat e fushës, zona e penalltisë, zona e portës dhe hijet.
 */

import { WORLD, GOAL } from '../constants.js';
import { Assets } from '../assets.js';
import { Weather } from './weather.js';
import { LAYER_WIDTH } from '../art/stadiumArt.js';
import { alpha } from '../art/artUtils.js';

/** Sa lart mbi vijën e tokës fillon bari i vizatuar. */
const GRASS_TOP = WORLD.GROUND_Y - 8;
const GRASS_HEIGHT = WORLD.HEIGHT - GRASS_TOP;

export class Field {
  /**
   * @param {object} stadium përkufizimi i stadiumit
   * @param {string} weatherType lloji i motit
   * @param {object} teamA ekipi i majtë
   * @param {object} teamB ekipi i djathtë
   */
  constructor(stadium, weatherType, teamA, teamB) {
    this.stadium = stadium;
    this.teamA = teamA;
    this.teamB = teamB;
    this.weather = new Weather(weatherType, stadium);
    this.layers = Assets.stadiumLayers(stadium.id, teamA.id, teamB.id);
    this.grass = Assets.grass(stadium.id, WORLD.WIDTH, 200);
    /** Zhvendosja e kamerës për efektin parallax. */
    this.cameraX = 0;
    this.time = 0;
  }

  /**
   * Përditëson motin dhe kamerën.
   * @param {number} dt
   * @param {number} focusX pozicioni horizontal i topit (ndjekje e butë)
   */
  update(dt, focusX = WORLD.WIDTH / 2) {
    this.time += dt;
    this.weather.update(dt);
    const target = (focusX - WORLD.WIDTH / 2) * 0.06;
    this.cameraX += (target - this.cameraX) * Math.min(1, dt * 3);
  }

  /** Sfondi: qielli, tribunat, banderolat. */
  renderBackground(ctx) {
    this.weather.renderSky(ctx);

    // Tribunat me parallax të butë.
    const farOffset = -(LAYER_WIDTH - WORLD.WIDTH) / 2 + this.cameraX * 0.35;
    ctx.drawImage(this.layers.far, farOffset, 8);

    // Banderolat pranë fushës — mjaft lart sa të mbeten pas kokave.
    const nearOffset = -(LAYER_WIDTH - WORLD.WIDTH) / 2 + this.cameraX * 0.8;
    ctx.drawImage(this.layers.near, nearOffset, WORLD.GROUND_Y - 196);

    this._renderPitchSurface(ctx);
    this._renderMarkings(ctx);
  }

  /** Bari me teksturë dhe hija e tribunave mbi të. */
  _renderPitchSurface(ctx) {
    ctx.drawImage(this.grass, 0, GRASS_TOP, WORLD.WIDTH, GRASS_HEIGHT);

    // Hija e tribunave që bie mbi bar.
    const g = ctx.createLinearGradient(0, GRASS_TOP, 0, GRASS_TOP + 120);
    g.addColorStop(0, 'rgba(0,0,0,0.45)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, GRASS_TOP, WORLD.WIDTH, 120);

    // Vinjeta anësore për fokus.
    const v = ctx.createLinearGradient(0, 0, WORLD.WIDTH, 0);
    v.addColorStop(0, 'rgba(0,0,0,0.22)');
    v.addColorStop(0.5, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(0,0,0,0.22)');
    ctx.fillStyle = v;
    ctx.fillRect(0, GRASS_TOP, WORLD.WIDTH, GRASS_HEIGHT);
  }

  /** Vijat e fushës në perspektivë anësore. */
  _renderMarkings(ctx) {
    const y0 = WORLD.GROUND_Y;
    const bottom = WORLD.HEIGHT - 6;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.72)';
    ctx.lineWidth = 4;

    // Vija anësore.
    ctx.beginPath();
    ctx.moveTo(0, y0 + 4);
    ctx.lineTo(WORLD.WIDTH, y0 + 4);
    ctx.stroke();

    // Vija e mesit.
    ctx.beginPath();
    ctx.moveTo(WORLD.WIDTH / 2, y0 + 4);
    ctx.lineTo(WORLD.WIDTH / 2, bottom);
    ctx.stroke();

    // Rrethi i qendrës (elipsë për perspektivë).
    ctx.beginPath();
    ctx.ellipse(WORLD.WIDTH / 2, y0 + 74, 168, 56, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(WORLD.WIDTH / 2, y0 + 74, 7, 4, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.fill();

    // Zonat e penalltisë dhe të portës për të dyja anët.
    this._penaltyArea(ctx, 'left', y0, bottom);
    this._penaltyArea(ctx, 'right', y0, bottom);

    ctx.restore();
  }

  /** Zona e penalltisë + zona e vogël + pika e penalltisë. */
  _penaltyArea(ctx, side, y0, bottom) {
    const dir = side === 'left' ? 1 : -1;
    const lineX = side === 'left' ? GOAL.WIDTH : WORLD.WIDTH - GOAL.WIDTH;
    const boxDepth = 360 * dir;
    const smallDepth = 150 * dir;

    // Vija e portës.
    ctx.beginPath();
    ctx.moveTo(lineX, y0 + 4);
    ctx.lineTo(lineX, bottom);
    ctx.stroke();

    // Zona e madhe.
    ctx.beginPath();
    ctx.moveTo(lineX + boxDepth, y0 + 26);
    ctx.lineTo(lineX + boxDepth, bottom - 22);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(lineX, y0 + 26);
    ctx.lineTo(lineX + boxDepth, y0 + 26);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(lineX, bottom - 22);
    ctx.lineTo(lineX + boxDepth, bottom - 22);
    ctx.stroke();

    // Zona e vogël.
    ctx.beginPath();
    ctx.moveTo(lineX + smallDepth, y0 + 58);
    ctx.lineTo(lineX + smallDepth, bottom - 54);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(lineX, y0 + 58);
    ctx.lineTo(lineX + smallDepth, y0 + 58);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(lineX, bottom - 54);
    ctx.lineTo(lineX + smallDepth, bottom - 54);
    ctx.stroke();

    // Pika e penalltisë.
    ctx.beginPath();
    ctx.ellipse(lineX + 240 * dir, y0 + 82, 6, 3.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fill();
  }

  /** Shtresa e përparme: grimcat e motit dhe ndriçimi. */
  renderForeground(ctx) {
    this.weather.renderParticles(ctx);
    this.weather.renderLighting(ctx);
  }

  /** Ngjyra e barit për grimcat (divots). */
  get grassColors() {
    return [this.stadium.grass.light, this.stadium.grass.dark];
  }

  /** Ndriçim shtesë kur shënohet gol (flash). */
  renderGoalFlash(ctx, intensity) {
    if (intensity <= 0) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = alpha('#ffffff', 0.35 * intensity);
    ctx.fillRect(0, 0, WORLD.WIDTH, WORLD.HEIGHT);
    ctx.restore();
  }
}
