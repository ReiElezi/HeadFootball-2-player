/**
 * players/playerRenderer.js
 * Vizatimi i lojtarit në stil HEAD SOCCER: KOKË shumë e madhe + ATLETE.
 * Pa trup, pa krahë, pa këmbë — vetëm një jakë e vogël fanelle nën mjekër
 * dhe atletja që godet topin. Pozicioni i atletes vjen nga `player.footPoint`,
 * pra ajo që shihet është saktësisht ajo që godet topin.
 */

import { PLAYER, WORLD } from '../constants.js';
import { darken, lighten, alpha, roundRect } from '../art/artUtils.js';
import { HEAD_ART } from '../art/characterArt.js';

const HEAD_CENTER_Y = -(PLAYER.TOTAL_HEIGHT - PLAYER.HEAD_RADIUS);

/** Hija e lojtarit mbi bar. */
export function renderPlayerShadow(ctx, player) {
  const airHeight = WORLD.GROUND_Y - player.position.y;
  const t = Math.max(0.15, 1 - airHeight / 520);
  ctx.save();
  ctx.globalAlpha = 0.38 * t;
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.ellipse(player.position.x, WORLD.GROUND_Y + 8, 62 * t, 16 * t, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Vizaton lojtarin: atletja, jaka, koka.
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} player
 * @param {HTMLCanvasElement} headImage koka e para-gjeneruar
 */
export function renderPlayer(ctx, player, headImage) {
  const pose = player.animator.pose;

  // Atletja vizatohet në koordinata bote (pozicioni vjen nga fizika).
  drawBoot(ctx, player);

  ctx.save();
  ctx.translate(player.position.x, player.position.y + pose.bodyY);
  ctx.scale(player.facing, 1);       // lojtari nuk kthen kurrë shpinën
  ctx.scale(1, pose.squash);
  ctx.rotate(pose.lean * 0.22);
  drawCollar(ctx, player);
  drawHead(ctx, headImage, pose);
  ctx.restore();

  if (player.superGlow > 0) renderSuperGlow(ctx, player);
}

/**
 * Jaka e fanellës nën mjekër — sinjalizon ekipin dhe numrin.
 * Vizatohet para kokës, kështu shihet vetëm një rrip i vogël.
 */
function drawCollar(ctx, player) {
  const kit = player.team.kit;
  const w = PLAYER.HEAD_RADIUS * 0.92;
  const h = 30;
  const y = -PLAYER.LEG_LENGTH - h + 22;

  ctx.save();
  roundRect(ctx, -w / 2, y, w, h, 10);
  ctx.clip();
  ctx.fillStyle = kit.base;
  ctx.fillRect(-w / 2, y, w, h);
  if (kit.style === 'stripes') {
    ctx.fillStyle = kit.trim;
    for (let i = 0; i < 4; i += 2) ctx.fillRect(-w / 2 + (i * w) / 4, y, w / 4, h);
  } else if (kit.style === 'halves') {
    ctx.fillStyle = kit.trim;
    ctx.fillRect(0, y, w / 2, h);
  } else {
    ctx.fillStyle = kit.trim;
    ctx.fillRect(-w / 2, y, w, 8);
  }
  ctx.restore();

  ctx.strokeStyle = darken(kit.base, 0.5);
  ctx.lineWidth = 3;
  roundRect(ctx, -w / 2, y, w, h, 10);
  ctx.stroke();
}

/**
 * ATLETJA — e vetmja pjesë poshtë kokës.
 * Ngjyrat vijnë nga ekipi; shkëlqimi dhe shiritat i japin pamje sportive.
 */
function drawBoot(ctx, player) {
  const foot = player.footPoint;
  const w = PLAYER.FOOT_WIDTH;
  const h = PLAYER.FOOT_HEIGHT;
  const base = player.team.colors.accent;
  const trim = player.team.colors.primary;

  ctx.save();
  ctx.translate(foot.x, foot.y);
  ctx.rotate(foot.angle);
  ctx.scale(player.facing, 1);

  // Trupi i atletes (maja përpara, thembra prapa).
  ctx.beginPath();
  ctx.moveTo(-w * 0.36, -h * 0.42);
  ctx.quadraticCurveTo(w * 0.10, -h * 0.62, w * 0.46, -h * 0.10);
  ctx.quadraticCurveTo(w * 0.66, h * 0.24, w * 0.40, h * 0.44);
  ctx.lineTo(-w * 0.34, h * 0.44);
  ctx.quadraticCurveTo(-w * 0.48, h * 0.10, -w * 0.36, -h * 0.42);
  ctx.closePath();
  ctx.fillStyle = base;
  ctx.fill();
  ctx.strokeStyle = darken(base, 0.5);
  ctx.lineWidth = 3;
  ctx.stroke();

  // Shiriti anësor.
  ctx.beginPath();
  ctx.moveTo(-w * 0.16, h * 0.30);
  ctx.quadraticCurveTo(w * 0.06, -h * 0.16, w * 0.30, -h * 0.02);
  ctx.lineWidth = 6;
  ctx.strokeStyle = trim;
  ctx.stroke();

  // Lidhësat.
  ctx.lineWidth = 2;
  ctx.strokeStyle = alpha('#ffffff', 0.75);
  for (let i = 0; i < 3; i++) {
    const x = -w * 0.14 + i * w * 0.14;
    ctx.beginPath();
    ctx.moveTo(x, -h * 0.30);
    ctx.lineTo(x + w * 0.06, -h * 0.08);
    ctx.stroke();
  }

  // Shollë e bardhë me kontur.
  ctx.beginPath();
  ctx.moveTo(-w * 0.36, h * 0.30);
  ctx.lineTo(w * 0.44, h * 0.26);
  ctx.quadraticCurveTo(w * 0.50, h * 0.52, w * 0.34, h * 0.52);
  ctx.lineTo(-w * 0.32, h * 0.52);
  ctx.closePath();
  ctx.fillStyle = lighten('#f4f6fa', 0);
  ctx.fill();
  ctx.strokeStyle = darken('#f4f6fa', 0.45);
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.restore();
}

/** Koka e madhe (imazh i para-gjeneruar). */
function drawHead(ctx, headImage, pose) {
  const scale = PLAYER.HEAD_RADIUS / HEAD_ART.RADIUS;
  const size = HEAD_ART.SIZE * scale;
  ctx.save();
  ctx.translate(0, HEAD_CENTER_Y);
  ctx.rotate(pose.headTilt);
  ctx.drawImage(headImage, -size / 2, -size / 2, size, size);
  ctx.restore();
}

/** Shkëlqim kur lojtari bën goditje speciale. */
function renderSuperGlow(ctx, player) {
  const t = player.superGlow;
  const cy = player.position.y + HEAD_CENTER_Y;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(player.position.x, cy, 10, player.position.x, cy, 170);
  g.addColorStop(0, alpha(player.character.special.color, 0.45 * t));
  g.addColorStop(1, alpha(player.character.special.color, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(player.position.x, cy, 170, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
