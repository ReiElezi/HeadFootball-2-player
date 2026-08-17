/**
 * field/grass.js
 * Gjenerimi procedural i barit: rripa kositjeje, fije bari, njolla, tekstura.
 */

import { createSurface, makeRandom, seedFrom, darken, lighten, alpha, addNoise } from '../art/artUtils.js';

/**
 * Krijon teksturën e plotë të barit për një stadium.
 * @param {object} stadium përkufizimi i stadiumit
 * @param {number} width gjerësia e fushës
 * @param {number} height lartësia e sipërfaqes së barit
 * @returns {HTMLCanvasElement}
 */
export function createGrassTexture(stadium, width, height) {
  const { canvas, ctx } = createSurface(width, height);
  const g = stadium.grass;
  const rand = makeRandom(seedFrom(stadium.id + 'grass'));

  // Rripat e kositjes.
  const stripeW = width / g.stripes;
  for (let i = 0; i < g.stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? g.light : g.dark;
    ctx.fillRect(i * stripeW, 0, stripeW + 1, height);
  }

  // Gradient thellësie (larg = më e errët).
  const depth = ctx.createLinearGradient(0, 0, 0, height);
  depth.addColorStop(0, 'rgba(0,0,0,0.28)');
  depth.addColorStop(0.35, 'rgba(0,0,0,0.05)');
  depth.addColorStop(1, 'rgba(0,0,0,0.22)');
  ctx.fillStyle = depth;
  ctx.fillRect(0, 0, width, height);

  drawBlades(ctx, width, height, g, rand);
  drawPatches(ctx, width, height, g, rand);
  addNoise(ctx, 0, 0, width, height, 7, 3);

  return canvas;
}

/** Fije bari të imëta për teksturë realiste. */
function drawBlades(ctx, width, height, g, rand) {
  ctx.save();
  ctx.lineWidth = 1;
  const count = Math.floor(width * height / 420);
  for (let i = 0; i < count; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const len = 3 + rand() * 7;
    const tone = rand();
    ctx.strokeStyle = alpha(tone > 0.5 ? lighten(g.light, 0.22) : darken(g.dark, 0.18), 0.35);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rand() - 0.5) * 3, y - len);
    ctx.stroke();
  }
  ctx.restore();
}

/** Njolla të lehta konsumimi (zona e portës, qendra). */
function drawPatches(ctx, width, height, g, rand) {
  ctx.save();
  for (let i = 0; i < 26; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const rx = 40 + rand() * 130;
    const ry = 12 + rand() * 40;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = alpha(rand() > 0.5 ? lighten(g.light, 0.12) : darken(g.dark, 0.12), 0.12);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Krijon një copëz bari (divot) për efekte grimcash kur goditet toka.
 * @returns {{color:string}}
 */
export function grassParticleColor(stadium) {
  return Math.random() > 0.5 ? stadium.grass.light : stadium.grass.dark;
}
