/**
 * art/logoArt.js
 * Stema (logo) ORIGJINALE për çdo ekip. Format janë abstrakte dhe të
 * gjeneruara me kod — asnjë stemë zyrtare nuk riprodhohet.
 */

import { createSurface, darken, lighten } from './artUtils.js';

/**
 * Gjeneron stemën e një ekipi.
 * @param {object} team objekt ekipi nga data/teams.js
 * @param {number} size përmasa e canvas-it
 */
export function renderCrest(team, size = 200) {
  const { canvas, ctx } = createSurface(size, size);
  const crest = team.crest;
  const cx = size / 2, cy = size / 2;

  ctx.save();
  drawCrestShape(ctx, crest.shape, cx, cy, size * 0.42);
  ctx.fillStyle = crest.bg;
  ctx.fill();
  ctx.strokeStyle = darken(crest.bg, 0.45);
  ctx.lineWidth = size * 0.035;
  ctx.stroke();
  ctx.clip();

  // Shkëlqim diagonal.
  const g = ctx.createLinearGradient(0, 0, size, size);
  g.addColorStop(0, 'rgba(255,255,255,0.22)');
  g.addColorStop(0.5, 'rgba(255,255,255,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.25)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  drawSymbol(ctx, crest.symbol, cx, cy, size * 0.26, crest.fg);
  ctx.restore();

  // Inicialet poshtë.
  ctx.save();
  ctx.font = `bold ${Math.round(size * 0.14)}px "Rajdhani", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = size * 0.02;
  ctx.strokeStyle = darken(crest.bg, 0.6);
  ctx.fillStyle = lighten(crest.fg, 0.2);
  ctx.strokeText(team.short, cx, cy + size * 0.28);
  ctx.fillText(team.short, cx, cy + size * 0.28);
  ctx.restore();

  return canvas;
}

/** Format bazë të stemës. */
function drawCrestShape(ctx, shape, cx, cy, r) {
  ctx.beginPath();
  if (shape === 'circle') {
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
  } else { // shield
    ctx.moveTo(cx - r, cy - r * 0.95);
    ctx.lineTo(cx + r, cy - r * 0.95);
    ctx.lineTo(cx + r, cy + r * 0.15);
    ctx.quadraticCurveTo(cx + r * 0.9, cy + r * 0.9, cx, cy + r * 1.15);
    ctx.quadraticCurveTo(cx - r * 0.9, cy + r * 0.9, cx - r, cy + r * 0.15);
    ctx.closePath();
  }
}

/** Simbolet abstrakte brenda stemës. */
function drawSymbol(ctx, symbol, cx, cy, s, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = s * 0.22;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  cy -= s * 0.15;

  switch (symbol) {
    case 'trident':
      ctx.beginPath();
      ctx.moveTo(cx, cy - s); ctx.lineTo(cx, cy + s);
      ctx.moveTo(cx - s * 0.7, cy - s * 0.4); ctx.lineTo(cx - s * 0.7, cy + s * 0.2);
      ctx.moveTo(cx + s * 0.7, cy - s * 0.4); ctx.lineTo(cx + s * 0.7, cy + s * 0.2);
      ctx.moveTo(cx - s * 0.7, cy + s * 0.2); ctx.lineTo(cx + s * 0.7, cy + s * 0.2);
      ctx.stroke();
      break;
    case 'serpent':
      ctx.beginPath();
      ctx.moveTo(cx - s, cy + s * 0.6);
      ctx.quadraticCurveTo(cx - s * 0.2, cy - s * 1.1, cx + s * 0.5, cy);
      ctx.quadraticCurveTo(cx + s * 1.0, cy + s * 0.6, cx + s * 0.2, cy + s * 0.8);
      ctx.stroke();
      break;
    case 'crown':
      ctx.beginPath();
      ctx.moveTo(cx - s, cy + s * 0.6); ctx.lineTo(cx - s * 0.8, cy - s * 0.6);
      ctx.lineTo(cx - s * 0.3, cy + s * 0.05); ctx.lineTo(cx, cy - s * 0.9);
      ctx.lineTo(cx + s * 0.3, cy + s * 0.05); ctx.lineTo(cx + s * 0.8, cy - s * 0.6);
      ctx.lineTo(cx + s, cy + s * 0.6); ctx.closePath();
      ctx.fill();
      break;
    case 'cross':
      ctx.fillRect(cx - s * 0.22, cy - s, s * 0.44, s * 2);
      ctx.fillRect(cx - s, cy - s * 0.22, s * 2, s * 0.44);
      break;
    case 'diamond':
      ctx.beginPath();
      ctx.moveTo(cx, cy - s); ctx.lineTo(cx + s * 0.8, cy);
      ctx.lineTo(cx, cy + s); ctx.lineTo(cx - s * 0.8, cy);
      ctx.closePath(); ctx.fill();
      break;
    case 'tower':
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.9, cy + s); ctx.lineTo(cx - s * 0.25, cy - s);
      ctx.lineTo(cx + s * 0.25, cy - s); ctx.lineTo(cx + s * 0.9, cy + s);
      ctx.closePath(); ctx.fill();
      break;
    case 'eagle':
      ctx.beginPath();
      ctx.moveTo(cx, cy - s * 0.5);
      ctx.quadraticCurveTo(cx - s * 0.9, cy - s * 0.9, cx - s * 1.1, cy + s * 0.2);
      ctx.quadraticCurveTo(cx - s * 0.5, cy, cx, cy + s);
      ctx.quadraticCurveTo(cx + s * 0.5, cy, cx + s * 1.1, cy + s * 0.2);
      ctx.quadraticCurveTo(cx + s * 0.9, cy - s * 0.9, cx, cy - s * 0.5);
      ctx.fill();
      break;
    case 'cannon':
      ctx.fillRect(cx - s, cy - s * 0.2, s * 1.7, s * 0.5);
      ctx.beginPath();
      ctx.arc(cx - s * 0.9, cy + s * 0.35, s * 0.35, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'lion':
      ctx.beginPath();
      ctx.arc(cx, cy, s * 0.72, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * s * 0.85, cy + Math.sin(a) * s * 0.85, s * 0.22, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    case 'sun':
      ctx.beginPath();
      ctx.arc(cx, cy, s * 0.55, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * s * 0.65, cy + Math.sin(a) * s * 0.65);
        ctx.lineTo(cx + Math.cos(a) * s * 1.05, cy + Math.sin(a) * s * 1.05);
        ctx.lineWidth = s * 0.14;
        ctx.stroke();
      }
      break;
    default: // star
      drawStar(ctx, cx, cy, 5, s, s * 0.45);
      ctx.fill();
      break;
  }
  ctx.restore();
}

/** Yll me n maja. */
function drawStar(ctx, cx, cy, points, outer, inner) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.closePath();
}
