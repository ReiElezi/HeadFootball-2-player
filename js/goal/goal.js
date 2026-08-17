/**
 * goal/goal.js
 * Porta: shtylla, traversë dhe rrjetë me fizikë reale.
 * Rrjeta absorbon energjinë (topi nuk kthehet si nga muri) dhe deformohet
 * vizualisht kur topi është brenda saj.
 */

import { GOAL, WORLD, PHYSICS } from '../constants.js';
import { circleVsRect } from '../physics/collision.js';
import { alpha, darken } from '../art/artUtils.js';

export class Goal {
  /** @param {'left'|'right'} side */
  constructor(side) {
    this.side = side;
    this.width = GOAL.WIDTH;
    this.height = GOAL.HEIGHT;
    this.top = WORLD.GROUND_Y - GOAL.HEIGHT;
    this.x = side === 'left' ? 0 : WORLD.WIDTH - GOAL.WIDTH;
    /** Vija e portës: plani vertikal që topi duhet ta kalojë tërësisht. */
    this.lineX = side === 'left' ? GOAL.WIDTH : WORLD.WIDTH - GOAL.WIDTH;
    /** Deformimi i rrjetës (0..1) për animacion. */
    this.netShake = 0;
    this.netImpact = { x: 0, y: 0 };
  }

  /** Traversa si drejtkëndësh koliduese. */
  get crossbar() {
    return { x: this.x, y: this.top - GOAL.POST_THICKNESS, w: this.width, h: GOAL.POST_THICKNESS };
  }

  /** A ndodhet topi brenda hapësirës së portës. */
  contains(ball) {
    const insideX = this.side === 'left'
      ? ball.position.x < this.lineX
      : ball.position.x > this.lineX;
    return insideX && ball.position.y > this.top;
  }

  /**
   * Zgjidh përplasjet e topit me strukturën e portës.
   * @returns {{normal, impact, point, type}|null}
   */
  resolveCollisions(ball, weather) {
    // 1) Traversa.
    const bar = circleVsRect(ball, this.crossbar, PHYSICS.RESTITUTION_POST * weather.bounce);
    if (bar && bar.impact > 30) {
      ball.spin *= 0.6;
      return { ...bar, type: 'crossbar' };
    }

    // 2) Shtylla e përparme (kreu i traversës) — pjesa vertikale mbi vijë.
    const postRect = {
      x: this.side === 'left' ? this.lineX - GOAL.POST_THICKNESS : this.lineX,
      y: this.top - GOAL.POST_THICKNESS,
      w: GOAL.POST_THICKNESS,
      h: GOAL.POST_THICKNESS * 1.6
    };
    const post = circleVsRect(ball, postRect, PHYSICS.RESTITUTION_POST * weather.bounce);
    if (post && post.impact > 30) return { ...post, type: 'post' };

    // 3) Rrjeta: brenda portës energjia thithet fort.
    if (this.contains(ball)) {
      this._absorb(ball);
      return null;
    }
    return null;
  }

  /** Rrjeta thith shpejtësinë dhe rrotullimin e topit. */
  _absorb(ball) {
    const damping = Math.exp(-6.5 * (1 / 120));
    ball.velocity.x *= damping;
    ball.velocity.y *= damping;
    ball.spin *= damping;
    const depth = this.side === 'left'
      ? (this.lineX - ball.position.x) / this.width
      : (ball.position.x - this.lineX) / this.width;
    this.netShake = Math.max(this.netShake, Math.min(1, depth * 1.4));
    this.netImpact.x = ball.position.x;
    this.netImpact.y = ball.position.y;
  }

  /** Zbutja e animacionit të rrjetës. */
  update(dt) {
    this.netShake = Math.max(0, this.netShake - dt * 1.1);
  }

  /** Shkakton dridhjen e rrjetës (pas golit). */
  shake(x, y) {
    this.netShake = 1;
    this.netImpact.x = x;
    this.netImpact.y = y;
  }

  /** Rrjeta dhe shtyllat e pasme — vizatohen PARA entiteteve. */
  renderBack(ctx) {
    const inner = this.side === 'left' ? 0 : WORLD.WIDTH - this.width;
    ctx.save();

    // Sfondi i brendshëm i portës (hije).
    ctx.fillStyle = 'rgba(8,14,20,0.30)';
    ctx.fillRect(inner, this.top, this.width, this.height);

    this._drawNet(ctx, inner);

    // Shtylla e pasme.
    ctx.fillStyle = '#f2f4f8';
    const backX = this.side === 'left' ? 0 : WORLD.WIDTH - GOAL.POST_THICKNESS;
    ctx.fillRect(backX, this.top, GOAL.POST_THICKNESS, this.height);
    ctx.restore();
  }

  /** Rrjeta me qeliza dhe deformim. */
  _drawNet(ctx, inner) {
    const cell = GOAL.NET_CELL;
    const shake = this.netShake;
    ctx.save();
    ctx.strokeStyle = alpha('#ffffff', 0.42);
    ctx.lineWidth = 1.6;

    for (let x = inner; x <= inner + this.width; x += cell) {
      ctx.beginPath();
      for (let y = this.top; y <= WORLD.GROUND_Y; y += 8) {
        const d = this._deform(x, y, shake);
        y === this.top ? ctx.moveTo(x + d.x, y + d.y) : ctx.lineTo(x + d.x, y + d.y);
      }
      ctx.stroke();
    }
    for (let y = this.top; y <= WORLD.GROUND_Y; y += cell) {
      ctx.beginPath();
      for (let x = inner; x <= inner + this.width; x += 8) {
        const d = this._deform(x, y, shake);
        x === inner ? ctx.moveTo(x + d.x, y + d.y) : ctx.lineTo(x + d.x, y + d.y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  /** Zhvendosja e një nyjeje rrjete nga goditja e topit. */
  _deform(x, y, shake) {
    if (shake <= 0) return { x: 0, y: 0 };
    const dx = x - this.netImpact.x;
    const dy = y - this.netImpact.y;
    const dist = Math.hypot(dx, dy);
    const falloff = Math.max(0, 1 - dist / 150);
    const push = shake * falloff * 22;
    const dir = this.side === 'left' ? -1 : 1;
    return { x: dir * push, y: push * 0.25 * Math.sin(dist * 0.05) };
  }

  /** Traversa dhe shtylla e përparme — vizatohen PAS entiteteve. */
  renderFront(ctx) {
    ctx.save();
    const bar = this.crossbar;

    // Hije nën traversë.
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(bar.x, bar.y + bar.h, bar.w, 5);

    // Traversa me shkëlqim metalik.
    const g = ctx.createLinearGradient(0, bar.y, 0, bar.y + bar.h);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.45, '#e2e6ee');
    g.addColorStop(1, '#a8b0bd');
    ctx.fillStyle = g;
    ctx.fillRect(bar.x, bar.y, bar.w, bar.h);

    // Shtylla e përparme (vertikale, nga traversa deri në tokë).
    const postX = this.side === 'left' ? this.lineX - GOAL.POST_THICKNESS : this.lineX;
    const pg = ctx.createLinearGradient(postX, 0, postX + GOAL.POST_THICKNESS, 0);
    pg.addColorStop(0, '#ffffff');
    pg.addColorStop(1, '#aeb6c2');
    ctx.fillStyle = pg;
    ctx.fillRect(postX, this.top - GOAL.POST_THICKNESS, GOAL.POST_THICKNESS, this.height + GOAL.POST_THICKNESS);

    // Bazamenti.
    ctx.fillStyle = darken('#aeb6c2', 0.3);
    ctx.fillRect(postX - 6, WORLD.GROUND_Y - 6, GOAL.POST_THICKNESS + 12, 8);
    ctx.restore();
  }
}
