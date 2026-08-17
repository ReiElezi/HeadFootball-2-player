/**
 * ui/particles.js
 * Sistemi i grimcave me object pooling: pluhur, tym, shkëndija, konfeti,
 * shpërthim goli dhe gjurmë drite. Zero alokime gjatë lojës.
 */

import { WORLD } from '../constants.js';
import { alpha } from '../art/artUtils.js';
import { Config } from '../config.js';

const POOL_SIZE = 900;

/** Një grimcë e vetme (struktura mbahet e sheshtë për performancë). */
function createParticle() {
  return {
    active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 1,
    size: 4, color: '#fff', gravity: 900, drag: 0.6, spin: 0, rotation: 0,
    shape: 'circle', fade: true, glow: false
  };
}

export class ParticleSystem {
  constructor(size = POOL_SIZE) {
    this.pool = Array.from({ length: size }, createParticle);
    this.cursor = 0;
  }

  /** Merr grimcën e ardhshme të lirë (rirotullim i pool-it). */
  _next() {
    for (let i = 0; i < this.pool.length; i++) {
      const p = this.pool[this.cursor];
      this.cursor = (this.cursor + 1) % this.pool.length;
      if (!p.active) return p;
    }
    return this.pool[this.cursor];
  }

  /** Emeton një grimcë me parametra të dhënë. */
  emit(options) {
    if (!Config.get('particles')) return null;
    const p = this._next();
    Object.assign(p, {
      active: true, life: options.life ?? 0.8, maxLife: options.life ?? 0.8,
      gravity: 900, drag: 0.6, spin: 0, rotation: 0, shape: 'circle',
      fade: true, glow: false, size: 4, color: '#ffffff'
    }, options);
    return p;
  }

  /** Pluhur nga këmbët gjatë vrapimit/uljes. */
  dust(x, y, direction = 1, amount = 6, colors = ['#d8c9a8']) {
    for (let i = 0; i < amount; i++) {
      this.emit({
        x: x + (Math.random() - 0.5) * 26, y: y - 4,
        vx: -direction * (60 + Math.random() * 140), vy: -40 - Math.random() * 130,
        size: 4 + Math.random() * 7, life: 0.45 + Math.random() * 0.35,
        color: colors[Math.floor(Math.random() * colors.length)],
        gravity: 620, drag: 1.6
      });
    }
  }

  /** Copëza bari nga goditja e fortë. */
  divots(x, y, colors, amount = 10) {
    for (let i = 0; i < amount; i++) {
      this.emit({
        x, y: y - 2,
        vx: (Math.random() - 0.5) * 420, vy: -180 - Math.random() * 320,
        size: 3 + Math.random() * 5, life: 0.6 + Math.random() * 0.4,
        color: colors[Math.floor(Math.random() * colors.length)],
        shape: 'rect', spin: (Math.random() - 0.5) * 14, gravity: 1500, drag: 0.4
      });
    }
  }

  /** Shkëndija nga goditja e topit. */
  sparks(x, y, color = '#ffd88a', amount = 14, power = 1) {
    for (let i = 0; i < amount; i++) {
      const a = Math.random() * Math.PI * 2;
      const speed = (140 + Math.random() * 380) * power;
      this.emit({
        x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed,
        size: 3 + Math.random() * 4, life: 0.3 + Math.random() * 0.3,
        color, gravity: 420, drag: 2.2, glow: true
      });
    }
  }

  /** Tym i lehtë (pas goditjeve speciale). */
  smoke(x, y, amount = 8) {
    for (let i = 0; i < amount; i++) {
      this.emit({
        x: x + (Math.random() - 0.5) * 40, y: y + (Math.random() - 0.5) * 30,
        vx: (Math.random() - 0.5) * 60, vy: -30 - Math.random() * 60,
        size: 16 + Math.random() * 24, life: 0.9 + Math.random() * 0.6,
        color: 'rgba(220,220,230,1)', gravity: -40, drag: 1.1
      });
    }
  }

  /** Shpërthimi i golit: unazë shkëndijash + tym + konfeti. */
  goalExplosion(x, y, colors) {
    for (let i = 0; i < 46; i++) {
      const a = (i / 46) * Math.PI * 2;
      const speed = 320 + Math.random() * 460;
      this.emit({
        x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed * 0.8,
        size: 5 + Math.random() * 7, life: 0.7 + Math.random() * 0.5,
        color: colors[i % colors.length], gravity: 500, drag: 1.4, glow: true
      });
    }
    this.smoke(x, y, 12);
    this.confetti(colors, 70);
  }

  /** Konfeti që bie nga lart. */
  confetti(colors, amount = 60) {
    for (let i = 0; i < amount; i++) {
      this.emit({
        x: Math.random() * WORLD.WIDTH, y: -20 - Math.random() * 300,
        vx: (Math.random() - 0.5) * 160, vy: 90 + Math.random() * 190,
        size: 8 + Math.random() * 10, life: 2.6 + Math.random() * 2.2,
        color: colors[Math.floor(Math.random() * colors.length)],
        shape: 'rect', spin: (Math.random() - 0.5) * 12, gravity: 180, drag: 0.5
      });
    }
  }

  /** Përditëson të gjitha grimcat aktive. */
  update(dt) {
    for (const p of this.pool) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) { p.active = false; continue; }
      p.vy += p.gravity * dt;
      const drag = Math.exp(-p.drag * dt);
      p.vx *= drag;
      p.vy *= drag;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rotation += p.spin * dt;
      // Grimcat ndalen mbi bar.
      if (p.y > WORLD.GROUND_Y && p.vy > 0 && p.shape !== 'rect') {
        p.y = WORLD.GROUND_Y;
        p.vy *= -0.32;
        p.vx *= 0.7;
      }
    }
  }

  /** Vizaton grimcat. */
  render(ctx) {
    ctx.save();
    for (const p of this.pool) {
      if (!p.active) continue;
      const t = p.life / p.maxLife;
      ctx.globalAlpha = p.fade ? Math.max(0, Math.min(1, t)) : 1;
      if (p.glow) ctx.globalCompositeOperation = 'lighter';

      ctx.fillStyle = p.color.startsWith('rgba') ? p.color : alpha(p.color, 1);
      if (p.shape === 'rect') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (p.shape === 'circle' ? t * 0.5 + 0.5 : 1), 0, Math.PI * 2);
        ctx.fill();
      }
      if (p.glow) ctx.globalCompositeOperation = 'source-over';
    }
    ctx.restore();
  }

  /** Fshin të gjitha grimcat. */
  clear() {
    for (const p of this.pool) p.active = false;
  }

  /** Numri i grimcave aktive (debug). */
  get activeCount() {
    return this.pool.reduce((n, p) => n + (p.active ? 1 : 0), 0);
  }
}
