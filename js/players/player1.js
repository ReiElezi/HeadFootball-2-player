/**
 * players/player1.js
 * Lojtari 1: fillon majtas dhe shikon GJITHMONË djathtas.
 * Kontrollet: ← → lëvizje, ↑ kërcim, P goditje.
 */

import { Player } from './player.js';
import { WORLD } from '../constants.js';

export class Player1 extends Player {
  constructor(characterId, teamId) {
    super({
      characterId,
      teamId,
      facing: 1,                       // asnjëherë nuk kthen shpinën
      x: WORLD.WIDTH * 0.28,
      slot: 'P1'
    });
    this.side = 'left';
    /** Porta që mbron ky lojtar. */
    this.defendsSide = 'left';
    /** Porta ku shënon. */
    this.attacksSide = 'right';
  }

  /** Emri i shfaqur në scoreboard. */
  get displayName() {
    return this.team.short;
  }
}
