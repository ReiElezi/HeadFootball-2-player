/**
 * goal/goalDetector.js
 * Zbulimi i golit: gol quhet VETËM kur topi e kalon plotësisht vijën
 * (i gjithë diametri brenda) dhe ndodhet nën traversë.
 */

export class GoalDetector {
  /** @param {Goal[]} goals portat [majtas, djathtas] */
  constructor(goals) {
    this.goals = goals;
    this.locked = false;   // parandalon zbulimin e dyfishtë të të njëjtit gol
  }

  /**
   * Kontrollon nëse topi ka hyrë plotësisht në një portë.
   * @param {object} ball
   * @returns {{side:'left'|'right', scorer:'p1'|'p2', goal:object}|null}
   */
  check(ball) {
    if (this.locked) return null;

    for (const goal of this.goals) {
      const underBar = ball.position.y - ball.radius > goal.top;
      if (!underBar) continue;

      const fullyInside = goal.side === 'left'
        ? ball.position.x + ball.radius < goal.lineX
        : ball.position.x - ball.radius > goal.lineX;

      if (fullyInside) {
        this.locked = true;
        goal.shake(ball.position.x, ball.position.y);
        return {
          side: goal.side,
          // Gol në portën e majtë → pikë për lojtarin 2 (që sulmon majtas).
          scorer: goal.side === 'left' ? 'p2' : 'p1',
          goal
        };
      }
    }
    return null;
  }

  /** Zhbllokon zbulimin pas rinisjes nga qendra. */
  reset() {
    this.locked = false;
  }

  /**
   * Sa afër është topi golit (0..1) — përdoret nga AI dhe nga efektet
   * (p.sh. rritja e emocionit të turmës).
   */
  threatLevel(ball, side) {
    const goal = this.goals.find(g => g.side === side);
    if (!goal) return 0;
    const dist = Math.abs(ball.position.x - goal.lineX);
    return Math.max(0, 1 - dist / 700);
  }
}
