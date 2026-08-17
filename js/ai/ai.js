/**
 * ai/ai.js
 * Kundërshtari artificial. Prodhon të njëjtën strukturë "input" si tastiera,
 * ndaj lojtari nuk e di nëse kontrollohet nga njeriu apo nga AI.
 *
 * Sjellja: parashikon pikën e ndërprerjes së topit, zgjedh midis mbrojtjes
 * dhe sulmit, godet në momentin e duhur dhe kërcen për topat e lartë.
 */

import { DIFFICULTY, PLAYER, PHYSICS, WORLD } from '../constants.js';
import { clamp } from '../physics/vector.js';

export class AIController {
  /**
   * @param {string} difficulty 'easy'|'medium'|'hard'|'expert'
   * @param {object} player lojtari që kontrollohet
   * @param {'left'|'right'} defendSide porta që mbron
   */
  constructor(difficulty, player, defendSide = 'right') {
    this.setDifficulty(difficulty);
    this.player = player;
    this.defendSide = defendSide;
    this.attackDir = defendSide === 'right' ? -1 : 1;   // drejt portës kundërshtare
    this.reactionTimer = 0;
    this.targetX = player.position.x;
    this.errorOffset = 0;
    this.jumpCooldown = 0;
    this.state = 'idle';
  }

  /** Ndryshon nivelin e vështirësisë. */
  setDifficulty(difficulty) {
    this.difficulty = difficulty;
    this.params = DIFFICULTY[difficulty] || DIFFICULTY.medium;
  }

  /** Pozicioni i portës që mbrohet. */
  get homeX() {
    return this.defendSide === 'right' ? WORLD.WIDTH * 0.80 : WORLD.WIDTH * 0.20;
  }

  /**
   * Llogarit hyrjet për këtë frame.
   * @param {number} dt
   * @param {object} ball
   * @returns {{left:boolean,right:boolean,jump:boolean,shoot:boolean}}
   */
  update(dt, ball) {
    const p = this.params;
    this.reactionTimer -= dt;
    this.jumpCooldown = Math.max(0, this.jumpCooldown - dt);

    // Rifreskon vendimin vetëm çdo "reaction" sekonda → ndjesi njerëzore.
    if (this.reactionTimer <= 0) {
      this.reactionTimer = p.reaction;
      this.errorOffset = (Math.random() - 0.5) * p.error * 2;
      this._decide(ball);
    }

    return this._act(ball);
  }

  /** Vendos synimin: mbrojtje, ndërprerje ose sulm. */
  _decide(ball) {
    const p = this.params;
    const self = this.player;
    const ballGoingToMyGoal = (this.defendSide === 'right' && ball.velocity.x > 60) ||
                              (this.defendSide === 'left' && ball.velocity.x < -60);
    const predicted = this._predictLanding(ball);
    const contact = predicted * p.predict + ball.position.x * (1 - p.predict);

    // Sa larg portës mund të dalë (agresiviteti).
    const aggressionRange = 260 + p.aggression * 620;
    const distToBall = Math.abs(ball.position.x - self.position.x);

    if (ballGoingToMyGoal || this._ballInMyHalf(ball)) {
      this.state = 'defend';
      // Qëndron midis topit dhe portës.
      const guard = this.defendSide === 'right'
        ? Math.min(contact + 44, this.homeX + aggressionRange * 0.35)
        : Math.max(contact - 44, this.homeX - aggressionRange * 0.35);
      this.targetX = clamp(guard, this.homeX - aggressionRange, this.homeX + aggressionRange);
    } else if (distToBall < aggressionRange) {
      this.state = 'attack';
      // Vendoset pak "pas" topit që ta godasë drejt portës kundërshtare.
      this.targetX = contact - this.attackDir * (PLAYER.KICK_REACH * 0.55);
    } else {
      this.state = 'hold';
      this.targetX = this.homeX + (this.defendSide === 'right' ? 40 : -40);
    }

    this.targetX = clamp(this.targetX + this.errorOffset, 90, WORLD.WIDTH - 90);
  }

  /** A ndodhet topi në gjysmën që mbron AI. */
  _ballInMyHalf(ball) {
    return this.defendSide === 'right'
      ? ball.position.x > WORLD.WIDTH * 0.48
      : ball.position.x < WORLD.WIDTH * 0.52;
  }

  /**
   * Parashikon pozicionin e topit duke ndjekur vijën e tij të drejtë dhe
   * duke e reflektuar nga toka, tavani e muret — pikërisht si motori fizik.
   */
  _predictLanding(ball, horizon = 0.9) {
    let x = ball.position.x, y = ball.position.y;
    let vx = ball.velocity.x, vy = ball.velocity.y;
    const r = ball.radius;
    const dt = 1 / 30;

    for (let t = 0; t < horizon; t += dt) {
      vy += PHYSICS.BALL_GRAVITY * dt;
      x += vx * dt;
      y += vy * dt;
      if (x < r) { x = r; vx = -vx; }
      else if (x > WORLD.WIDTH - r) { x = WORLD.WIDTH - r; vx = -vx; }
      if (y > WORLD.GROUND_Y - r) { y = WORLD.GROUND_Y - r; vy = -vy * PHYSICS.RESTITUTION_GROUND; }
      else if (y < WORLD.CEILING_Y + r) { y = WORLD.CEILING_Y + r; vy = -vy; }
    }
    return clamp(x, 60, WORLD.WIDTH - 60);
  }

  /** Kthen hyrjet konkrete nga synimi aktual. */
  _act(ball) {
    const self = this.player;
    const p = this.params;
    const dx = this.targetX - self.position.x;
    const deadzone = 26;

    const input = { left: false, right: false, jump: false, shoot: false };

    if (Math.abs(dx) > deadzone) {
      // Shkalla e shpejtësisë simulohet duke "lëshuar" tastin periodikisht.
      const move = Math.random() < p.speedScale;
      if (move) {
        input.left = dx < 0;
        input.right = dx > 0;
      }
    }

    // Kërcimi: kur topi vjen i lartë ose duhet bllokuar një gjuajtje.
    const ballHeight = WORLD.GROUND_Y - ball.position.y;
    const near = Math.abs(ball.position.x - self.position.x) < 150;
    if (near && ballHeight > 110 && ballHeight < 360 && self.onGround && this.jumpCooldown === 0) {
      if (Math.random() < p.jumpChance) {
        input.jump = true;
        this.jumpCooldown = 0.55;
      }
    }

    // Goditja: kur topi është brenda rrezes së këmbës dhe në anën e duhur.
    const relX = (ball.position.x - self.position.x) * self.facing;
    const relY = Math.abs(ball.position.y - (self.position.y - 60));
    const inKickRange = relX > -30 && relX < PLAYER.KICK_REACH + 70 && relY < 130;
    if (inKickRange && Math.random() < 0.55 + p.aggression * 0.45) {
      input.shoot = true;
    }

    // Në modalitetin mbrojtës godet gjithmonë topin që vjen drejt portës.
    if (this.state === 'defend' && inKickRange) input.shoot = true;

    return input;
  }

  /** Rikthen AI-në në gjendje neutrale (pas golit). */
  reset() {
    this.reactionTimer = 0;
    this.jumpCooldown = 0;
    this.state = 'idle';
    this.targetX = this.homeX;
  }
}
