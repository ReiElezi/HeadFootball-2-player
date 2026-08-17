/**
 * game.js
 * Bërthama e ndeshjes: krijon entitetet, drejton makinën e gjendjeve
 * (kickoff → playing → goal → fulltime), përditëson fizikën dhe vizaton skenën.
 */

import { WORLD, GAME_STATE, ANIM } from './constants.js';
import { Audio } from './audio.js';
import { PhysicsWorld } from './physics/physics.js';
import { Ball } from './ball/ball.js';
import { Player1 } from './players/player1.js';
import { Player2 } from './players/player2.js';
import { Goal } from './goal/goal.js';
import { GoalDetector } from './goal/goalDetector.js';
import { Field } from './field/field.js';
import { Scoreboard } from './ui/scoreboard.js';
import { MatchTimer } from './ui/timer.js';
import { ParticleSystem } from './ui/particles.js';
import { AIController } from './ai/ai.js';
import { getStadium } from './data/stadiums.js';
import { MatchEffects } from './effects.js';
import { renderScene } from './render/sceneRenderer.js';
import { t } from './ui/i18n.js';

export class Game {
  /**
   * @param {InputManager} input
   * @param {object} callbacks {onFullTime, onPauseRequest}
   */
  constructor(input, callbacks = {}) {
    this.input = input;
    this.callbacks = callbacks;
    this.physics = new PhysicsWorld();
    this.particles = new ParticleSystem();
    this.state = GAME_STATE.BOOT;
    this.goalTimer = 0;
    this.flash = 0;
    this.shake = 0;
    this.elapsed = 0;
    this.effects = new MatchEffects(this);
    this.effects.bind(this.physics);
  }

  /**
   * Nis një ndeshje të re me setup-in e dhënë.
   * @param {object} setup Config.setup
   */
  start(setup) {
    this.setup = setup;
    const stadium = getStadium(setup.stadium);

    this.player1 = new Player1(setup.p1.character, setup.p1.team);
    this.player2 = new Player2(setup.p2.character, setup.p2.team);
    this.players = [this.player1, this.player2];
    this.ball = new Ball(setup.p1.ball);
    this.altBall = setup.p2.ball;
    this.goals = [new Goal('left'), new Goal('right')];
    this.detector = new GoalDetector(this.goals);
    this.field = new Field(stadium, setup.weather, this.player1.team, this.player2.team);
    this.scoreboard = new Scoreboard(this.player1.team, this.player2.team);
    this.timer = new MatchTimer(setup.time);
    this.ai = setup.mode === 'ai'
      ? new AIController(setup.difficulty, this.player2, 'right')
      : null;

    this.timer.onEnd = () => this._onFullTime();

    for (const p of this.players) {
      p.onKick = (player, ball, isSuper) => this._onKick(player, ball, isSuper);
    }

    this.elapsed = 0;
    this.particles.clear();
    Audio.playMusic('match');
    Audio.startCrowd();
    this._kickoff(null);
  }

  /** Rinis ndeshjen nga fillimi. */
  restart() {
    this.scoreboard.reset();
    this.timer.reset(this.setup.time);
    for (const p of this.players) { p.reset(); p.setResult(null); }
    this.particles.clear();
    this.elapsed = 0;
    Audio.playMusic('match');
    this._kickoff(null);
  }

  /**
   * Nisja e lojës.
   *  - Ndeshja e re: topi bie drejt poshtë mbi qendër.
   *  - Pas golit: të dy lojtarët rreshtohen te RRETHI I QENDRËS dhe topi
   *    bën një HARK të lartë nga shënuesi te lojtari që e pësoi golin —
   *    kështu i pësuari favorizohet dhe e godet i pari.
   * @param {'p1'|'p2'|null} concededBy kush e pësoi golin
   */
  _kickoff(concededBy = null) {
    this.state = GAME_STATE.KICKOFF;

    const center = WORLD.WIDTH / 2;
    const spread = 190;                       // gjerësia e rrethit të qendrës

    this.detector.reset();
    for (const p of this.players) { p.reset(); p.frozen = true; }

    if (concededBy) {
      // Të dy te rrethi i qendrës; topi i shkon pikërisht atij që e pësoi.
      this.player1.position.x = center - spread;
      this.player2.position.x = center + spread;
      const receiver = concededBy === 'p1' ? this.player1 : this.player2;
      const server = concededBy === 'p1' ? this.player2 : this.player1;
      // Pritësi zhvendoset pak prapa, që topi t'i bjerë para atletes.
      receiver.position.x -= receiver.facing * 30;
      this.ball.serveArc(server.position.x, receiver.position.x + receiver.facing * 26);
    } else {
      this.ball.dropFrom(center);
    }
    for (const p of this.players) p.syncToHead();

    if (this.ai) this.ai.reset();
    Audio.setCrowdExcitement(0.4);
    this._beginPlay();
  }

  /** Bilbili i nisjes: loja fillon menjëherë, pa numërim mbrapsht. */
  _beginPlay() {
    this.state = GAME_STATE.PLAYING;
    this.timer.start();
    this._unfreeze();
    Audio.play('whistle');
  }

  /** Bilbili: lojtarët lirohen dhe topi lëshohet nga lart. */
  _unfreeze() {
    for (const p of this.players) p.frozen = false;
    this.ball.release();
  }

  /** Pas një goditjeje me atlete. */
  _onKick(player, ball, isSuper) {
    this.effects.onKick(player, ball, isSuper);
  }

  /** Përditësimi kryesor i ndeshjes. */
  update(dt) {
    if (this.state === GAME_STATE.PAUSED || this.state === GAME_STATE.BOOT) return;

    this.elapsed += dt;
    this.flash = Math.max(0, this.flash - dt * 2.4);
    this.shake = Math.max(0, this.shake - dt * 3);

    const p1Input = this.input.getInput('P1');
    const p2Input = this.ai ? this.ai.update(dt, this.ball) : this.input.getInput('P2');

    this.player1.update(dt, this.state === GAME_STATE.PLAYING ? p1Input : emptyInput(), this.ball);
    this.player2.update(dt, this.state === GAME_STATE.PLAYING ? p2Input : emptyInput(), this.ball);

    this.physics.update(dt, { ball: this.ball, players: this.players, goals: this.goals });

    this.ball.tick(dt);
    this.ball.updateTrail(dt);
    this.particles.update(dt);
    this.field.update(dt, this.ball.position.x);
    this.scoreboard.update(dt);
    for (const goal of this.goals) goal.update(dt);

    if (this.state === GAME_STATE.PLAYING) {
      this.timer.update(dt);
      const scored = this.detector.check(this.ball);
      if (scored) this._onGoal(scored);
      this._updateExcitement();
    }

    if (this.state === GAME_STATE.GOAL) {
      this.goalTimer -= dt;
      if (this.goalTimer <= 0) {
        this.physics.setTimeScale(1);
        if (this.timer.finished) this._onFullTime();
        // Golin e pësoi kundërshtari i shënuesit — ai merr topin.
        else this._kickoff(this.lastScorer === 'p1' ? 'p2' : 'p1');
      }
    }
  }

  /** Emocioni i turmës rritet kur topi i afrohet portës. */
  _updateExcitement() {
    const threat = Math.max(
      this.detector.threatLevel(this.ball, 'left'),
      this.detector.threatLevel(this.ball, 'right')
    );
    Audio.setCrowdExcitement(0.28 + threat * 0.45);
  }

  /** Trajton golin: pikë, festë, efekte, ngadalësim. */
  _onGoal(scored) {
    this.state = GAME_STATE.GOAL;
    this.goalTimer = 3.4;
    this.lastScorer = scored.scorer;

    const scorer = scored.scorer === 'p1' ? this.player1 : this.player2;
    const loser = scored.scorer === 'p1' ? this.player2 : this.player1;
    this.scoreboard.addGoal(scored.scorer === 'p1' ? 'a' : 'b');
    this.scoreboard.showBanner(t('goal'), scorer.team.colors.accent, 2.8);

    scorer.celebrate(3.2);
    loser.animator.setState(ANIM.LOSE);

    this.effects.onGoal(scorer, this.ball);

    Audio.play('goal');
    Audio.play('whistle');
    Audio.cheer(3);
    this.physics.setTimeScale(0.45);
    setTimeout(() => this.physics.setTimeScale(1), 900);
  }

  /** Fundi i ndeshjes. */
  _onFullTime() {
    if (this.state === GAME_STATE.FULLTIME) return;
    if (this.state === GAME_STATE.GOAL) return;   // pritet festa e golit
    this.state = GAME_STATE.FULLTIME;
    this.timer.pause();

    const a = this.scoreboard.scoreA, b = this.scoreboard.scoreB;
    this.player1.setResult(a === b ? null : (a > b ? 'win' : 'lose'));
    this.player2.setResult(a === b ? null : (b > a ? 'win' : 'lose'));
    this.scoreboard.showBanner(t('fullTime'), '#ffffff', 3);

    Audio.play('fulltime');
    if (a !== b) this.effects.onWin(a > b ? this.player1 : this.player2);

    this.callbacks.onFullTime?.({
      teamA: this.player1.team, teamB: this.player2.team,
      charA: this.player1.character, charB: this.player2.character,
      scoreA: a, scoreB: b, duration: this.elapsed
    });
  }

  /** Pauzë / vazhdim. */
  pause() {
    if (this.state === GAME_STATE.PAUSED) return;
    this._resumeState = this.state;
    this.state = GAME_STATE.PAUSED;
    this.timer.pause();
  }

  resume() {
    if (this.state !== GAME_STATE.PAUSED) return;
    this.state = this._resumeState || GAME_STATE.PLAYING;
    if (this.state === GAME_STATE.PLAYING) this.timer.resume();
  }

  /** A është ndeshja aktive (për ciklin kryesor). */
  get isRunning() {
    return this.state !== GAME_STATE.BOOT && this.state !== GAME_STATE.FULLTIME;
  }

  /** Vizatimi i plotë i skenës. */
  render(ctx) {
    renderScene(ctx, this);
  }

  /** Informacion për menunë e pauzës. */
  get info() {
    return {
      teamA: this.player1.team, teamB: this.player2.team,
      scoreA: this.scoreboard.scoreA, scoreB: this.scoreboard.scoreB,
      time: this.timer.text
    };
  }
}

/** Hyrje bosh (kur loja nuk është aktive). */
function emptyInput() {
  return { left: false, right: false, jump: false, shoot: false, jumpPressed: false, shootPressed: false };
}
