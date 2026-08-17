/**
 * assets.js
 * Asset Manager: gjeneron dhe ruan në cache të gjitha grafikat procedurale.
 * Ngarkimi është "lazy" — një aset krijohet vetëm herën e parë që kërkohet,
 * ndërsa `preloadCore()` përgatit paraprakisht atë që duhet për menunë.
 */

import { renderHead, EXPRESSION } from './art/characterArt.js';
import { renderCrest } from './art/logoArt.js';
import { renderJersey } from './art/kitArt.js';
import { renderBallTexture } from './art/ballArt.js';
import { renderStadiumLayers } from './art/stadiumArt.js';
import { createGrassTexture } from './field/grass.js';
import { CHARACTERS, getCharacter } from './data/characters.js';
import { TEAMS, getTeam } from './data/teams.js';
import { BALLS, getBall } from './data/balls.js';
import { getStadium } from './data/stadiums.js';

class AssetManager {
  constructor() {
    this.cache = new Map();
    this.progress = 0;
  }

  /** Merr nga cache ose krijon me `factory`. */
  _get(key, factory) {
    let asset = this.cache.get(key);
    if (!asset) {
      asset = factory();
      this.cache.set(key, asset);
    }
    return asset;
  }

  /** Koka e një personazhi me shprehje të caktuar. */
  head(characterId, expression = EXPRESSION.NORMAL) {
    return this._get(`head:${characterId}:${expression}`, () =>
      renderHead(getCharacter(characterId).look, expression));
  }

  /** Stema e ekipit. */
  crest(teamId, size = 200) {
    return this._get(`crest:${teamId}:${size}`, () => renderCrest(getTeam(teamId), size));
  }

  /** Fanella e ekipit (bust për menu). */
  jersey(teamId, number = 10, size = 220) {
    return this._get(`jersey:${teamId}:${number}:${size}`, () =>
      renderJersey(getTeam(teamId), number, size));
  }

  /** Tekstura e topit. */
  ballTexture(ballId) {
    return this._get(`ball:${ballId}`, () => renderBallTexture(getBall(ballId)));
  }

  /** Shtresat parallax të stadiumit (varen edhe nga ekipet). */
  stadiumLayers(stadiumId, teamAId, teamBId) {
    return this._get(`stadium:${stadiumId}:${teamAId}:${teamBId}`, () =>
      renderStadiumLayers(getStadium(stadiumId), getTeam(teamAId), getTeam(teamBId)));
  }

  /** Tekstura e barit. */
  grass(stadiumId, width, height) {
    return this._get(`grass:${stadiumId}:${width}x${height}`, () =>
      createGrassTexture(getStadium(stadiumId), width, height));
  }

  /**
   * Përgatit asetet bazë të menusë me raportim progresi.
   * @param {(p:number, label:string)=>void} onProgress
   */
  async preloadCore(onProgress = () => {}) {
    const tasks = [];
    for (const team of TEAMS) {
      tasks.push([`Stema ${team.short}`, () => this.crest(team.id, 200)]);
      tasks.push([`Fanella ${team.short}`, () => this.jersey(team.id, 10, 220)]);
    }
    for (const c of CHARACTERS) {
      tasks.push([`Personazhi ${c.name}`, () => this.head(c.id, EXPRESSION.NORMAL)]);
    }
    for (const b of BALLS) {
      tasks.push([`Topi ${b.name}`, () => this.ballTexture(b.id)]);
    }

    for (let i = 0; i < tasks.length; i++) {
      const [label, fn] = tasks[i];
      fn();
      this.progress = (i + 1) / tasks.length;
      onProgress(this.progress, label);
      // Lejon riparaqitjen e ekranit të ngarkimit midis aseteve.
      if (i % 4 === 0) await nextFrame();
    }
    this.progress = 1;
  }

  /**
   * Përgatit asetet e një ndeshjeje konkrete (stadium, bar, shprehje fytyre).
   */
  async preloadMatch(setup, onProgress = () => {}) {
    const steps = [
      () => this.stadiumLayers(setup.stadium, setup.p1.team, setup.p2.team),
      () => this.grass(setup.stadium, 1920, 200),
      () => this.ballTexture(setup.p1.ball),
      () => this.ballTexture(setup.p2.ball),
      () => expressionsFor(this, setup.p1.character),
      () => expressionsFor(this, setup.p2.character)
    ];
    for (let i = 0; i < steps.length; i++) {
      steps[i]();
      onProgress((i + 1) / steps.length);
      await nextFrame();
    }
  }

  /** Pastron cache-in (p.sh. kur ndryshon stadiumi shumë herë). */
  clear(prefix = '') {
    if (!prefix) { this.cache.clear(); return; }
    for (const key of [...this.cache.keys()]) {
      if (key.startsWith(prefix)) this.cache.delete(key);
    }
  }

  get size() { return this.cache.size; }
}

/** Gjeneron të gjitha shprehjet e fytyrës për një personazh. */
function expressionsFor(manager, characterId) {
  for (const exp of Object.values(EXPRESSION)) manager.head(characterId, exp);
}

/**
 * Pret një frame për UI të qetë gjatë ngarkimit.
 * Përdor edhe setTimeout si rezervë: në skeda joaktive shfletuesi e ndalon
 * requestAnimationFrame dhe ngarkimi do të ngecte pa këtë mbrojtje.
 */
function nextFrame() {
  return new Promise((resolve) => {
    let done = false;
    const finish = () => { if (!done) { done = true; resolve(); } };
    requestAnimationFrame(finish);
    setTimeout(finish, 60);
  });
}

export const Assets = new AssetManager();
export { EXPRESSION };
