/**
 * physics/vector.js
 * Vektor 2D i plotë — baza e të gjithë matematikës së lojës.
 * Metodat me prapashtesën `_` modifikojnë instancën (të shpejta, pa alokim).
 */

export class Vec2 {
  constructor(x = 0, y = 0) {
    this.x = x;
    this.y = y;
  }

  /** Kopje e re. */
  clone() { return new Vec2(this.x, this.y); }

  /** Vendos komponentët. */
  set(x, y) { this.x = x; this.y = y; return this; }

  /** Kopjon nga një vektor tjetër. */
  copy(v) { this.x = v.x; this.y = v.y; return this; }

  add(v) { return new Vec2(this.x + v.x, this.y + v.y); }
  add_(v) { this.x += v.x; this.y += v.y; return this; }

  sub(v) { return new Vec2(this.x - v.x, this.y - v.y); }
  sub_(v) { this.x -= v.x; this.y -= v.y; return this; }

  scale(s) { return new Vec2(this.x * s, this.y * s); }
  scale_(s) { this.x *= s; this.y *= s; return this; }

  /** Shton v*s (integrim i shpejtë). */
  addScaled_(v, s) { this.x += v.x * s; this.y += v.y * s; return this; }

  dot(v) { return this.x * v.x + this.y * v.y; }

  /** Produkti kryq skalar (z i 3D-së). */
  cross(v) { return this.x * v.y - this.y * v.x; }

  get length() { return Math.hypot(this.x, this.y); }
  get lengthSq() { return this.x * this.x + this.y * this.y; }

  /** Normalizim jo-shkatërrues. */
  normalized() {
    const len = this.length;
    return len > 1e-8 ? new Vec2(this.x / len, this.y / len) : new Vec2(0, 0);
  }

  normalize_() {
    const len = this.length;
    if (len > 1e-8) { this.x /= len; this.y /= len; }
    return this;
  }

  /** Perpendikulari (rrotullim 90°). */
  perp() { return new Vec2(-this.y, this.x); }

  /** Kufizon gjatësinë maksimale. */
  limit_(max) {
    const lenSq = this.lengthSq;
    if (lenSq > max * max) {
      const len = Math.sqrt(lenSq);
      this.x = (this.x / len) * max;
      this.y = (this.y / len) * max;
    }
    return this;
  }

  /** Këndi në radianë. */
  get angle() { return Math.atan2(this.y, this.x); }

  /** Rrotullon vektorin. */
  rotate(rad) {
    const c = Math.cos(rad), s = Math.sin(rad);
    return new Vec2(this.x * c - this.y * s, this.x * s + this.y * c);
  }

  /** Interpolim drejt v. */
  lerp_(v, t) {
    this.x += (v.x - this.x) * t;
    this.y += (v.y - this.y) * t;
    return this;
  }

  /** Distanca deri te v. */
  distanceTo(v) { return Math.hypot(v.x - this.x, v.y - this.y); }
  distanceSqTo(v) {
    const dx = v.x - this.x, dy = v.y - this.y;
    return dx * dx + dy * dy;
  }

  /** A është pothuajse zero. */
  isZero(eps = 1e-6) { return Math.abs(this.x) < eps && Math.abs(this.y) < eps; }

  toString() { return `Vec2(${this.x.toFixed(2)}, ${this.y.toFixed(2)})`; }

  // ---- Ndihmës statikë ----
  static zero() { return new Vec2(0, 0); }
  static from(angle, length = 1) {
    return new Vec2(Math.cos(angle) * length, Math.sin(angle) * length);
  }
  static add(a, b) { return new Vec2(a.x + b.x, a.y + b.y); }
  static sub(a, b) { return new Vec2(a.x - b.x, a.y - b.y); }
  static dist(a, b) { return Math.hypot(b.x - a.x, b.y - a.y); }
}

/** Interpolim linear për skalarë. */
export const lerp = (a, b, t) => a + (b - a) * t;

/** Kufizon vlerën. */
export const clamp = (v, min, max) => (v < min ? min : v > max ? max : v);

/** Shenja e numrit (0 → 0). */
export const sign = v => (v > 0 ? 1 : v < 0 ? -1 : 0);
