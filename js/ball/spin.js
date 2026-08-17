/**
 * ball/spin.js
 * Rrotullimi VIZUAL i topit.
 *
 * Në modelin arkadë topi lëviz vetëm në vija të drejta, ndaj rrotullimi
 * NUK e devijon trajektoren (pa efekt Magnus, pa kurbë). Ai shërben vetëm
 * që topi të duket sikur rrokulliset në drejtimin ku po shkon.
 */

import { BALL } from '../constants.js';
import { clamp } from '../physics/vector.js';

/**
 * Sinkronizon rrotullimin me shpejtësinë: topi duket sikur rrokulliset
 * saktësisht aq sa lëviz, pa dridhje dhe pa lëvizje të pakuptimta.
 */
export function updateRotation(ball, dt) {
  const target = ball.velocity.x / ball.radius;
  ball.spin += (target - ball.spin) * Math.min(1, dt * 9);
  ball.spin = clamp(ball.spin, -BALL.MAX_SPIN, BALL.MAX_SPIN);
  ball.rotation += ball.spin * dt;
}

/** Kthen rrotullimin pas një përplasjeje me mur (ndryshon drejtimi). */
export function reflectSpin(ball) {
  ball.spin *= -0.5;
}

/** Rivendos rrotullimin (nisje e re). */
export function resetSpin(ball) {
  ball.spin = 0;
  ball.rotation = 0;
}
