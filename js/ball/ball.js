/**
 * ball/ball.js
 * Topi — graviteti vepron GJITHMONË, ndaj topi bie e qetësohet natyrshëm.
 *
 * Goditja e niset në këndin e dhënë nga atletja (0°–68°) dhe topi ndjek
 * pikërisht atë drejtim: pa efekt Magnus, pa erë anësore, pa devijime —
 * e vetmja forcë që e kthen poshtë është graviteti.
 */

import { Vec2 } from '../physics/vector.js';
import { BALL, PHYSICS, WORLD } from '../constants.js';
import { applyAirFriction, applyGroundFriction } from '../physics/gravity.js';
import { updateRotation, resetSpin, reflectSpin } from './spin.js';
import { getBall } from '../data/balls.js';
import { Assets } from '../assets.js';
import { alpha } from '../art/artUtils.js';

/** Gjatësia maksimale e gjurmës. */
const TRAIL_MAX = 22;

export class Ball {
  /** @param {string} ballId id-ja e llojit të topit */
  constructor(ballId = 'classic') {
    this.position = new Vec2(WORLD.WIDTH / 2, WORLD.CEILING_Y + 60);
    this.velocity = new Vec2(0, 0);
    this.radius = BALL.RADIUS;
    this.spin = 0;
    this.rotation = 0;
    this.isStatic = false;
    /** Sa kohë topi nuk mund të kontrollohet (pas një përplasjeje të fortë). */
    this.trapCooldown = 0;
    this.trail = [];
    this.lastKickedBy = null;
    this.setType(ballId);
  }

  /** Ndryshon llojin e topit (masë, shpejtësi, teksturë). */
  setType(ballId) {
    this.def = getBall(ballId);
    this.mass = BALL.MASS * this.def.physics.mass;
    this.dragScale = this.def.physics.drag;
    this.texture = Assets.ballTexture(this.def.id);
    this.trail.length = 0;
  }

  /** A prek tokën. */
  get onGround() {
    return this.position.y + this.radius >= WORLD.GROUND_Y - 0.6;
  }

  get speed() { return this.velocity.length; }

  /**
   * Një hap integrimi: gravitet + fërkim i lehtë.
   * Asnjë forcë anësore — drejtimi horizontal ndryshon vetëm nga përplasjet.
   */
  integrate(h, weather) {
    // Para bilbilit topi qëndron i palëvizshëm në pikën e nisjes.
    if (this._pending) return;

    this.velocity.y += PHYSICS.BALL_GRAVITY * (weather.gravity ?? 1) * h;
    applyAirFriction(this, h, weather);
    if (this.onGround) applyGroundFriction(this, h, weather, PHYSICS.ROLL_FRICTION);

    this.position.addScaled_(this.velocity, h);
    this.enforceSpeedLimits();
    this._settle();
    updateRotation(this, h);
  }

  /**
   * Topi ndalon vërtet: kur rrokulliset ngadalë mbi bar, shpejtësia bie
   * në zero dhe ai qëndron i palëvizshëm derisa ta prekë dikush.
   */
  _settle() {
    if (!this.onGround) return;
    if (Math.abs(this.velocity.y) < PHYSICS.REST_SPEED) this.velocity.y = 0;
    if (this.velocity.length < PHYSICS.REST_SPEED) {
      this.velocity.set(0, 0);
      this.spin = 0;
    }
  }

  /** A është topi i ndalur mbi bar. */
  get isResting() {
    return this.onGround && this.velocity.length < 1;
  }

  /** Mban shpejtësinë brenda kufirit — topi nuk fluturon si raketë. */
  enforceSpeedLimits() {
    const speed = this.velocity.length;
    if (speed > PHYSICS.MAX_BALL_SPEED) {
      this.velocity.scale_(PHYSICS.MAX_BALL_SPEED / speed);
    }
  }

  /** Alias historik — përdoret nga lojtarët dhe motori fizik. */
  clampSpeed() { this.enforceSpeedLimits(); }

  /** Rrotullimi vizual pas reflektimit nga një mur. */
  onWallHit() { reflectSpin(this); }

  /** Thirret nga bota kur topi prek tokën. */
  onGroundHit() { this.enforceSpeedLimits(); }

  /**
   * Aplikon një impuls (përdoret nga koka dhe atletja).
   * @param {Vec2} impulse
   * @param {object} source lojtari burim
   */
  applyImpulse(impulse, source = null) {
    this.velocity.addScaled_(impulse, 1 / this.mass);
    this.enforceSpeedLimits();
    this.lastKickedBy = source;
  }

  /**
   * Shënon lojtarin e fundit që preku topin dhe, nëse goditja ishte e fortë,
   * bllokon kontrollin për pak — topi duhet të largohet përpara se dikush
   * ta ndalojë sërish te këmbët.
   * @param {object} source lojtari
   * @param {number} approach shpejtësia e përplasjes
   */
  deflect(source = null, approach = 0) {
    this.lastKickedBy = source;
    if (approach > PHYSICS.SOFT_HIT_SPEED) {
      this.trapCooldown = Math.max(this.trapCooldown, 0.16 + approach / 2600);
    }
  }

  /** Zvogëlon kohëmatësit e topit (thirret një herë për frame). */
  tick(dt) {
    this.trapCooldown = Math.max(0, this.trapCooldown - dt);
  }

  /**
   * Cakton drejtimin e goditjes: shpejtësi + kënd (radianë) mbi tokë.
   * @param {number} speed
   * @param {number} angle 0 = rrafsh me tokën, pozitiv = lart
   * @param {number} direction 1 djathtas, -1 majtas
   */
  launch(speed, angle, direction, source = null) {
    this.velocity.set(
      Math.cos(angle) * speed * direction,
      -Math.sin(angle) * speed
    );
    this.enforceSpeedLimits();
    this.lastKickedBy = source;
  }

  /**
   * Nisja e ndeshjes: topi qëndron lart mbi qendër dhe pret bilbilin,
   * pastaj bie drejt poshtë.
   * @param {number} x pozicioni horizontal i rënies
   */
  dropFrom(x = WORLD.WIDTH / 2) {
    this.position.set(x, WORLD.CEILING_Y + 40);
    this.velocity.set(0, 0);
    this._pending = new Vec2(0, BALL.DROP_SPEED);
    resetSpin(this);
    this.trail.length = 0;
    this.lastKickedBy = null;
  }

  /**
   * Rinisja pas golit: topi niset mbi lojtarin që shënoi dhe bën një HARK
   * të lartë mbi qendër, duke zbritur te lojtari që e pësoi golin.
   * @param {number} fromX pika e nisjes
   * @param {number} toX pika ku duhet të bjerë
   */
  serveArc(fromX, toX) {
    const flight = 1.5;                        // kohëzgjatja e harkut (s)
    const y0 = WORLD.GROUND_Y - 300;           // mbi kokën e shënuesit
    // Zbret saktësisht në lartësinë e kokës së pritësit → e merr ai në kontroll.
    const yEnd = WORLD.GROUND_Y - 118;
    const g = PHYSICS.BALL_GRAVITY;

    this.position.set(fromX, y0);
    this.velocity.set(0, 0);
    this._pending = new Vec2(
      (toX - fromX) / flight,
      (yEnd - y0 - 0.5 * g * flight * flight) / flight
    );
    resetSpin(this);
    this.trail.length = 0;
    this.lastKickedBy = null;
  }

  /** Bilbili: topi merr lëvizjen e përgatitur. */
  release() {
    if (this._pending) {
      this.velocity.copy(this._pending);
      this._pending = null;
    }
  }

  /** A pret topi ende bilbilin. */
  get isWaiting() {
    return Boolean(this._pending);
  }

  /** Përditëson gjurmën vizuale. */
  updateTrail(dt) {
    if (!this.def.trail.enabled) return;
    this.trail.push({ x: this.position.x, y: this.position.y, life: 0.42 });
    if (this.trail.length > TRAIL_MAX) this.trail.shift();
    for (let i = this.trail.length - 1; i >= 0; i--) {
      this.trail[i].life -= dt;
      if (this.trail[i].life <= 0) this.trail.splice(i, 1);
    }
  }

  /** Hija mbi bar (varet nga lartësia e topit). */
  renderShadow(ctx) {
    const height = WORLD.GROUND_Y - (this.position.y + this.radius);
    const t = Math.max(0.12, Math.min(1, 1 - height / 620));
    ctx.save();
    ctx.globalAlpha = 0.32 * t;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(this.position.x, WORLD.GROUND_Y + 6, this.radius * (0.5 + t * 0.8), this.radius * 0.30 * t, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /** Vizaton topin: gjurmë, teksturë e rrotulluar, shkëlqim dhe hije. */
  render(ctx) {
    this._renderTrail(ctx);

    const r = this.radius;
    ctx.save();
    ctx.translate(this.position.x, this.position.y);
    ctx.rotate(this.rotation);
    ctx.drawImage(this.texture, -r, -r, r * 2, r * 2);
    ctx.rotate(-this.rotation);

    // Shkëlqim dhe hije statike (nuk rrotullohen me topin).
    const g = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r * 1.05);
    g.addColorStop(0, 'rgba(255,255,255,0.34)');
    g.addColorStop(0.5, 'rgba(255,255,255,0)');
    g.addColorStop(1, 'rgba(0,0,0,0.35)');
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
  }

  /** Gjurma e topit (vetëm për topat me trail). */
  _renderTrail(ctx) {
    if (!this.def.trail.enabled || this.trail.length < 2) return;
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 1; i < this.trail.length; i++) {
      const a = this.trail[i - 1], b = this.trail[i];
      const t = i / this.trail.length;
      ctx.strokeStyle = alpha(this.def.trail.color, 0.5 * t * (b.life / 0.42));
      ctx.lineWidth = this.radius * 1.5 * t;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    ctx.restore();
  }
}
