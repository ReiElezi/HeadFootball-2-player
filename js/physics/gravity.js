/**
 * physics/gravity.js
 * Gravitet, rezistencë ajri dhe erë. Moti ndikon lehtë të tria.
 */

import { PHYSICS } from '../constants.js';

/**
 * Aplikon gravitetin mbi një trup.
 * @param {object} body trup me `velocity` (Vec2) dhe opsionalisht `gravityScale`
 * @param {number} dt hapi kohor
 * @param {object} weather modifikuesit e motit
 */
export function applyGravity(body, dt, weather = { gravity: 1 }) {
  const scale = (body.gravityScale ?? 1) * (weather.gravity ?? 1);
  body.velocity.y += PHYSICS.GRAVITY * scale * dt;
}

/**
 * Rezistenca e ajrit — zbutje eksponenciale, e pavarur nga frame rate.
 * @param {object} body trup me `velocity` dhe opsionalisht `dragScale`
 */
export function applyAirFriction(body, dt, weather = { airDrag: 1 }) {
  const coeff = PHYSICS.AIR_FRICTION * (body.dragScale ?? 1) * (weather.airDrag ?? 1);
  const factor = Math.exp(-coeff * dt);
  body.velocity.x *= factor;
  body.velocity.y *= factor;
}

/**
 * Era: nxitim horizontal konstant që prek vetëm trupat në ajër.
 * Aplikohet me intensitet të plotë te topi dhe të reduktuar te lojtarët.
 */
export function applyWind(body, dt, weather = { wind: 0 }, exposure = 1) {
  if (!weather.wind) return;
  body.velocity.x += weather.wind * exposure * dt;
}

/**
 * Fërkimi i tokës për trupat që rrokullisen.
 * @param {object} body trup me `velocity`
 * @param {number} dt
 * @param {object} weather
 * @param {number} scale shumëzues i fërkimit (p.sh. topi vs lojtari)
 */
export function applyGroundFriction(body, dt, weather = { friction: 1 }, scale = 1) {
  const coeff = PHYSICS.GROUND_FRICTION * scale * (weather.friction ?? 1);
  body.velocity.x *= Math.exp(-coeff * dt);
  if (Math.abs(body.velocity.x) < 2) body.velocity.x = 0;
}

/**
 * Lartësia maksimale e një kërcimi me shpejtësi fillestare v0.
 * Vlen për lojtarët (topi nuk i nënshtrohet gravitetit).
 */
export function jumpApex(v0, gravityScale = 1) {
  return (v0 * v0) / (2 * PHYSICS.GRAVITY * gravityScale);
}
