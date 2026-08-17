/**
 * art/artUtils.js
 * Mjete ndihmëse për gjenerimin procedural të grafikës.
 * I gjithë arti i lojës vizatohet me Canvas API — asnjë imazh i jashtëm,
 * çka do të thotë 0 asete binare dhe ngarkim i menjëhershëm.
 */

/** Krijon një canvas offscreen (OffscreenCanvas nëse ekziston). */
export function createCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  return canvas;
}

/** Krijon canvas + context njëherësh. */
export function createSurface(width, height) {
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  return { canvas, ctx };
}

/** Konverton hex në {r,g,b}. */
export function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean;
  const num = parseInt(full, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

/** Konverton {r,g,b} në hex. */
export function rgbToHex(r, g, b) {
  const clamp = v => Math.max(0, Math.min(255, Math.round(v)));
  return '#' + ((1 << 24) + (clamp(r) << 16) + (clamp(g) << 8) + clamp(b)).toString(16).slice(1);
}

/** Ndriçon një ngjyrë me faktorin `amount` (0..1). */
export function lighten(hex, amount) {
  const { r, g, b } = hexToRgb(hex);
  return rgbToHex(r + (255 - r) * amount, g + (255 - g) * amount, b + (255 - b) * amount);
}

/** Errëson një ngjyrë me faktorin `amount` (0..1). */
export function darken(hex, amount) {
  const { r, g, b } = hexToRgb(hex);
  return rgbToHex(r * (1 - amount), g * (1 - amount), b * (1 - amount));
}

/** Kthen ngjyrën në rgba() me alpha të dhënë. */
export function alpha(hex, a) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}

/** Përzien dy ngjyra hex me raportin t (0..1). */
export function mix(hexA, hexB, t) {
  const a = hexToRgb(hexA), b = hexToRgb(hexB);
  return rgbToHex(a.r + (b.r - a.r) * t, a.g + (b.g - a.g) * t, a.b + (b.b - a.b) * t);
}

/** Vizaton drejtkëndësh me kënde të rrumbullakosura. */
export function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/** Elipsë e mbushur (shkurtore). */
export function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

/** PRNG deterministik (mulberry32) — art i njëjtë në çdo ngarkim. */
export function makeRandom(seed = 1) {
  let a = seed >>> 0;
  return function random() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Konverton një string në seed numerik (hash i thjeshtë). */
export function seedFrom(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Shton kokrriza (noise) mbi një zonë për teksturë realiste. */
export function addNoise(ctx, x, y, w, h, intensity = 12, seed = 7) {
  const rand = makeRandom(seed);
  const img = ctx.getImageData(x, y, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rand() - 0.5) * intensity * 2;
    d[i] = Math.max(0, Math.min(255, d[i] + n));
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n));
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n));
  }
  ctx.putImageData(img, x, y);
}

/** Gradient vertikal nga dy ngjyra. */
export function verticalGradient(ctx, x, y0, y1, colorTop, colorBottom) {
  const g = ctx.createLinearGradient(x, y0, x, y1);
  g.addColorStop(0, colorTop);
  g.addColorStop(1, colorBottom);
  return g;
}

/** Shkruan tekst me kontur (stil sportiv). */
export function outlinedText(ctx, text, x, y, {
  font = 'bold 40px "Rajdhani", sans-serif', fill = '#fff',
  stroke = '#000', lineWidth = 6, align = 'center', baseline = 'middle'
} = {}) {
  ctx.save();
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.lineJoin = 'round';
  ctx.lineWidth = lineWidth;
  ctx.strokeStyle = stroke;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
  ctx.restore();
}

/** Interpolim linear. */
export const lerp = (a, b, t) => a + (b - a) * t;

/** Kufizon një vlerë brenda [min,max]. */
export const clamp = (v, min, max) => (v < min ? min : v > max ? max : v);
