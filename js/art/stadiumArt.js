/**
 * art/stadiumArt.js
 * Ilustrimet ORIGJINALE të stadiumeve: tribuna, tifozë, flamuj, çati,
 * ekrane, kulla dritash dhe banderola. Gjenerohen si shtresa parallax.
 */

import { createSurface, makeRandom, seedFrom, darken, lighten, alpha, roundRect } from './artUtils.js';

/** Gjerësia e shtresave (më e madhe se ekrani → lëvizje parallax). */
export const LAYER_WIDTH = 2240;

/**
 * Ndërton shtresat e stadiumit.
 * @param {object} stadium përkufizim nga data/stadiums.js
 * @param {object} teamA ekipi i majtë (ngjyrat e tifozëve)
 * @param {object} teamB ekipi i djathtë
 * @returns {{far: HTMLCanvasElement, near: HTMLCanvasElement}}
 */
export function renderStadiumLayers(stadium, teamA, teamB) {
  return {
    far: renderFarLayer(stadium, teamA, teamB),
    near: renderNearLayer(stadium, teamA, teamB)
  };
}

/** Shtresa e largët: struktura, tribunat, tifozët, çatia, ekranet. */
function renderFarLayer(stadium, teamA, teamB) {
  const H = 900;
  const { canvas, ctx } = createSurface(LAYER_WIDTH, H);
  const p = stadium.palette;
  const rand = makeRandom(seedFrom(stadium.id));

  drawRoof(ctx, stadium, H);
  drawUpperDeck(ctx, p, H);
  drawCrowd(ctx, 96, 250, LAYER_WIDTH - 192, 176, teamA, teamB, rand, p);
  drawMidBand(ctx, p, H);
  drawLowerDeck(ctx, p, H);
  drawCrowd(ctx, 40, 520, LAYER_WIDTH - 80, 226, teamA, teamB, rand, p);
  drawScreens(ctx, stadium, H);
  drawFlags(ctx, stadium, teamA, teamB, rand);
  drawTowers(ctx, stadium, H);
  drawDepthShade(ctx, H);

  return canvas;
}

/** Çatia sipas tipit të stadiumit. */
function drawRoof(ctx, stadium, H) {
  const p = stadium.palette;
  const type = stadium.features.roof;
  ctx.save();
  if (type === 'bubble') {
    ctx.beginPath();
    ctx.moveTo(0, 260);
    ctx.quadraticCurveTo(LAYER_WIDTH / 2, -140, LAYER_WIDTH, 260);
    ctx.lineTo(LAYER_WIDTH, 190);
    ctx.quadraticCurveTo(LAYER_WIDTH / 2, -210, 0, 190);
    ctx.closePath();
    ctx.fillStyle = p.roof;
    ctx.fill();
  } else if (type === 'ring') {
    ctx.fillStyle = p.roof;
    roundRect(ctx, -20, 96, LAYER_WIDTH + 40, 96, 26);
    ctx.fill();
    ctx.fillStyle = alpha(p.accent, 0.55);
    ctx.fillRect(0, 176, LAYER_WIDTH, 12);
  } else if (type === 'flat') {
    ctx.fillStyle = p.roof;
    ctx.fillRect(0, 120, LAYER_WIDTH, 74);
    ctx.fillStyle = darken(p.roof, 0.25);
    ctx.fillRect(0, 186, LAYER_WIDTH, 14);
  } else { // open
    ctx.fillStyle = alpha(p.roof, 0.85);
    for (let x = 0; x < LAYER_WIDTH; x += 160) {
      ctx.fillRect(x, 150, 120, 44);
    }
  }
  // Trarët mbajtës.
  ctx.strokeStyle = alpha(darken(p.structure, 0.4), 0.6);
  ctx.lineWidth = 6;
  for (let x = 60; x < LAYER_WIDTH; x += 220) {
    ctx.beginPath();
    ctx.moveTo(x, 196);
    ctx.lineTo(x, 250);
    ctx.stroke();
  }
  ctx.restore();
}

/** Tribuna e sipërme. */
function drawUpperDeck(ctx, p, H) {
  ctx.fillStyle = p.deck;
  ctx.fillRect(0, 236, LAYER_WIDTH, 200);
  ctx.fillStyle = darken(p.deck, 0.22);
  ctx.fillRect(0, 236, LAYER_WIDTH, 16);
}

/** Brezi i mesëm me lozha dhe reklama. */
function drawMidBand(ctx, p, H) {
  ctx.fillStyle = p.structure;
  ctx.fillRect(0, 436, LAYER_WIDTH, 78);
  ctx.fillStyle = alpha('#0d1420', 0.55);
  for (let x = 24; x < LAYER_WIDTH; x += 132) {
    roundRect(ctx, x, 452, 96, 46, 8);
    ctx.fill();
  }
  ctx.fillStyle = alpha(p.accent, 0.35);
  ctx.fillRect(0, 506, LAYER_WIDTH, 8);
}

/** Tribuna e poshtme. */
function drawLowerDeck(ctx, p, H) {
  ctx.fillStyle = darken(p.deck, 0.08);
  ctx.fillRect(0, 514, LAYER_WIDTH, 246);
  ctx.fillStyle = darken(p.structure, 0.35);
  ctx.fillRect(0, 748, LAYER_WIDTH, 22);
}

/**
 * Tifozët: pika të vogla me ngjyrat e ekipeve (majtas ekipi A, djathtas B),
 * me rreshta perspektivë dhe variacion tonesh lëkure.
 */
function drawCrowd(ctx, x0, y0, w, h, teamA, teamB, rand, palette) {
  const rows = Math.floor(h / 22);
  const skins = ['#e8b48a', '#c98b5e', '#8a5a34', '#f0cfa8', '#6f4425'];
  for (let row = 0; row < rows; row++) {
    const y = y0 + row * 22 + 8;
    const step = 17 + row * 0.3;
    for (let x = x0; x < x0 + w; x += step) {
      const leftSide = x < LAYER_WIDTH / 2;
      const team = leftSide ? teamA : teamB;
      const roll = rand();
      let color;
      if (roll < 0.52) color = team.colors.primary;
      else if (roll < 0.72) color = team.colors.secondary;
      else if (roll < 0.84) color = palette.seatA;
      else color = team.colors.accent;

      const jitter = (rand() - 0.5) * 6;
      // Trupi.
      ctx.fillStyle = alpha(color, 0.92);
      ctx.fillRect(x + jitter, y + 4, 11, 12);
      // Koka.
      ctx.fillStyle = skins[(row + Math.round(x)) % skins.length];
      ctx.beginPath();
      ctx.arc(x + jitter + 5.5, y + 2, 4.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Hije mbi turmë për thellësi.
  const g = ctx.createLinearGradient(0, y0, 0, y0 + h);
  g.addColorStop(0, 'rgba(0,0,0,0.32)');
  g.addColorStop(1, 'rgba(0,0,0,0.05)');
  ctx.fillStyle = g;
  ctx.fillRect(x0, y0, w, h);
}

/** Ekranet gjigante. */
function drawScreens(ctx, stadium, H) {
  const count = stadium.features.screens;
  const p = stadium.palette;
  for (let i = 0; i < count; i++) {
    const x = ((i + 1) / (count + 1)) * LAYER_WIDTH - 120;
    ctx.fillStyle = '#0a0d14';
    roundRect(ctx, x, 244, 240, 132, 10);
    ctx.fill();
    ctx.strokeStyle = darken(p.structure, 0.3);
    ctx.lineWidth = 8;
    ctx.stroke();
    // Përmbajtja e ekranit (bare drite).
    const g = ctx.createLinearGradient(x, 244, x + 240, 376);
    g.addColorStop(0, alpha(p.accent, 0.8));
    g.addColorStop(0.5, alpha('#ffffff', 0.35));
    g.addColorStop(1, alpha(p.accent, 0.6));
    ctx.fillStyle = g;
    ctx.fillRect(x + 10, 254, 220, 112);
  }
}

/** Flamujt e tifozëve mbi tribuna. */
function drawFlags(ctx, stadium, teamA, teamB, rand) {
  const count = stadium.features.flags;
  for (let i = 0; i < count; i++) {
    const x = 80 + (i / count) * (LAYER_WIDTH - 160) + rand() * 30;
    const team = x < LAYER_WIDTH / 2 ? teamA : teamB;
    const y = 470 + rand() * 240;
    const w = 62 + rand() * 34;
    const h = 38 + rand() * 16;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((rand() - 0.5) * 0.32);
    ctx.fillStyle = alpha(team.colors.primary, 0.92);
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = alpha(team.colors.secondary, 0.92);
    ctx.fillRect(0, h * 0.42, w, h * 0.28);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, w, h);
    ctx.restore();
  }
}

/** Kullat e reflektorëve. */
function drawTowers(ctx, stadium, H) {
  const count = stadium.features.towers;
  if (!count) return;
  const p = stadium.palette;
  for (let i = 0; i < count; i++) {
    const x = 130 + (i / Math.max(1, count - 1)) * (LAYER_WIDTH - 260);
    ctx.save();
    ctx.strokeStyle = darken(p.structure, 0.35);
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(x, 240);
    ctx.lineTo(x, 40);
    ctx.stroke();
    ctx.fillStyle = '#2a3040';
    roundRect(ctx, x - 62, 0, 124, 52, 8);
    ctx.fill();
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 5; c++) {
        ctx.fillStyle = lighten('#ffffff', 0);
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.arc(x - 48 + c * 24, 14 + r * 24, 8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
}

/** Hije e përgjithshme për thellësi. */
function drawDepthShade(ctx, H) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(0,0,0,0.22)');
  g.addColorStop(0.65, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.30)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, LAYER_WIDTH, H);
}

/**
 * Shtresa e afërt: parapeti, banderolat LED dhe brezi i barit pas fushës.
 * Banderolat qëndrojnë PAS kokave të lojtarëve, kurrë mbi këmbët e tyre.
 */
function renderNearLayer(stadium, teamA, teamB) {
  const H = 230;
  const { canvas, ctx } = createSurface(LAYER_WIDTH, H);
  const p = stadium.palette;

  // Parapeti.
  ctx.fillStyle = darken(p.structure, 0.45);
  ctx.fillRect(0, 0, LAYER_WIDTH, 30);

  // Banderolat LED me ngjyrat e ekipeve.
  const boardW = 280;
  for (let i = 0, x = 0; x < LAYER_WIDTH; i++, x += boardW) {
    const team = x < LAYER_WIDTH / 2 ? teamA : teamB;
    const base = i % 2 ? team.colors.primary : darken(team.colors.secondary, 0.1);
    ctx.fillStyle = base;
    ctx.fillRect(x, 30, boardW - 4, 62);
    ctx.fillStyle = alpha('#ffffff', 0.18);
    ctx.fillRect(x, 30, boardW - 4, 16);
    ctx.save();
    ctx.font = 'bold 30px "Rajdhani", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = alpha(team.colors.accent, 0.95);
    ctx.fillText(i % 2 ? 'ULTIMATE HEAD FOOTBALL' : team.name.toUpperCase(), x + boardW / 2, 62);
    ctx.restore();
  }

  // Brezi i barit pas fushës (mbush hapësirën deri te vija e lojës).
  ctx.fillStyle = darken(stadium.grass.dark, 0.28);
  ctx.fillRect(0, 92, LAYER_WIDTH, H - 92);
  ctx.fillStyle = alpha(stadium.grass.dark, 0.5);
  ctx.fillRect(0, 118, LAYER_WIDTH, H - 118);

  // Hije nën banderola.
  const g = ctx.createLinearGradient(0, 92, 0, 168);
  g.addColorStop(0, 'rgba(0,0,0,0.55)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 92, LAYER_WIDTH, 76);

  return canvas;
}
