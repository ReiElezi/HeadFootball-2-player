/**
 * effects.js
 * Lidh ngjarjet e motorit fizik me tinguj, grimca dhe dridhje ekrani.
 * Kështu fizika mbetet e pastër dhe e patestueshme nga prezantimi.
 */

import { WORLD } from './constants.js';
import { Audio } from './audio.js';

export class MatchEffects {
  /**
   * @param {object} game instanca e lojës (për particles, field, shake)
   */
  constructor(game) {
    this.game = game;
  }

  /** Regjistron të gjithë dëgjuesit te bota fizike. */
  bind(physics) {
    physics.on('groundHit', (e) => this.onGround(e));
    physics.on('wallHit', (e) => this.onWall(e));
    physics.on('headHit', (e) => this.onHead(e));
    physics.on('postHit', (e) => this.onPost(e));
  }

  /** Topi prek barin. */
  onGround({ impact, x }) {
    Audio.play('bounce', { power: Math.min(1.5, impact / 700) });
    if (impact > 420) {
      this.game.particles.divots(x, WORLD.GROUND_Y, this.game.field.grassColors, 8);
    }
  }

  /** Topi prek murin ose tavanin. */
  onWall({ impact }) {
    Audio.play('bounce', { power: Math.min(1.4, impact / 800) });
  }

  /** Topi prek kokën e një lojtari. */
  onHead({ impact, point, player }) {
    Audio.play('bounce', { power: Math.min(1.5, impact / 600) });
    this.game.particles.sparks(point.x, point.y, player.team.colors.accent, 8, 0.6);
  }

  /** Topi prek shtyllën ose traversën. */
  onPost({ type, point, impact }) {
    if (impact < 60) return;
    Audio.play('bounce', { power: 1.2 });
    this.game.particles.sparks(point.x, point.y, '#ffffff', 12, 0.9);
    this.game.shake = Math.min(1, impact / 900);
    if (type === 'crossbar') this.game.scoreboard.showBanner('CROSSBAR!', '#ffffff', 1.1);
  }

  /** Efektet e një goditjeje me atlete. */
  onKick(player, ball, isSuper) {
    const accent = player.team.colors.accent;
    this.game.particles.sparks(ball.position.x, ball.position.y, accent,
      isSuper ? 26 : 10, isSuper ? 1.5 : 0.8);
    if (isSuper) {
      this.game.particles.smoke(ball.position.x, ball.position.y, 10);
      this.game.shake = Math.max(this.game.shake, 0.6);
    }
    if (player.onGround) {
      this.game.particles.dust(player.position.x, WORLD.GROUND_Y, player.facing, 5,
        this.game.field.grassColors);
    }
  }

  /** Shpërthimi i golit. */
  onGoal(scorer, ball) {
    const c = scorer.team.colors;
    this.game.particles.goalExplosion(ball.position.x, ball.position.y,
      [c.primary, c.secondary, c.accent, '#ffffff']);
    this.game.flash = 1;
    this.game.shake = 1;
  }

  /** Konfeti për fituesin. */
  onWin(winner) {
    const c = winner.team.colors;
    this.game.particles.confetti([c.primary, c.accent, '#ffffff'], 120);
  }
}
