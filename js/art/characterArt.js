/**
 * art/characterArt.js
 * Gjeneron proceduralisht kokat e mëdha (stil Head Soccer) në pamje anësore.
 * Të gjitha fytyrat janë vizatime origjinale nga forma gjeometrike —
 * asnjë fytyrë reale nuk kopjohet.
 *
 * Koka vizatohet gjithmonë e kthyer DJATHTAS; për lojtarin 2 pasqyrohet.
 */

import { createSurface, darken, lighten, alpha, roundRect } from './artUtils.js';

/** Përmasat e canvas-it të artit të kokës. */
export const HEAD_ART = Object.freeze({ SIZE: 320, RADIUS: 120 });

/** Shprehjet e mundshme të fytyrës. */
export const EXPRESSION = Object.freeze({
  NORMAL: 'normal', HAPPY: 'happy', SAD: 'sad', ANGRY: 'angry', SHOCK: 'shock'
});

/**
 * Vizaton një kokë të plotë dhe kthen canvas-in.
 * @param {object} look parametrat e pamjes nga data/characters.js
 * @param {string} expression shprehja e fytyrës
 */
export function renderHead(look, expression = EXPRESSION.NORMAL) {
  const { canvas, ctx } = createSurface(HEAD_ART.SIZE, HEAD_ART.SIZE);
  const cx = HEAD_ART.SIZE / 2;
  const cy = HEAD_ART.SIZE / 2;
  const r = HEAD_ART.RADIUS;

  drawNeck(ctx, cx, cy, r, look);
  drawSkull(ctx, cx, cy, r, look);
  drawEar(ctx, cx, cy, r, look);
  drawHair(ctx, cx, cy, r, look);
  drawBeard(ctx, cx, cy, r, look, expression);
  drawFace(ctx, cx, cy, r, look, expression);
  if (look.accessory === 'headband') drawHeadband(ctx, cx, cy, r, look);
  drawShading(ctx, cx, cy, r);

  return canvas;
}

/** Qafa e vogël nën kokë. */
function drawNeck(ctx, cx, cy, r, look) {
  ctx.fillStyle = darken(look.skin, 0.18);
  roundRect(ctx, cx - r * 0.22, cy + r * 0.62, r * 0.44, r * 0.5, r * 0.12);
  ctx.fill();
}

/** Kafka: rreth pak i zgjatur me mjekër dhe hundë profili. */
function drawSkull(ctx, cx, cy, r, look) {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, r * 1.02, r, 0, 0, Math.PI * 2);
  ctx.fillStyle = look.skin;
  ctx.fill();

  // Hunda në profil (dalje e vogël djathtas).
  ctx.beginPath();
  ctx.moveTo(cx + r * 0.92, cy - r * 0.02);
  ctx.quadraticCurveTo(cx + r * 1.16, cy + r * 0.10, cx + r * 0.94, cy + r * 0.22);
  ctx.closePath();
  ctx.fillStyle = look.skin;
  ctx.fill();

  // Skuqje e lehtë në faqe.
  ctx.beginPath();
  ctx.ellipse(cx + r * 0.42, cy + r * 0.26, r * 0.22, r * 0.14, 0, 0, Math.PI * 2);
  ctx.fillStyle = alpha(darken(look.skin, 0.28), 0.35);
  ctx.fill();
  ctx.restore();
}

/** Veshi në anën e majtë (pjesa e pasme e profilit). */
function drawEar(ctx, cx, cy, r, look) {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx - r * 0.30, cy + r * 0.06, r * 0.15, r * 0.20, -0.2, 0, Math.PI * 2);
  ctx.fillStyle = darken(look.skin, 0.10);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx - r * 0.30, cy + r * 0.06, r * 0.07, r * 0.11, -0.2, 0, Math.PI * 2);
  ctx.fillStyle = darken(look.skin, 0.30);
  ctx.fill();
  ctx.restore();
}

/** Flokët sipas stilit të përcaktuar. */
function drawHair(ctx, cx, cy, r, look) {
  const c = look.hair;
  ctx.save();
  ctx.fillStyle = c;

  // Baza: kapaku i flokëve mbi kafkë.
  ctx.beginPath();
  ctx.ellipse(cx - r * 0.05, cy - r * 0.18, r * 1.02, r * 0.86, 0, Math.PI, Math.PI * 2);
  ctx.fill();

  switch (look.hairStyle) {
    case 'spiky':
      for (let i = 0; i < 7; i++) {
        const t = i / 6;
        const x = cx - r * 0.85 + t * r * 1.65;
        const h = r * (0.30 + 0.20 * Math.sin(i * 1.7));
        ctx.beginPath();
        ctx.moveTo(x - r * 0.13, cy - r * 0.72);
        ctx.lineTo(x + r * 0.05, cy - r * 0.72 - h);
        ctx.lineTo(x + r * 0.15, cy - r * 0.70);
        ctx.closePath();
        ctx.fill();
      }
      break;
    case 'mohawk':
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.55, cy - r * 0.86);
      ctx.quadraticCurveTo(cx - r * 0.05, cy - r * 1.45, cx + r * 0.45, cy - r * 0.80);
      ctx.quadraticCurveTo(cx - r * 0.05, cy - r * 1.02, cx - r * 0.55, cy - r * 0.86);
      ctx.fill();
      // Anët e rruara.
      ctx.fillStyle = alpha(darken(c, 0.2), 0.5);
      ctx.beginPath();
      ctx.ellipse(cx - r * 0.35, cy - r * 0.32, r * 0.55, r * 0.42, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      break;
    case 'quiff':
      ctx.beginPath();
      ctx.moveTo(cx + r * 0.10, cy - r * 0.92);
      ctx.quadraticCurveTo(cx + r * 0.95, cy - r * 1.42, cx + r * 0.86, cy - r * 0.52);
      ctx.quadraticCurveTo(cx + r * 0.60, cy - r * 0.86, cx + r * 0.10, cy - r * 0.92);
      ctx.fill();
      break;
    case 'curly':
      for (let i = 0; i < 12; i++) {
        const a = Math.PI + (i / 11) * Math.PI;
        const x = cx - r * 0.05 + Math.cos(a) * r * 0.95;
        const y = cy - r * 0.18 + Math.sin(a) * r * 0.82;
        ctx.beginPath();
        ctx.arc(x, y, r * 0.20, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    case 'ponytail':
      ctx.beginPath();
      ctx.ellipse(cx - r * 1.02, cy - r * 0.10, r * 0.26, r * 0.34, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx - r * 0.95, cy - r * 0.42, r * 0.18, r * 0.20, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'mid':
      ctx.beginPath();
      ctx.ellipse(cx - r * 0.25, cy - r * 0.10, r * 0.92, r * 0.80, 0, Math.PI * 0.85, Math.PI * 2.05);
      ctx.fill();
      break;
    default: // 'short'
      break;
  }

  // Shkëlqim i flokëve.
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = lighten(c, 0.45);
  ctx.beginPath();
  ctx.ellipse(cx - r * 0.02, cy - r * 0.62, r * 0.42, r * 0.14, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Mjekra / bajamet sipas stilit. */
function drawBeard(ctx, cx, cy, r, look) {
  if (look.beard === 'none') return;
  ctx.save();
  const c = look.hair;
  if (look.beard === 'stubble') {
    ctx.globalAlpha = 0.30;
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(cx + r * 0.30, cy + r * 0.44, r * 0.56, r * 0.34, 0, 0, Math.PI);
    ctx.fill();
  } else if (look.beard === 'goatee') {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(cx + r * 0.56, cy + r * 0.52, r * 0.22, r * 0.24, 0, 0, Math.PI * 2);
    ctx.fill();
  } else { // full
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(cx + r * 0.16, cy + r * 0.40, r * 0.74, r * 0.50, 0, 0, Math.PI);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + r * 0.62, cy + r * 0.30, r * 0.18, r * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Sytë, vetullat dhe goja sipas shprehjes. */
function drawFace(ctx, cx, cy, r, look, expression) {
  const eyeX = cx + r * 0.50;
  const eyeY = cy - r * 0.06;
  ctx.save();

  // Bardhësia e syrit.
  const openY = expression === EXPRESSION.SHOCK ? 0.26 : expression === EXPRESSION.ANGRY ? 0.16 : 0.20;
  ctx.beginPath();
  ctx.ellipse(eyeX, eyeY, r * 0.20, r * openY, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  // Bebëza.
  const pupilOffset = expression === EXPRESSION.SAD ? -0.04 : 0.06;
  ctx.beginPath();
  ctx.arc(eyeX + r * pupilOffset, eyeY + r * 0.02, r * 0.10, 0, Math.PI * 2);
  ctx.fillStyle = look.eye;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(eyeX + r * pupilOffset, eyeY + r * 0.02, r * 0.045, 0, Math.PI * 2);
  ctx.fillStyle = '#101010';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(eyeX + r * (pupilOffset + 0.05), eyeY - r * 0.05, r * 0.035, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fill();

  // Vetulla.
  ctx.strokeStyle = look.brow;
  ctx.lineWidth = r * 0.09;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (expression === EXPRESSION.ANGRY) {
    ctx.moveTo(eyeX - r * 0.24, eyeY - r * 0.34);
    ctx.lineTo(eyeX + r * 0.22, eyeY - r * 0.20);
  } else if (expression === EXPRESSION.SAD) {
    ctx.moveTo(eyeX - r * 0.24, eyeY - r * 0.20);
    ctx.lineTo(eyeX + r * 0.22, eyeY - r * 0.34);
  } else {
    ctx.moveTo(eyeX - r * 0.24, eyeY - r * 0.30);
    ctx.quadraticCurveTo(eyeX, eyeY - r * 0.40, eyeX + r * 0.22, eyeY - r * 0.28);
  }
  ctx.stroke();

  // Goja.
  ctx.strokeStyle = darken(look.skin, 0.55);
  ctx.lineWidth = r * 0.07;
  ctx.beginPath();
  const mx = cx + r * 0.62, my = cy + r * 0.36;
  if (expression === EXPRESSION.HAPPY) {
    ctx.arc(mx - r * 0.10, my - r * 0.08, r * 0.20, 0.15, Math.PI - 0.4);
  } else if (expression === EXPRESSION.SAD) {
    ctx.arc(mx - r * 0.10, my + r * 0.18, r * 0.20, Math.PI + 0.4, -0.15);
  } else if (expression === EXPRESSION.SHOCK) {
    ctx.ellipse(mx - r * 0.08, my, r * 0.12, r * 0.15, 0, 0, Math.PI * 2);
  } else {
    ctx.moveTo(mx - r * 0.26, my);
    ctx.lineTo(mx + r * 0.02, my);
  }
  ctx.stroke();
  ctx.restore();
}

/** Shiriti i kokës (aksesor). */
function drawHeadband(ctx, cx, cy, r, look) {
  ctx.save();
  ctx.fillStyle = '#f0f0f4';
  ctx.beginPath();
  ctx.ellipse(cx - r * 0.05, cy - r * 0.46, r * 1.0, r * 0.22, -0.06, Math.PI * 1.02, Math.PI * 2.0);
  ctx.fill();
  ctx.fillStyle = '#d3202a';
  ctx.fillRect(cx - r * 0.10, cy - r * 0.66, r * 0.16, r * 0.16);
  ctx.restore();
}

/** Hije vëllimore mbi kokë për pamje 3D-je të butë. */
function drawShading(ctx, cx, cy, r) {
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  const g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.45, r * 0.1, cx, cy, r * 1.25);
  g.addColorStop(0, 'rgba(255,255,255,0.20)');
  g.addColorStop(0.55, 'rgba(255,255,255,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();
}
