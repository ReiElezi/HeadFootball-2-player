/**
 * constants.js
 * Konstante globale, të pandryshueshme, për të gjithë lojën.
 * Të gjitha njësitë janë në pixel dhe sekonda (px, px/s, px/s^2).
 */

/** Rezolucioni i brendshëm i botës. Canvas skalohet mbi këtë. */
export const WORLD = Object.freeze({
  WIDTH: 1920,
  HEIGHT: 1080,
  /** Niveli i barit (sipërfaqja ku qëndrojnë këmbët). */
  GROUND_Y: 946,
  /** Muri i majtë / i djathtë i fushës. */
  WALL_LEFT: 0,
  WALL_RIGHT: 1920,
  /** Tavani: topi kërcen edhe nga maja e ekranit. */
  CEILING_Y: 26
});

/**
 * Konstante fizike bazë.
 *
 * MODELI I TOPIT: graviteti vepron gjithmonë, ndaj topi bie e qetësohet.
 * Nuk ka efekt Magnus dhe as erë anësore, ndaj goditja nuk kurbon kurrë —
 * topi ruan drejtimin që i dha atletja derisa ta ulë graviteti ose ta
 * reflektojë një sipërfaqe (tokë, mur, tavan, shtyllë, kokë, atlete).
 */
export const PHYSICS = Object.freeze({
  GRAVITY: 2450,          // px/s^2 — për lojtarët
  BALL_GRAVITY: 2450,     // px/s^2 — topi bie gjithmonë, si lojtarët
  MAX_DELTA: 1 / 30,      // kapja e delta-s për stabilitet
  FIXED_STEP: 1 / 120,    // hapi i integrimit (sub-stepping)
  AIR_FRICTION: 0.10,     // ngadalësim shumë i lehtë (per sekond)
  GROUND_FRICTION: 1.15,  // fërkim mbi bar (per sekond)
  RESTITUTION_GROUND: 0.70,   // kërcen disa herë para se të qetësohet
  RESTITUTION_WALL: 0.72,
  RESTITUTION_POST: 0.62,
  MAX_BALL_SPEED: 2150,   // gjuajtjet e forta shkojnë larg
  ROLL_FRICTION: 0.62,    // fërkim kur topi rrokulliset në bar
  REST_SPEED: 46,         // nën këtë shpejtësi topi ndalon plotësisht

  /*
   * Përplasja me lojtarin varet nga FORCA e ardhjes së topit:
   *  - e butë  → topi vdes te lojtari (kontroll)
   *  - mesatare→ largohet pak
   *  - e fortë → kërcen plotësisht
   */
  SOFT_HIT_SPEED: 320,    // nën këtë, topi ndalon te lojtari
  HARD_HIT_SPEED: 780,    // mbi këtë, kërcim i plotë
  SOFT_RESTITUTION: 0.06,
  MEDIUM_RESTITUTION: 0.55,
  HARD_RESTITUTION: 0.88,

  /* KONTROLLI I TOPIT: topi ngadalë ndalon te atletja dhe rri aty. */
  TRAP_SPEED: 300,        // topi më i shpejtë se kaq nuk kontrollohet dot
  TRAP_RANGE: 96,         // sa afër atletes duhet të jetë
  TRAP_PULL: 7.5,         // sa fort e tërheq atletja (per sekondë)
  TRAP_MAX_PLAYER_SPEED: 260  // duke vrapuar nuk e kontrollon dot
});

/**
 * Përmasat dhe aftësitë e lojtarit.
 * Stili Head Soccer: KOKË shumë e madhe + një KËMBË — pa trup, pa krahë.
 */
export const PLAYER = Object.freeze({
  HEAD_RADIUS: 46,
  FOOT_WIDTH: 40,         // gjatësia e atletes
  FOOT_HEIGHT: 22,        // trashësia e atletes
  LEG_LENGTH: 28,         // hapësira nga fundi i kokës deri në tokë
  TOTAL_HEIGHT: 120,      // LEG_LENGTH + 2 * HEAD_RADIUS
  MASS: 5.6,
  MOVE_SPEED: 430,
  RUN_SPEED: 610,
  ACCELERATION: 3600,
  DECELERATION: 4200,
  AIR_CONTROL: 0.52,
  JUMP_VELOCITY: -980,    // maja e kërcimit ~185px: mjafton të kapërcesh rivalin
  KICK_DURATION: 0.28,
  KICK_ACTIVE_FROM: 0.04,
  KICK_ACTIVE_TO: 0.22,
  KICK_COOLDOWN: 0.26,
  KICK_REACH: 74,         // sa larg përpara shkon atletja gjatë goditjes
  KICK_POWER: 1760,       // shpejtësia e topit pas goditjes — gjuajtje të forta
  KICK_MIN_ANGLE: 17,     // këndi minimal: asnjë gjuajtje nuk del si pasë
  KICK_MAX_ANGLE: 68,     // këndi maksimal i goditjes në gradë
  RUN_BONUS: 0.42,        // sa % shtesë merr goditja kur vrapon
  AIR_KICK_BONUS: 0.18
});

/** Përmasat e topit. */
export const BALL_SIZE = 26;

/** Përmasat e portës (në përpjesëtim me lojtarët e vegjël). */
export const GOAL = Object.freeze({
  WIDTH: 124,       // thellësia e rrjetës
  HEIGHT: 232,      // lartësia nga toka te traversa
  POST_THICKNESS: 10,
  NET_CELL: 15
});

/** Përmasat e topit. */
export const BALL = Object.freeze({
  RADIUS: BALL_SIZE,
  MASS: 1.0,
  MAX_SPIN: 26,
  /** Shtytja fillestare poshtë kur topi lëshohet nga lart. */
  DROP_SPEED: 120
});

/** Gjendjet kryesore të lojës (state machine). */
export const GAME_STATE = Object.freeze({
  BOOT: 'boot',
  MENU: 'menu',
  SELECT: 'select',
  KICKOFF: 'kickoff',
  PLAYING: 'playing',
  GOAL: 'goal',
  PAUSED: 'paused',
  FULLTIME: 'fulltime'
});

/** Gjendjet e animacionit të lojtarit. */
export const ANIM = Object.freeze({
  IDLE: 'idle',
  WALK: 'walk',
  RUN: 'run',
  JUMP: 'jump',
  FALL: 'fall',
  LANDING: 'landing',
  KICK: 'kick',
  SHOOT: 'shoot',
  CELEBRATE: 'celebrate',
  WIN: 'win',
  LOSE: 'lose'
});

/** Hartat e tastierës për të dy lojtarët. */
export const KEYS = Object.freeze({
  P1: { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', shoot: 'KeyP' },
  P2: { left: 'KeyA', right: 'KeyD', jump: 'KeyW', shoot: 'Space' }
});

/** Nivelet e vështirësisë së AI. */
export const DIFFICULTY = Object.freeze({
  easy:   { reaction: 0.34, error: 190, aggression: 0.42, jumpChance: 0.20, speedScale: 0.74, predict: 0.20 },
  medium: { reaction: 0.20, error: 120, aggression: 0.62, jumpChance: 0.40, speedScale: 0.88, predict: 0.45 },
  hard:   { reaction: 0.11, error: 62,  aggression: 0.80, jumpChance: 0.62, speedScale: 1.0,  predict: 0.72 },
  expert: { reaction: 0.05, error: 24,  aggression: 0.94, jumpChance: 0.80, speedScale: 1.06, predict: 0.92 }
});

/** Çelësat e ruajtjes në LocalStorage. */
export const STORAGE_KEYS = Object.freeze({
  SETTINGS: 'uhf.settings.v1',
  LAST_SETUP: 'uhf.setup.v1'
});

/** Z-index logjik i shtresave të vizatimit. */
export const LAYER = Object.freeze({
  SKY: 0, PARALLAX: 1, STADIUM: 2, FIELD: 3, ENTITIES: 4, FX: 5, HUD: 6
});
