/**
 * art/kitArt.js
 * Fanellat ORIGJINALE të ekipeve: modele (solid, stripes, halves, band,
 * sleeves) vizatohen proceduralisht mbi trupin e lojtarit dhe në menu.
 */

import { createSurface, darken, lighten, roundRect } from './artUtils.js';

/**
 * Vizaton modelin e fanellës brenda një drejtkëndëshi (me clip të gatshëm).
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} kit {style, base, trim, shorts}
 */
export function paintKitPattern(ctx, kit, x, y, w, h) {
  ctx.fillStyle = kit.base;
  ctx.fillRect(x, y, w, h);

  switch (kit.style) {
    case 'stripes': {
      const stripeW = w / 6;
      ctx.fillStyle = kit.trim;
      for (let i = 0; i < 6; i += 2) ctx.fillRect(x + i * stripeW, y, stripeW, h);
      break;
    }
    case 'halves':
      ctx.fillStyle = kit.trim;
      ctx.fillRect(x + w / 2, y, w / 2, h);
      break;
    case 'band':
      ctx.fillStyle = kit.trim;
      ctx.fillRect(x, y + h * 0.34, w, h * 0.22);
      break;
    case 'sleeves':
      ctx.fillStyle = kit.trim;
      ctx.fillRect(x, y, w * 0.16, h);
      ctx.fillRect(x + w * 0.84, y, w * 0.16, h);
      break;
    default:
      break;
  }

  // Jaka dhe hijezimi vertikal.
  ctx.fillStyle = darken(kit.trim, 0.1);
  ctx.fillRect(x, y, w, h * 0.10);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, 'rgba(255,255,255,0.16)');
  g.addColorStop(0.5, 'rgba(255,255,255,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.26)');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

/**
 * Vizaton fanellën e plotë (bust) — përdoret në ekranet e zgjedhjes.
 * @returns {HTMLCanvasElement}
 */
export function renderJersey(team, number = 10, size = 220) {
  const { canvas, ctx } = createSurface(size, size);
  const kit = team.kit;
  const w = size * 0.62, h = size * 0.66;
  const x = (size - w) / 2, y = size * 0.20;

  // Mëngët.
  ctx.save();
  ctx.fillStyle = kit.trim;
  roundRect(ctx, x - size * 0.14, y + size * 0.02, size * 0.18, size * 0.26, size * 0.05);
  ctx.fill();
  roundRect(ctx, x + w - size * 0.04, y + size * 0.02, size * 0.18, size * 0.26, size * 0.05);
  ctx.fill();
  ctx.restore();

  // Trupi i fanellës.
  ctx.save();
  roundRect(ctx, x, y, w, h, size * 0.07);
  ctx.clip();
  paintKitPattern(ctx, kit, x, y, w, h);
  ctx.restore();

  // Kontur.
  ctx.strokeStyle = darken(kit.base, 0.45);
  ctx.lineWidth = Math.max(2, size * 0.012);
  roundRect(ctx, x, y, w, h, size * 0.07);
  ctx.stroke();

  // Numri.
  ctx.save();
  ctx.font = `bold ${Math.round(size * 0.30)}px "Rajdhani", Impact, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(3, size * 0.018);
  ctx.strokeStyle = darken(kit.base, 0.5);
  ctx.fillStyle = lighten(kit.trim, 0.25);
  ctx.strokeText(String(number), size / 2, y + h * 0.55);
  ctx.fillText(String(number), size / 2, y + h * 0.55);
  ctx.restore();

  return canvas;
}

/** Ngjyra e këpucëve sipas ekipit (aksent). */
export function bootColor(team) {
  return team.colors.accent;
}
