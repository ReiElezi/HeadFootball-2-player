/**
 * ui/scoreboard.js
 * Tabela e rezultatit në krye: emri i ekipit majtas, rezultati, kronometri,
 * rezultati, emri i ekipit djathtas — plus banderolat e golit.
 */

import { WORLD } from '../constants.js';
import { Assets } from '../assets.js';
import { alpha, darken, roundRect, outlinedText } from '../art/artUtils.js';

const BOARD = { w: 760, h: 96, y: 26 };

export class Scoreboard {
  /**
   * @param {object} teamA ekipi i majtë
   * @param {object} teamB ekipi i djathtë
   */
  constructor(teamA, teamB) {
    this.teamA = teamA;
    this.teamB = teamB;
    this.scoreA = 0;
    this.scoreB = 0;
    /** Animacioni i pulsimit kur shënohet gol. */
    this.pulse = { a: 0, b: 0 };
    this.bannerTime = 0;
    this.bannerText = '';
    this.bannerColor = '#ffffff';
  }

  /** Regjistron një gol dhe nis animacionin. */
  addGoal(side) {
    if (side === 'a') { this.scoreA++; this.pulse.a = 1; }
    else { this.scoreB++; this.pulse.b = 1; }
  }

  /** Shfaq një banderolë të madhe (GOAL!, PENALTY, FULL TIME...). */
  showBanner(text, color = '#ffd54a', duration = 2.4) {
    this.bannerText = text;
    this.bannerColor = color;
    this.bannerTime = duration;
  }

  reset() {
    this.scoreA = 0;
    this.scoreB = 0;
    this.pulse.a = this.pulse.b = 0;
    this.bannerTime = 0;
  }

  update(dt) {
    this.pulse.a = Math.max(0, this.pulse.a - dt * 1.8);
    this.pulse.b = Math.max(0, this.pulse.b - dt * 1.8);
    this.bannerTime = Math.max(0, this.bannerTime - dt);
  }

  /**
   * Vizaton tabelën.
   * @param {CanvasRenderingContext2D} ctx
   * @param {object} timer instanca e MatchTimer
   */
  render(ctx, timer) {
    const x = (WORLD.WIDTH - BOARD.w) / 2;
    ctx.save();

    // Paneli kryesor.
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 8;
    const g = ctx.createLinearGradient(0, BOARD.y, 0, BOARD.y + BOARD.h);
    g.addColorStop(0, 'rgba(16,22,34,0.95)');
    g.addColorStop(1, 'rgba(8,12,20,0.95)');
    ctx.fillStyle = g;
    roundRect(ctx, x, BOARD.y, BOARD.w, BOARD.h, 18);
    ctx.fill();
    ctx.shadowColor = 'transparent';

    // Korniza me ngjyrat e ekipeve.
    ctx.lineWidth = 4;
    const border = ctx.createLinearGradient(x, 0, x + BOARD.w, 0);
    border.addColorStop(0, this.teamA.colors.primary);
    border.addColorStop(0.5, 'rgba(255,255,255,0.35)');
    border.addColorStop(1, this.teamB.colors.primary);
    ctx.strokeStyle = border;
    roundRect(ctx, x, BOARD.y, BOARD.w, BOARD.h, 18);
    ctx.stroke();

    this._renderTeam(ctx, this.teamA, x + 22, 'left');
    this._renderTeam(ctx, this.teamB, x + BOARD.w - 22, 'right');
    this._renderScores(ctx, x);
    this._renderTimer(ctx, timer);

    ctx.restore();

    if (this.bannerTime > 0) this._renderBanner(ctx);
  }

  /** Stema + emri i ekipit. */
  _renderTeam(ctx, team, x, align) {
    const crest = Assets.crest(team.id, 200);
    const size = 66;
    const cy = BOARD.y + BOARD.h / 2;
    const crestX = align === 'left' ? x : x - size;
    ctx.drawImage(crest, crestX, cy - size / 2, size, size);

    ctx.font = 'bold 30px "Rajdhani", sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = align;
    ctx.fillStyle = '#f2f5fb';
    const textX = align === 'left' ? x + size + 14 : x - size - 14;
    ctx.fillText(team.short, textX, cy - 12);

    ctx.font = '18px "Rajdhani", sans-serif';
    ctx.fillStyle = alpha('#ffffff', 0.6);
    ctx.fillText(team.city.toUpperCase(), textX, cy + 16);
  }

  /** Rezultatet me pulsim. */
  _renderScores(ctx, x) {
    const cy = BOARD.y + BOARD.h / 2;
    const centerX = x + BOARD.w / 2;

    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';

    const drawScore = (value, px, pulse, color) => {
      const scale = 1 + pulse * 0.45;
      ctx.save();
      ctx.translate(px, cy - 8);
      ctx.scale(scale, scale);
      outlinedText(ctx, String(value), 0, 0, {
        font: 'bold 56px "Rajdhani", Impact, sans-serif',
        fill: pulse > 0 ? color : '#ffffff',
        stroke: 'rgba(0,0,0,0.85)', lineWidth: 7
      });
      ctx.restore();
    };

    drawScore(this.scoreA, centerX - 96, this.pulse.a, this.teamA.colors.accent);
    drawScore(this.scoreB, centerX + 96, this.pulse.b, this.teamB.colors.accent);

    ctx.fillStyle = alpha('#ffffff', 0.35);
    ctx.font = 'bold 40px "Rajdhani", sans-serif';
    ctx.fillText('–', centerX, cy - 8);
  }

  /** Kronometri poshtë rezultatit. */
  _renderTimer(ctx, timer) {
    const centerX = WORLD.WIDTH / 2;
    const y = BOARD.y + BOARD.h - 16;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const critical = timer.isCritical;
    ctx.fillStyle = critical ? '#ff4d5a' : '#8ee6ff';
    ctx.font = `bold ${critical ? 34 : 30}px "Rajdhani", monospace`;
    ctx.fillText(timer.text, centerX, y);

    // Shiriti i progresit.
    const w = 220, h = 5;
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    roundRect(ctx, centerX - w / 2, y + 18, w, h, 3);
    ctx.fill();
    ctx.fillStyle = critical ? '#ff4d5a' : '#8ee6ff';
    roundRect(ctx, centerX - w / 2, y + 18, w * (1 - timer.progress), h, 3);
    ctx.fill();
    ctx.restore();
  }

  /** Banderola e madhe (GOAL!). */
  _renderBanner(ctx) {
    const t = Math.min(1, this.bannerTime / 0.35);
    const scale = 0.7 + t * 0.4 + Math.sin(this.bannerTime * 12) * 0.03;
    ctx.save();
    ctx.globalAlpha = Math.min(1, this.bannerTime * 2.2);
    ctx.translate(WORLD.WIDTH / 2, WORLD.HEIGHT * 0.34);
    ctx.scale(scale, scale);
    outlinedText(ctx, this.bannerText, 0, 0, {
      font: 'bold 150px "Rajdhani", Impact, sans-serif',
      fill: this.bannerColor, stroke: '#0a0f18', lineWidth: 16
    });
    ctx.restore();
  }
}
