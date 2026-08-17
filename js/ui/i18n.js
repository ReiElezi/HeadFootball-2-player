/**
 * ui/i18n.js
 * Përkthimet e ndërfaqes (Shqip / English). Elementët në HTML shënohen me
 * data-i18n="key" dhe përditësohen automatikisht kur ndryshon gjuha.
 */

import { Config } from '../config.js';

const STRINGS = {
  sq: {
    play: 'LUAJ', settings: 'CILËSIMET', credits: 'KREDITET', exit: 'DIL',
    loading: 'Duke ngarkuar…', tapToStart: 'Kliko për të filluar',
    selectTitle: 'PËRGATITJA E NDESHJES', player1: 'LOJTARI 1', player2: 'LOJTARI 2',
    character: 'Personazhi', team: 'Ekipi', ball: 'Topi', stadium: 'Stadiumi',
    weather: 'Moti', time: 'Koha', mode: 'Modaliteti', difficulty: 'Vështirësia',
    vsAi: 'Kundër AI', vsHuman: '2 Lojtarë', start: 'FILLO NDESHJEN', back: 'KTHEHU',
    easy: 'E lehtë', medium: 'Mesatare', hard: 'E vështirë', expert: 'Ekspert',
    musicVolume: 'Volumi i muzikës', effectsVolume: 'Volumi i efekteve',
    fullscreen: 'Ekran i plotë', showFps: 'Trego FPS', language: 'Gjuha',
    shadows: 'Hijet', particlesOpt: 'Grimcat', resetStats: 'Fshi statistikat',
    resume: 'VAZHDO', restart: 'RINIS', mainMenu: 'MENU KRYESORE', paused: 'PAUZË',
    winner: 'FITUES', draw: 'BARAZIM', playAgain: 'LUAJ SËRISH',
    matches: 'Ndeshje', wins: 'Fitore', losses: 'Humbje', goals: 'Gola',
    bestScore: 'Rezultati më i mirë', winRate: 'Fitore %',
    controls: 'Kontrollet', p1Controls: '← → lëviz · ↑ kërce · P godit',
    p2Controls: 'A D lëviz · W kërce · SPACE godit',
    goal: 'GOL!', fullTime: 'FUNDI I NDESHJES', statistics: 'STATISTIKAT'
  },
  en: {
    play: 'PLAY', settings: 'SETTINGS', credits: 'CREDITS', exit: 'EXIT',
    loading: 'Loading…', tapToStart: 'Click to start',
    selectTitle: 'MATCH SETUP', player1: 'PLAYER 1', player2: 'PLAYER 2',
    character: 'Character', team: 'Team', ball: 'Ball', stadium: 'Stadium',
    weather: 'Weather', time: 'Time', mode: 'Mode', difficulty: 'Difficulty',
    vsAi: 'Versus AI', vsHuman: '2 Players', start: 'START MATCH', back: 'BACK',
    easy: 'Easy', medium: 'Medium', hard: 'Hard', expert: 'Expert',
    musicVolume: 'Music volume', effectsVolume: 'Effects volume',
    fullscreen: 'Fullscreen', showFps: 'Show FPS', language: 'Language',
    shadows: 'Shadows', particlesOpt: 'Particles', resetStats: 'Reset stats',
    resume: 'RESUME', restart: 'RESTART', mainMenu: 'MAIN MENU', paused: 'PAUSED',
    winner: 'WINNER', draw: 'DRAW', playAgain: 'PLAY AGAIN',
    matches: 'Matches', wins: 'Wins', losses: 'Losses', goals: 'Goals',
    bestScore: 'Best score', winRate: 'Win rate %',
    controls: 'Controls', p1Controls: '← → move · ↑ jump · P shoot',
    p2Controls: 'A D move · W jump · SPACE shoot',
    goal: 'GOAL!', fullTime: 'FULL TIME', statistics: 'STATISTICS'
  }
};

/** Kthen tekstin për një çelës në gjuhën aktuale. */
export function t(key) {
  const lang = Config.get('language') || 'sq';
  return (STRINGS[lang] && STRINGS[lang][key]) || STRINGS.sq[key] || key;
}

/** Gjuhët e disponueshme. */
export const LANGUAGES = [
  { id: 'sq', name: 'Shqip' },
  { id: 'en', name: 'English' }
];

/** Përkthen të gjithë elementët me data-i18n brenda një rrënje. */
export function applyTranslations(root = document) {
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  root.querySelectorAll('[data-i18n-title]').forEach((el) => {
    el.title = t(el.dataset.i18nTitle);
  });
}

// Rifreskon ndërfaqen kur ndryshon gjuha.
Config.onChange((key) => {
  if (key === 'language' || key === '*') applyTranslations();
});
