/**
 * players/kick.js
 * Goditja me atlete: zbulimi i kontaktit dhe llogaritja e KËNDIT + FORCËS.
 *
 * Këndi del nga PLAYER.KICK_MIN_ANGLE deri në PLAYER.KICK_MAX_ANGLE dhe varet
 * tërësisht nga POZICIONIMI i lojtarit para goditjes.
 */

import { PLAYER, PHYSICS } from '../constants.js';
import { circleVsRect } from '../physics/collision.js';
import { clamp } from '../physics/vector.js';

/**
 * A e prek atletja topin në këtë çast.
 * @param {object} player
 * @param {object} ball
 * @returns {{dx:number, footX:number, footY:number}|null}
 */
export function detectContact(player, ball) {
  const foot = player.footPoint;
  const dx = (ball.position.x - foot.x) * player.facing;
  const dy = ball.position.y - foot.y;
  const inRange = dx > -(ball.radius + 30) && dx < ball.radius + 54 &&
                  Math.abs(dy) < ball.radius + 56;
  return inRange ? { dx, footX: foot.x, footY: foot.y } : null;
}

/**
 * Llogarit forcën dhe këndin e goditjes.
 *
 * | Situata                        | Rezultati                |
 * |--------------------------------|--------------------------|
 * | Ndalur, topi ngjitur me atleten| kënd i lartë (~65°)      |
 * | Duke vrapuar                   | gjuajtje e fortë, më e ulët |
 * | Nga ajri                       | goditje e sheshtë         |
 * | Topi larg përpara              | gjuajtje e ulët (~17–25°) |
 *
 * @returns {{speed:number, angle:number, angleDeg:number}}
 */
export function computeKick(player, ball, contact) {
  const stats = player.character.stats;
  const runBonus = 1 + PLAYER.RUN_BONUS * player.speedRatio;
  const airBonus = player.onGround ? 1 : 1 + PLAYER.AIR_KICK_BONUS;
  const superBonus = player.usingSuper ? player.character.special.power : 1;
  const power = PLAYER.KICK_POWER * stats.power * runBonus * airBonus * superBonus;

  const reach = ball.radius + 54;
  const ahead = clamp(contact.dx / reach, 0, 1);        // 0 = ngjitur, 1 = larg
  const span = PLAYER.KICK_MAX_ANGLE - PLAYER.KICK_MIN_ANGLE;
  const base = PLAYER.KICK_MIN_ANGLE + span * (1 - ahead * 0.85);
  const runFlat = 13 * player.speedRatio;               // vrapimi e rrafshon
  const airSmash = player.onGround ? 0 : 18;            // nga ajri godet më poshtë
  const lowBall = clamp((ball.position.y - contact.footY) / 60, 0, 1) * 10;

  // Kurrë nën këndin minimal: gjuajtja nuk duhet të duket si pasë tokësore.
  const angleDeg = clamp(base - runFlat - airSmash + lowBall,
                         PLAYER.KICK_MIN_ANGLE, PLAYER.KICK_MAX_ANGLE);
  const speed = power * (0.82 + 0.18 * (1 - ahead)) + Math.abs(player.velocity.x) * 0.22;

  return { speed, angle: (angleDeg * Math.PI) / 180, angleDeg };
}

/**
 * Përplasja e topit me ATLETEN (kontakt pasiv, pa shtypur butonin).
 * Elasticiteti varet nga forca e ardhjes:
 *  - top i ngadaltë  → ndalon te këmba (kontroll)
 *  - i mesëm         → largohet pak
 *  - i fortë         → kërcen plotësisht
 */
export function resolveFootContact(player, ball, weather) {
  const foot = player.footPoint;
  const w = PLAYER.FOOT_WIDTH, h = PLAYER.FOOT_HEIGHT;
  const rect = {
    x: foot.x - (player.facing > 0 ? w * 0.35 : w * 0.65),
    y: foot.y - h / 2,
    w, h
  };

  const approach = Math.hypot(
    ball.velocity.x - player.velocity.x,
    ball.velocity.y - player.velocity.y
  );
  let restitution;
  if (approach < PHYSICS.SOFT_HIT_SPEED) restitution = PHYSICS.SOFT_RESTITUTION;
  else if (approach < PHYSICS.HARD_HIT_SPEED) restitution = PHYSICS.MEDIUM_RESTITUTION;
  else restitution = PHYSICS.HARD_RESTITUTION;

  const hit = circleVsRect(ball, rect, restitution * weather.bounce);
  if (!hit) return null;

  // Shtytje vetëm kur atletja është vërtet në lëvizje goditjeje.
  if (foot.swing > 0.15) {
    ball.velocity.x += player.velocity.x * 0.30 + player.facing * foot.swing * 260;
    ball.velocity.y -= foot.swing * 140;
  }
  ball.deflect(player, approach);
  ball.clampSpeed();
  return hit;
}

/**
 * KONTROLLI I TOPIT ("trap") — varet nga SHPEJTËSIA me të cilën vjen topi:
 *
 * | Shpejtësia e topit          | Çfarë ndodh                          |
 * |-----------------------------|--------------------------------------|
 * | shumë e ngadaltë (< 40%)    | ndalon plotësisht te atletja         |
 * | e ngadaltë (40–100% e pragut)| frenohet dhe rri afër këmbës, por rrëshqet pak |
 * | mbi pragun TRAP_SPEED       | nuk kontrollohet — kërcen dhe ikën   |
 *
 * Pas çdo përplasjeje të fortë topi ka një kohë pa-kontroll, ndaj një
 * gjuajtje e fortë largohet vërtet nga lojtari para se të kapet sërish.
 *
 * Duke vrapuar ose në ajër topi nuk kontrollohet dot.
 *
 * @param {object} player
 * @param {object} ball
 * @param {number} dt
 * @returns {number} forca e kontrollit 0..1 (0 = pa kontroll)
 */
export function tryTrapBall(player, ball, dt) {
  if (player.kickTimer >= 0 || player.frozen || !player.onGround) return 0;
  if (ball.trapCooldown > 0) return 0;           // sapo u godit fort → nuk kapet
  if (Math.abs(player.velocity.x) > PHYSICS.TRAP_MAX_PLAYER_SPEED) return 0;

  const speed = ball.velocity.length;
  if (speed > PHYSICS.TRAP_SPEED) return 0;      // vjen shumë fort → nuk kapet

  // Pika ku ndalon topi: pak para atletes, mbi bar.
  const targetX = player.position.x + player.facing * (ball.radius + 22);
  const targetY = player.position.y - ball.radius - 2;
  const dx = targetX - ball.position.x;
  const dy = targetY - ball.position.y;
  if (Math.hypot(dx, dy) > PHYSICS.TRAP_RANGE) return 0;

  // Sa më ngadalë të vijë topi, aq më i sigurt kontrolli.
  const control = clamp(1 - speed / PHYSICS.TRAP_SPEED, 0, 1);
  const pull = Math.min(1, dt * PHYSICS.TRAP_PULL * control);

  ball.position.x += dx * pull;
  ball.position.y += dy * pull;
  ball.velocity.scale_(Math.max(0, 1 - dt * 9 * control));
  if (ball.velocity.length < 30 * control) ball.velocity.set(0, 0);
  ball.lastKickedBy = player;
  return control;
}
