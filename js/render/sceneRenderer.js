/**
 * render/sceneRenderer.js
 * Vizatimi i skenës së ndeshjes në rendin e duhur të shtresave:
 * sfond → rrjetat e portave → hije → entitete → shtylla → efekte → HUD.
 * Mbahet ndaras nga logjika e lojës (Clean Architecture).
 */

import { Config } from '../config.js';

/**
 * Vizaton një frame të plotë të ndeshjes.
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} game instanca e lojës
 */
export function renderScene(ctx, game) {
  ctx.save();

  // Dridhja e ekranit (gol, shtyllë, goditje speciale).
  if (game.shake > 0) {
    const s = game.shake * 14;
    ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }

  game.field.renderBackground(ctx);
  for (const goal of game.goals) goal.renderBack(ctx);

  if (Config.get('shadows')) {
    for (const p of game.players) p.renderShadow(ctx);
    game.ball.renderShadow(ctx);
  }

  for (const p of game.players) p.render(ctx);
  game.ball.render(ctx);

  for (const goal of game.goals) goal.renderFront(ctx);
  game.particles.render(ctx);
  game.field.renderForeground(ctx);
  game.field.renderGoalFlash(ctx, game.flash);

  ctx.restore();

  // HUD-i qëndron i palëvizshëm mbi dridhjen.
  game.scoreboard.render(ctx, game.timer);
}
