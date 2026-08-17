/**
 * physics/collision.js
 * Zbulimi dhe zgjidhja e përplasjeve: rreth-rreth, rreth-drejtkëndësh,
 * rreth-segment, si dhe kufijtë e botës (tokë, mure, tavan).
 * Të gjitha funksionet kthejnë info përplasjeje ose `null`.
 */

import { Vec2, clamp } from './vector.js';

/** Toleranca e ndarjes për të shmangur "ngjitjen". */
const SLOP = 0.35;
const CORRECTION = 0.82;

/**
 * Përplasje elastike rreth-rreth me masa.
 * @param {object} a {position, velocity, radius, mass, isStatic}
 * @param {object} b i njëjti format
 * @param {number} restitution 0..1
 * @returns {{normal: Vec2, impact: number, point: Vec2}|null}
 */
export function circleVsCircle(a, b, restitution = 0.6) {
  const delta = Vec2.sub(b.position, a.position);
  const dist = delta.length;
  const minDist = a.radius + b.radius;
  if (dist >= minDist || dist === 0) return null;

  const normal = delta.scale(1 / dist);
  const penetration = minDist - dist;

  const invA = a.isStatic ? 0 : 1 / (a.mass || 1);
  const invB = b.isStatic ? 0 : 1 / (b.mass || 1);
  const invSum = invA + invB;
  if (invSum === 0) return null;

  // Korrigjim pozicioni (positional correction).
  const correction = Math.max(penetration - SLOP, 0) / invSum * CORRECTION;
  if (!a.isStatic) a.position.addScaled_(normal, -correction * invA);
  if (!b.isStatic) b.position.addScaled_(normal, correction * invB);

  // Impuls.
  const relVel = Vec2.sub(b.velocity, a.velocity);
  const velAlongNormal = relVel.dot(normal);
  if (velAlongNormal > 0) return { normal, impact: 0, point: contactPoint(a, b, normal) };

  const j = -(1 + restitution) * velAlongNormal / invSum;
  const impulse = normal.scale(j);
  if (!a.isStatic) a.velocity.addScaled_(impulse, -invA);
  if (!b.isStatic) b.velocity.addScaled_(impulse, invB);

  return { normal, impact: Math.abs(velAlongNormal), point: contactPoint(a, b, normal) };
}

/** Pika e kontaktit midis dy rrathëve. */
function contactPoint(a, b, normal) {
  return new Vec2(a.position.x + normal.x * a.radius, a.position.y + normal.y * a.radius);
}

/**
 * Rreth kundër drejtkëndëshi statik (shtylla, traversa, kufij).
 * @param {object} circle {position, velocity, radius, mass}
 * @param {{x:number,y:number,w:number,h:number}} rect
 * @param {number} restitution
 * @returns {{normal: Vec2, impact: number, point: Vec2}|null}
 */
export function circleVsRect(circle, rect, restitution = 0.55) {
  const cx = circle.position.x;
  const cy = circle.position.y;
  const nearestX = clamp(cx, rect.x, rect.x + rect.w);
  const nearestY = clamp(cy, rect.y, rect.y + rect.h);

  let dx = cx - nearestX;
  let dy = cy - nearestY;
  let distSq = dx * dx + dy * dy;

  if (distSq > circle.radius * circle.radius) return null;

  let normal;
  let penetration;

  if (distSq > 1e-8) {
    const dist = Math.sqrt(distSq);
    normal = new Vec2(dx / dist, dy / dist);
    penetration = circle.radius - dist;
  } else {
    // Qendra brenda drejtkëndëshit → nxirre nga faqja më e afërt.
    const left = cx - rect.x;
    const right = rect.x + rect.w - cx;
    const top = cy - rect.y;
    const bottom = rect.y + rect.h - cy;
    const min = Math.min(left, right, top, bottom);
    if (min === left) normal = new Vec2(-1, 0);
    else if (min === right) normal = new Vec2(1, 0);
    else if (min === top) normal = new Vec2(0, -1);
    else normal = new Vec2(0, 1);
    penetration = circle.radius + min;
  }

  circle.position.addScaled_(normal, penetration);

  const velAlongNormal = circle.velocity.dot(normal);
  let impact = 0;
  if (velAlongNormal < 0) {
    impact = Math.abs(velAlongNormal);
    circle.velocity.addScaled_(normal, -(1 + restitution) * velAlongNormal);
  }
  return { normal, impact, point: new Vec2(nearestX, nearestY) };
}

/**
 * Rreth kundër segmenti (përdoret për rrjetën dhe traversat e holla).
 */
export function circleVsSegment(circle, ax, ay, bx, by, thickness = 0, restitution = 0.5) {
  const abx = bx - ax, aby = by - ay;
  const lenSq = abx * abx + aby * aby || 1e-8;
  let t = ((circle.position.x - ax) * abx + (circle.position.y - ay) * aby) / lenSq;
  t = clamp(t, 0, 1);
  const px = ax + abx * t, py = ay + aby * t;
  const dx = circle.position.x - px, dy = circle.position.y - py;
  const dist = Math.hypot(dx, dy);
  const minDist = circle.radius + thickness;
  if (dist >= minDist) return null;

  const normal = dist > 1e-6 ? new Vec2(dx / dist, dy / dist) : new Vec2(0, -1);
  circle.position.addScaled_(normal, minDist - dist);
  const vn = circle.velocity.dot(normal);
  let impact = 0;
  if (vn < 0) {
    impact = Math.abs(vn);
    circle.velocity.addScaled_(normal, -(1 + restitution) * vn);
  }
  return { normal, impact, point: new Vec2(px, py) };
}

/**
 * Përplasje me tokën.
 * @returns {number} forca e goditjes (0 nëse s'ka kontakt)
 */
export function resolveGround(body, groundY, restitution) {
  if (body.position.y + body.radius < groundY) return 0;
  body.position.y = groundY - body.radius;
  if (body.velocity.y <= 0) return 0;
  const impact = body.velocity.y;
  body.velocity.y = -impact * restitution;
  // Ndalon dridhjet kur kërcimi bëhet i papërfillshëm.
  if (Math.abs(body.velocity.y) < 42) body.velocity.y = 0;
  return impact;
}

/**
 * Përplasje me muret anësore.
 * @returns {{side:number, impact:number}|null}
 */
export function resolveWalls(body, left, right, restitution) {
  if (body.position.x - body.radius <= left) {
    body.position.x = left + body.radius;
    if (body.velocity.x < 0) {
      const impact = -body.velocity.x;
      body.velocity.x = impact * restitution;
      return { side: -1, impact };
    }
  } else if (body.position.x + body.radius >= right) {
    body.position.x = right - body.radius;
    if (body.velocity.x > 0) {
      const impact = body.velocity.x;
      body.velocity.x = -impact * restitution;
      return { side: 1, impact };
    }
  }
  return null;
}

/** Përplasje me tavanin e padukshëm. */
export function resolveCeiling(body, ceilingY, restitution) {
  if (body.position.y - body.radius > ceilingY) return 0;
  body.position.y = ceilingY + body.radius;
  if (body.velocity.y >= 0) return 0;
  const impact = -body.velocity.y;
  body.velocity.y = impact * restitution;
  return impact;
}

/** A mbivendosen dy drejtkëndësha AABB. */
export function aabbOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/**
 * Ndan dy lojtarë që mbivendosen (pa impuls, vetëm shtyrje e butë).
 */
export function separateBodies(a, b, minGap) {
  const dx = b.position.x - a.position.x;
  const dist = Math.abs(dx);
  if (dist >= minGap || dist < 1e-6) return false;
  const push = (minGap - dist) / 2;
  const dir = Math.sign(dx) || 1;
  a.position.x -= push * dir;
  b.position.x += push * dir;
  return true;
}
