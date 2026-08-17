/**
 * physics/physics.js
 * Bota fizike: integron trupat me hap fiks (sub-stepping) dhe zgjidh
 * përplasjet në rendin e duhur. Emeton ngjarje që lojës i duhen për
 * tinguj dhe efekte, pa e lidhur motorin fizik me prezantimin.
 */

import { PHYSICS, PLAYER, WORLD } from '../constants.js';
import { resolveGround, resolveWalls, resolveCeiling, circleVsCircle, separateBodies } from './collision.js';
import { Config } from '../config.js';

export class PhysicsWorld {
  constructor() {
    this.accumulator = 0;
    this.listeners = new Map();
    this.timeScale = 1;
  }

  /** Regjistron dëgjues ngjarjesh: 'groundHit' | 'wallHit' | 'headHit' | 'bodyHit' | 'postHit'. */
  on(event, handler) {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set());
    this.listeners.get(event).add(handler);
    return () => this.listeners.get(event).delete(handler);
  }

  emit(event, payload) {
    const set = this.listeners.get(event);
    if (set) for (const fn of set) fn(payload);
  }

  /**
   * Avancon simulimin me hapa fiksë (stabilitet i garantuar në çdo FPS).
   * @param {number} dt koha reale e frame-it
   * @param {object} scene {ball, players, goals}
   */
  update(dt, scene) {
    const scaled = Math.min(dt, PHYSICS.MAX_DELTA) * this.timeScale;
    this.accumulator += scaled;
    let guard = 0;
    while (this.accumulator >= PHYSICS.FIXED_STEP && guard < 8) {
      this.step(PHYSICS.FIXED_STEP, scene);
      this.accumulator -= PHYSICS.FIXED_STEP;
      guard++;
    }
    if (guard >= 8) this.accumulator = 0; // mbrojtje nga spirale vdekjeje
  }

  /** Një hap i vetëm i simulimit. */
  step(h, scene) {
    const weather = Config.weather;
    const { ball, players, goals } = scene;

    // 1) Integrimi i lojtarëve.
    for (const player of players) player.integrate(h, weather);

    // 2) Integrimi i topit.
    ball.integrate(h, weather);

    // 3) Kufijtë e botës për topin.
    this._resolveBallBounds(ball, weather);

    // 4) Portat (shtylla, traversë, rrjetë).
    for (const goal of goals) {
      const hit = goal.resolveCollisions(ball, weather);
      if (hit) this.emit('postHit', { goal, ...hit });
    }

    // 5) Topi kundër lojtarëve (kokë + trup + këmbë).
    for (const player of players) this._resolvePlayerBall(player, ball, weather);

    // 6) Lojtarët mes tyre — por vetëm kur janë në të njëjtin nivel.
    // Nëse njëri ka kërcyer mbi tjetrin, e kalon lirshëm dhe i del pas shpine.
    if (players.length === 2) {
      const heightGap = Math.abs(players[0].position.y - players[1].position.y);
      if (heightGap < PLAYER.HEAD_RADIUS * 1.35) {
        separateBodies(players[0], players[1], players[0].radius + players[1].radius - 18);
      }
    }
  }

  /**
   * Tokë, mure dhe tavan për topin.
   * Reflektim me kënd të barabartë: topi kërcen disa herë dhe qetësohet,
   * pa asnjë devijim anësor.
   */
  _resolveBallBounds(ball, weather) {
    const bounce = ball.def.physics.bounce * weather.bounce;

    const groundImpact = resolveGround(ball, WORLD.GROUND_Y, PHYSICS.RESTITUTION_GROUND * bounce);
    if (groundImpact > 40) {
      ball.onGroundHit();
      this.emit('groundHit', { impact: groundImpact, x: ball.position.x });
    }

    const wall = resolveWalls(ball, WORLD.WALL_LEFT, WORLD.WALL_RIGHT, PHYSICS.RESTITUTION_WALL * bounce);
    if (wall && wall.impact > 40) {
      ball.onWallHit();
      this.emit('wallHit', { ...wall, y: ball.position.y });
    }

    // Tavani: edhe maja e ekranit kthen topin poshtë.
    const ceiling = resolveCeiling(ball, WORLD.CEILING_Y, PHYSICS.RESTITUTION_WALL * bounce);
    if (ceiling > 40) this.emit('wallHit', { side: 0, impact: ceiling, y: ball.position.y });
  }

  /**
   * Sa elastike është përplasja lojtar–top, sipas FORCËS së ardhjes:
   * top i ngadaltë vdes te lojtari, i mesëm largohet pak, i fortë kërcen.
   * @param {number} approach shpejtësia e afrimit (px/s)
   */
  contactRestitution(approach) {
    if (approach < PHYSICS.SOFT_HIT_SPEED) return PHYSICS.SOFT_RESTITUTION;
    if (approach < PHYSICS.HARD_HIT_SPEED) {
      const t = (approach - PHYSICS.SOFT_HIT_SPEED) /
                (PHYSICS.HARD_HIT_SPEED - PHYSICS.SOFT_HIT_SPEED);
      return PHYSICS.SOFT_RESTITUTION +
             (PHYSICS.MEDIUM_RESTITUTION - PHYSICS.SOFT_RESTITUTION) * t;
    }
    return PHYSICS.HARD_RESTITUTION;
  }

  /** Shpejtësia me të cilën topi po i afrohet një trupi (0 = po largohet). */
  approachSpeed(body, ball) {
    const dx = ball.position.x - body.position.x;
    const dy = ball.position.y - body.position.y;
    const dist = Math.hypot(dx, dy) || 1;
    const nx = dx / dist, ny = dy / dist;
    const vn = (ball.velocity.x - body.velocity.x) * nx +
               (ball.velocity.y - body.velocity.y) * ny;
    return vn < 0 ? -vn : 0;
  }

  /** Përplasjet lojtar–top: koka dhe atletja. */
  _resolvePlayerBall(player, ball, weather) {
    // Koka: elasticiteti varet nga forca e goditjes që merr.
    const headBody = player.headBody;
    const approach = this.approachSpeed(headBody, ball);
    const restitution = this.contactRestitution(approach);
    const hit = circleVsCircle(headBody, ball, restitution * weather.bounce);
    if (hit) {
      player.syncFromHead();
      // Koka i jep topit shtytje vetëm kur lojtari lëviz drejt tij.
      ball.velocity.x += player.velocity.x * 0.30;
      ball.velocity.y += Math.min(0, player.velocity.y) * 0.34;
      ball.deflect(player, approach);
      ball.clampSpeed();
      if (hit.impact > 30) this.emit('headHit', { player, ball, impact: hit.impact, point: hit.point });
    }

    // Këmba: rreth kundër drejtkëndësh i hollë.
    const legHit = player.resolveLeg(ball, weather);
    if (legHit) this.emit('bodyHit', { player, ball, ...legHit });
  }

  /** Ngadalëson kohën (slow-motion pas golit). */
  setTimeScale(scale) {
    this.timeScale = scale;
  }
}
