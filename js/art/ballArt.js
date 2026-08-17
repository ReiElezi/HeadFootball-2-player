/**
 * art/ballArt.js
 * Teksturat ORIGJINALE të topave. Tekstura vizatohet e rrotullueshme
 * (pa hije), ndërsa shkëlqimi dhe hija shtohen në kohë reale nga Ball.render,
 * që rrotullimi të duket realist.
 */

import { createSurface, darken, lighten, makeRandom } from './artUtils.js';

export const BALL_ART_SIZE = 160;
const R = BALL_ART_SIZE / 2;

/**
 * Gjeneron teksturën e një topi.
 * @param {object} ballDef përkufizimi nga data/balls.js
 * @returns {HTMLCanvasElement}
 */
export function renderBallTexture(ballDef) {
  const { canvas, ctx } = createSurface(BALL_ART_SIZE, BALL_ART_SIZE);
  const art = ballDef.art;

  ctx.save();
  ctx.beginPath();
  ctx.arc(R, R, R - 2, 0, Math.PI * 2);
  ctx.fillStyle = art.base;
  ctx.fill();
  ctx.clip();

  switch (art.pattern) {
    case 'classic': drawClassicPanels(ctx, art); break;
    case 'flame': drawFlames(ctx, art); break;
    case 'ice': drawIceShards(ctx, art); break;
    case 'street': drawStreetPanels(ctx, art); break;
    case 'stars': drawStars(ctx, art); break;
    default: drawClassicPanels(ctx, art); break;
  }

  // Qepjet e paneleve.
  ctx.globalAlpha = 0.25;
  ctx.strokeStyle = darken(art.base, 0.5);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(R, R, R * 0.62, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Kontur i jashtëm.
  ctx.beginPath();
  ctx.arc(R, R, R - 2, 0, Math.PI * 2);
  ctx.strokeStyle = darken(art.mark, 0.2);
  ctx.lineWidth = 3;
  ctx.stroke();

  return canvas;
}

/** Pesëkëndësha klasikë. */
function drawClassicPanels(ctx, art) {
  ctx.fillStyle = art.mark;
  drawPolygon(ctx, R, R, R * 0.34, 5, -Math.PI / 2);
  ctx.fill();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    const x = R + Math.cos(a) * R * 0.74;
    const y = R + Math.sin(a) * R * 0.74;
    drawPolygon(ctx, x, y, R * 0.26, 5, a + Math.PI / 2);
    ctx.fill();
  }
}

/** Flakë stilizuar. */
function drawFlames(ctx, art) {
  const rand = makeRandom(21);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const len = R * (0.55 + rand() * 0.45);
    ctx.beginPath();
    ctx.moveTo(R + Math.cos(a) * R * 0.15, R + Math.sin(a) * R * 0.15);
    ctx.quadraticCurveTo(
      R + Math.cos(a + 0.5) * len * 0.8, R + Math.sin(a + 0.5) * len * 0.8,
      R + Math.cos(a) * len, R + Math.sin(a) * len
    );
    ctx.quadraticCurveTo(
      R + Math.cos(a - 0.5) * len * 0.8, R + Math.sin(a - 0.5) * len * 0.8,
      R, R
    );
    ctx.fillStyle = i % 2 ? art.mark : darken(art.base, 0.28);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(R, R, R * 0.22, 0, Math.PI * 2);
  ctx.fillStyle = art.shine;
  ctx.fill();
}

/** Copëza akulli. */
function drawIceShards(ctx, art) {
  const rand = makeRandom(44);
  for (let i = 0; i < 14; i++) {
    const a = rand() * Math.PI * 2;
    const d = rand() * R * 0.85;
    const s = R * (0.10 + rand() * 0.20);
    ctx.beginPath();
    const x = R + Math.cos(a) * d, y = R + Math.sin(a) * d;
    ctx.moveTo(x, y - s);
    ctx.lineTo(x + s * 0.7, y);
    ctx.lineTo(x, y + s);
    ctx.lineTo(x - s * 0.7, y);
    ctx.closePath();
    ctx.fillStyle = i % 3 === 0 ? art.mark : lighten(art.base, 0.35);
    ctx.globalAlpha = 0.75;
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** Panele rruge (gjashtë-sektorë). */
function drawStreetPanels(ctx, art) {
  for (let i = 0; i < 6; i++) {
    const a0 = (i / 6) * Math.PI * 2;
    const a1 = ((i + 1) / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(R, R);
    ctx.arc(R, R, R, a0, a1);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? art.mark : art.base;
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(R, R, R * 0.28, 0, Math.PI * 2);
  ctx.fillStyle = art.shine;
  ctx.fill();
}

/** Yje (stil Champions). */
function drawStars(ctx, art) {
  ctx.fillStyle = art.mark;
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const x = R + Math.cos(a) * R * 0.58;
    const y = R + Math.sin(a) * R * 0.58;
    star(ctx, x, y, R * 0.22, R * 0.10);
    ctx.fill();
  }
  star(ctx, R, R, R * 0.26, R * 0.12);
  ctx.fill();
}

function drawPolygon(ctx, cx, cy, r, sides, rot = 0) {
  ctx.beginPath();
  for (let i = 0; i < sides; i++) {
    const a = rot + (i / sides) * Math.PI * 2;
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function star(ctx, cx, cy, outer, inner) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.closePath();
}
