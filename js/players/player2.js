/**
 * players/player2.js
 * Lojtari 2: fillon djathtas dhe shikon GJITHMONË majtas.
 * Kontrollet: A D lëvizje, W kërcim, Space goditje (ose AI).
 */

import { Player } from './player.js';
import { WORLD } from '../constants.js';

export class Player2 extends Player {
  constructor(characterId, teamId) {
    super({
      characterId,
      teamId,
      facing: -1,                      // asnjëherë nuk kthen shpinën
      x: WORLD.WIDTH * 0.72,
      slot: 'P2'
    });
    this.side = 'right';
    this.defendsSide = 'right';
    this.attacksSide = 'left';
  }

  get displayName() {
    return this.team.short;
  }
}
