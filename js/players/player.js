/**
 * players/player.js
 * Klasa bazë e lojtarit: fizikë, gjendje, goditje dhe animacion.
 * Player1/Player2 caktojnë vetëm anën dhe drejtimin e shikimit.
 */

import { Vec2, clamp } from '../physics/vector.js';
import { PLAYER, WORLD, ANIM } from '../constants.js';
import { applyGravity, applyGroundFriction, applyWind } from '../physics/gravity.js';
import { detectContact, computeKick, resolveFootContact, tryTrapBall } from './kick.js';
import { Animator } from './animation.js';
import { renderPlayer, renderPlayerShadow } from './playerRenderer.js';
import { getCharacter } from '../data/characters.js';
import { getTeam } from '../data/teams.js';
import { Assets } from '../assets.js';
import { Audio } from '../audio.js';

/** Largesa e qendrës së kokës nga këmbët. */
const HEAD_OFFSET_Y = -(PLAYER.TOTAL_HEIGHT - PLAYER.HEAD_RADIUS);

export class Player {
  /**
   * @param {object} options {characterId, teamId, facing, x, slot}
   */
  constructor({ characterId, teamId, facing, x, slot }) {
    this.slot = slot;
    this.character = getCharacter(characterId);
    this.team = getTeam(teamId);
    this.number = this.character.look.shirtNumber;
    this.skin = this.character.look.skin;

    this.facing = facing;               // +1 djathtas, -1 majtas — kurrë nuk ndryshon
    this.homeX = x;
    this.position = new Vec2(x, WORLD.GROUND_Y);
    this.velocity = new Vec2(0, 0);
    this.radius = PLAYER.HEAD_RADIUS;
    this.mass = PLAYER.MASS;

    // Trupi i kokës për përplasjet (ndan të njëjtin vektor shpejtësie).
    this.headBody = {
      position: new Vec2(x, WORLD.GROUND_Y + HEAD_OFFSET_Y),
      velocity: this.velocity,
      radius: PLAYER.HEAD_RADIUS,
      mass: PLAYER.MASS * 3.2,
      isStatic: false
    };

    this.animator = new Animator();
    this.input = { left: false, right: false, jump: false, shoot: false };
    this.moveDir = 0;
    this.onGround = true;
    this.wasOnGround = true;
    this.kickTimer = -1;
    this.kickCooldown = 0;
    this.kickConnected = false;
    this.superCharge = 0;
    this.superGlow = 0;
    this.usingSuper = false;
    this.frozen = false;
    this.controllingBall = false;       // topi i ndalur te këmbët
    this.result = null;                 // 'win' | 'lose' | null
    this.celebrating = 0;
  }

  /** Përparimi i goditjes 0..1 (0 = pa goditje). */
  get kickProgress() {
    return this.kickTimer >= 0 ? clamp(this.kickTimer / PLAYER.KICK_DURATION, 0, 1) : 0;
  }

  /** Lëkundja e goditjes: 0 → 1 → 0 gjatë lëvizjes së atletes. */
  get kickSwing() {
    const p = this.kickProgress;
    return p > 0 ? Math.sin(Math.min(1, p * 1.12) * Math.PI) : 0;
  }

  /**
   * Pozicioni i atletes në botë. E njëjta funksion përdoret nga vizatimi,
   * nga përplasja me topin dhe nga goditja — kështu ajo që shihet është
   * saktësisht ajo që godet.
   */
  get footPoint() {
    const swing = this.kickSwing;
    const moving = Math.abs(this.velocity.x) > 30 && this.onGround;
    const stride = moving
      ? Math.sin(this.animator.time * (this.speedRatio > 0.6 ? 14 : 9)) * 22
      : 0;
    const airTuck = this.onGround ? 0 : 20;

    const forward = 8 + swing * PLAYER.KICK_REACH + stride * 0.6;
    const height = 11 + swing * 26 + airTuck * 0.7;
    return {
      x: this.position.x + this.facing * forward,
      y: this.position.y - height,
      angle: -this.facing * (swing * 1.15 + (airTuck ? 0.25 : 0)),
      swing
    };
  }

  /** Shpejtësia maksimale aktuale, e ndikuar nga statistikat e personazhit. */
  get maxSpeed() {
    return PLAYER.RUN_SPEED * this.character.stats.speed;
  }

  /** Raporti i shpejtësisë 0..1 (për animacion dhe forcë goditjeje). */
  get speedRatio() {
    return clamp(Math.abs(this.velocity.x) / this.maxSpeed, 0, 1);
  }

  /**
   * Logjika për frame (jo fizika): hyrjet, gjendjet, goditja.
   * @param {number} dt
   * @param {object} input gjendja e hyrjeve
   * @param {object} ball topi (për zbulimin e kontaktit të goditjes)
   */
  update(dt, input, ball) {
    this.input = input;
    if (this.frozen) {
      this.moveDir = 0;
      this._updateAnimation(dt);
      return;
    }

    this.moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);

    // Kërcimi — pa double jump: vetëm kur prek tokën.
    if (input.jump && this.onGround && this.velocity.y >= 0) {
      this.velocity.y = PLAYER.JUMP_VELOCITY * this.character.stats.jump;
      this.onGround = false;
      Audio.play('jump');
    }

    // Goditja.
    this.kickCooldown = Math.max(0, this.kickCooldown - dt);
    if (input.shoot && this.kickTimer < 0 && this.kickCooldown === 0) this._startKick();
    if (this.kickTimer >= 0) {
      this.kickTimer += dt;
      const p = this.kickTimer / PLAYER.KICK_DURATION;
      if (!this.kickConnected && p >= PLAYER.KICK_ACTIVE_FROM / PLAYER.KICK_DURATION &&
          p <= PLAYER.KICK_ACTIVE_TO / PLAYER.KICK_DURATION) {
        this._tryConnect(ball);
      }
      if (this.kickTimer >= PLAYER.KICK_DURATION) {
        this.kickTimer = -1;
        this.kickCooldown = PLAYER.KICK_COOLDOWN;
        this.usingSuper = false;
      }
    }

    // Kontrolli i topit: topi i ngadaltë ndalon te atletja.
    this.controllingBall = tryTrapBall(this, ball, dt);

    this.superGlow = Math.max(0, this.superGlow - dt * 1.6);
    this.superCharge = clamp(this.superCharge + dt * 0.06, 0, 1);
    if (this.celebrating > 0) this.celebrating -= dt;

    this._updateAnimation(dt);
  }

  /** Nis animacionin e goditjes. */
  _startKick() {
    this.kickTimer = 0;
    this.kickConnected = false;
    this.usingSuper = this.superCharge >= 1 && this.speedRatio > 0.55;
    if (this.usingSuper) {
      this.superCharge = 0;
      this.superGlow = 1;
      Audio.play('special');
    }
  }

  /** Kontrollon nëse atletja prek topin dhe e niset atë me kënd e forcë. */
  _tryConnect(ball) {
    const contact = detectContact(this, ball);
    if (!contact) return;

    this.kickConnected = true;
    const { speed, angle, angleDeg } = computeKick(this, ball, contact);
    ball.launch(speed, angle, this.facing, this);
    this.lastKickAngle = angleDeg;

    Audio.play('kick', { power: clamp(speed / PLAYER.KICK_POWER, 0.6, 1.6) });
    if (this.onKick) this.onKick(this, ball, this.usingSuper);
  }

  /** Zgjedh gjendjen e animacionit sipas fizikës. */
  _updateAnimation(dt) {
    let state;
    if (this.result === 'win') state = ANIM.WIN;
    else if (this.result === 'lose') state = ANIM.LOSE;
    else if (this.celebrating > 0) state = ANIM.CELEBRATE;
    else if (this.kickTimer >= 0) state = ANIM.KICK;
    else if (!this.onGround) state = this.velocity.y < 0 ? ANIM.JUMP : ANIM.FALL;
    else if (this.animator.state === ANIM.FALL && this.wasOnGround === false) state = ANIM.LANDING;
    else if (Math.abs(this.velocity.x) > PLAYER.MOVE_SPEED * 0.75) state = ANIM.RUN;
    else if (Math.abs(this.velocity.x) > 24) state = ANIM.WALK;
    else if (this.animator.state === ANIM.LANDING && this.animator.stateTime < 0.18) state = ANIM.LANDING;
    else state = ANIM.IDLE;

    this.animator.setState(state);
    this.animator.update(dt, {
      speedRatio: this.speedRatio,
      airborne: !this.onGround,
      kickProgress: this.kickTimer >= 0 ? this.kickTimer / PLAYER.KICK_DURATION : 0,
      facing: this.facing
    });
  }

  /** Hapi fizik (thirret nga PhysicsWorld me hap fiks). */
  integrate(h, weather) {
    const control = this.onGround ? 1 : PLAYER.AIR_CONTROL;
    const target = this.moveDir * this.maxSpeed;

    if (this.moveDir !== 0 && !this.frozen) {
      const accel = PLAYER.ACCELERATION * control;
      this.velocity.x += clamp(target - this.velocity.x, -accel * h, accel * h);
    } else if (this.onGround) {
      applyGroundFriction(this, h, weather, 2.6);
    }

    applyGravity(this, h, weather);
    applyWind(this, h, weather, this.onGround ? 0.05 : 0.35);
    this.position.addScaled_(this.velocity, h);

    // Toka.
    this.wasOnGround = this.onGround;
    if (this.position.y >= WORLD.GROUND_Y) {
      this.position.y = WORLD.GROUND_Y;
      if (this.velocity.y > 320 && !this.wasOnGround) Audio.play('land');
      this.velocity.y = 0;
      this.onGround = true;
    } else {
      this.onGround = false;
    }

    // Kufijtë anësorë.
    this.position.x = clamp(this.position.x, 46, WORLD.WIDTH - 46);
    this.syncToHead();
  }

  /** Përditëson pozicionin e trupit të kokës nga këmbët. */
  syncToHead() {
    this.headBody.position.set(this.position.x, this.position.y + HEAD_OFFSET_Y);
  }

  /** Rikthen pozicionin e këmbëve pas zgjidhjes së përplasjes së kokës. */
  syncFromHead() {
    this.position.x = clamp(this.headBody.position.x, 46, WORLD.WIDTH - 46);
    this.position.y = Math.min(WORLD.GROUND_Y, this.headBody.position.y - HEAD_OFFSET_Y);
    this.syncToHead();
  }

  /** Përplasja e topit me atleten (delegohet te moduli i goditjes). */
  resolveLeg(ball, weather) {
    return resolveFootContact(this, ball, weather);
  }

  /** Feston një gol. */
  celebrate(duration = 2.2) {
    this.celebrating = duration;
  }

  /** Cakton rezultatin final (ndikon animacionin). */
  setResult(result) {
    this.result = result;
  }

  /** Kthen lojtarin në pozicionin fillestar. */
  reset() {
    this.position.set(this.homeX, WORLD.GROUND_Y);
    this.velocity.set(0, 0);
    this.kickTimer = -1;
    this.kickCooldown = 0;
    this.result = null;
    this.celebrating = 0;
    this.superGlow = 0;
    this.syncToHead();
  }

  /** Vizatim. */
  renderShadow(ctx) { renderPlayerShadow(ctx, this); }

  render(ctx) {
    const head = Assets.head(this.character.id, this.animator.expression);
    renderPlayer(ctx, this, head);
  }
}
