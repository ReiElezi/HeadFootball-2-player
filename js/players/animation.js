/**
 * players/animation.js
 * Sistemi i animacionit: makinë gjendjesh + gjenerim proceduralisht i pozës.
 * Poza është një grup këndesh që përdoret nga renderuesi — kështu marrim
 * animacione të buta pa sprite sheet-e dhe pa kufizim frame-sh.
 */

import { ANIM } from '../constants.js';
import { EXPRESSION } from '../art/characterArt.js';
import { lerp } from '../physics/vector.js';

/** Shpejtësia e kalimit midis pozave (interpolim). */
const BLEND_SPEED = 14;

export class Animator {
  constructor() {
    this.state = ANIM.IDLE;
    this.previousState = ANIM.IDLE;
    this.time = 0;
    this.stateTime = 0;
    /** Poza aktuale (e interpoluar). */
    this.pose = basePose();
    /** Poza e synuar (e llogaritur nga gjendja). */
    this.target = basePose();
  }

  /** Ndryshon gjendjen e animacionit. */
  setState(state) {
    if (this.state === state) return;
    this.previousState = this.state;
    this.state = state;
    this.stateTime = 0;
  }

  /**
   * Përditëson animacionin.
   * @param {number} dt
   * @param {object} ctx {speedRatio, airborne, kickProgress, facing}
   */
  update(dt, ctx) {
    this.time += dt;
    this.stateTime += dt;
    computeTarget(this.state, this.time, this.stateTime, ctx, this.target);

    const t = Math.min(1, dt * BLEND_SPEED);
    // Goditja duhet të jetë e menjëhershme, pa zbutje.
    const blend = this.state === ANIM.KICK ? 1 : t;
    for (const key of Object.keys(this.pose)) {
      this.pose[key] = lerp(this.pose[key], this.target[key], blend);
    }
  }

  /** Shprehja e fytyrës që i përgjigjet gjendjes aktuale. */
  get expression() {
    switch (this.state) {
      case ANIM.CELEBRATE:
      case ANIM.WIN: return EXPRESSION.HAPPY;
      case ANIM.LOSE: return EXPRESSION.SAD;
      case ANIM.KICK: return EXPRESSION.ANGRY;
      case ANIM.JUMP:
      case ANIM.FALL: return EXPRESSION.SHOCK;
      default: return EXPRESSION.NORMAL;
    }
  }
}

/** Poza neutrale. */
export function basePose() {
  return {
    frontLeg: 0,     // radianë, + para
    backLeg: 0,
    frontKnee: 0,
    backKnee: 0,
    frontArm: 0,
    backArm: 0,
    lean: 0,         // pjerrësia e trupit
    headTilt: 0,
    bodyY: 0,        // zhvendosje vertikale (frymëmarrje, ulje)
    squash: 1        // 1 = normal, <1 = i shtypur
  };
}

/** Llogarit pozën e synuar për një gjendje. */
function computeTarget(state, time, stateTime, ctx, out) {
  const speed = ctx.speedRatio || 0;
  switch (state) {
    case ANIM.WALK: {
      const w = time * 9;
      out.frontLeg = Math.sin(w) * 0.55;
      out.backLeg = Math.sin(w + Math.PI) * 0.55;
      out.frontKnee = Math.max(0, Math.sin(w + 0.6)) * 0.5;
      out.backKnee = Math.max(0, Math.sin(w + Math.PI + 0.6)) * 0.5;
      out.frontArm = Math.sin(w + Math.PI) * 0.5;
      out.backArm = Math.sin(w) * 0.5;
      out.lean = 0.06;
      out.bodyY = Math.abs(Math.sin(w)) * -4;
      out.headTilt = Math.sin(w) * 0.03;
      out.squash = 1;
      break;
    }
    case ANIM.RUN: {
      const w = time * 14;
      out.frontLeg = Math.sin(w) * 0.95;
      out.backLeg = Math.sin(w + Math.PI) * 0.95;
      out.frontKnee = Math.max(0, Math.sin(w + 0.5)) * 0.95;
      out.backKnee = Math.max(0, Math.sin(w + Math.PI + 0.5)) * 0.95;
      out.frontArm = Math.sin(w + Math.PI) * 0.85;
      out.backArm = Math.sin(w) * 0.85;
      out.lean = 0.16;
      out.bodyY = Math.abs(Math.sin(w)) * -7;
      out.headTilt = Math.sin(w) * 0.05;
      out.squash = 1;
      break;
    }
    case ANIM.JUMP:
      out.frontLeg = -0.42; out.backLeg = 0.34;
      out.frontKnee = 0.9; out.backKnee = 0.35;
      out.frontArm = -1.15; out.backArm = -0.85;
      out.lean = -0.08; out.headTilt = -0.06;
      out.bodyY = -6; out.squash = 1.06;
      break;
    case ANIM.FALL:
      out.frontLeg = 0.30; out.backLeg = -0.24;
      out.frontKnee = 0.35; out.backKnee = 0.20;
      out.frontArm = -0.55; out.backArm = 0.35;
      out.lean = 0.05; out.headTilt = 0.05;
      out.bodyY = 0; out.squash = 0.97;
      break;
    case ANIM.LANDING: {
      const k = 1 - Math.min(1, stateTime / 0.18);
      out.frontLeg = 0.18 * k; out.backLeg = -0.18 * k;
      out.frontKnee = 0.85 * k; out.backKnee = 0.85 * k;
      out.frontArm = 0.5 * k; out.backArm = 0.5 * k;
      out.lean = 0.10 * k; out.headTilt = 0.04 * k;
      out.bodyY = 16 * k; out.squash = 1 - 0.16 * k;
      break;
    }
    case ANIM.KICK: {
      const p = ctx.kickProgress ?? 0;      // 0..1
      const swing = Math.sin(Math.min(1, p * 1.15) * Math.PI);
      out.frontLeg = -0.35 + swing * 2.15;
      out.backLeg = 0.55 - swing * 0.55;
      out.frontKnee = Math.max(0, 0.9 - swing * 1.6);
      out.backKnee = 0.25;
      out.frontArm = -0.9 - swing * 0.4;
      out.backArm = 0.85 + swing * 0.5;
      out.lean = -0.22 + swing * 0.10;
      out.headTilt = -0.10;
      out.bodyY = -4 * swing;
      out.squash = 1;
      break;
    }
    case ANIM.CELEBRATE: {
      const w = time * 8;
      out.frontLeg = Math.sin(w) * 0.35;
      out.backLeg = Math.sin(w + Math.PI) * 0.35;
      out.frontKnee = 0.3; out.backKnee = 0.3;
      out.frontArm = -2.2 + Math.sin(w) * 0.25;
      out.backArm = -2.2 + Math.sin(w + 0.6) * 0.25;
      out.lean = -0.05;
      out.headTilt = Math.sin(w * 0.5) * 0.12;
      out.bodyY = -Math.abs(Math.sin(w)) * 14;
      out.squash = 1;
      break;
    }
    case ANIM.WIN: {
      const w = time * 4;
      out.frontLeg = 0.1; out.backLeg = -0.1;
      out.frontKnee = 0.05; out.backKnee = 0.05;
      out.frontArm = -2.35; out.backArm = -1.2 + Math.sin(w) * 0.3;
      out.lean = -0.04; out.headTilt = Math.sin(w) * 0.08;
      out.bodyY = Math.sin(w) * -3; out.squash = 1;
      break;
    }
    case ANIM.LOSE: {
      const w = time * 2.2;
      out.frontLeg = 0.05; out.backLeg = -0.05;
      out.frontKnee = 0.15; out.backKnee = 0.15;
      out.frontArm = 0.4; out.backArm = 0.35;
      out.lean = 0.26; out.headTilt = 0.32;
      out.bodyY = 8 + Math.sin(w) * 2; out.squash = 0.98;
      break;
    }
    default: { // IDLE
      const w = time * 2.6;
      const idleSpeed = 1 + speed * 0.4;
      out.frontLeg = 0.06; out.backLeg = -0.06;
      out.frontKnee = 0.06; out.backKnee = 0.06;
      out.frontArm = 0.14 + Math.sin(w * idleSpeed) * 0.08;
      out.backArm = 0.10 + Math.sin(w * idleSpeed + 0.5) * 0.08;
      out.lean = 0.02;
      out.headTilt = Math.sin(w * 0.7) * 0.03;
      out.bodyY = Math.sin(w) * -2.5;
      out.squash = 1;
      break;
    }
  }
}
