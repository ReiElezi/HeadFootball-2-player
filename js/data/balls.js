/**
 * data/balls.js
 * Topat e disponueshëm. Çdo top ka pamje origjinale (gjenerohet proceduralisht)
 * dhe modifikues të vegjël fizikë, që ndryshojnë ndjesinë pa e prishur balancin.
 */

export const BALLS = [
  {
    id: 'classic', name: 'Classic', desc: 'Topi klasik me pesëkëndësha.',
    art: { pattern: 'classic', base: '#ffffff', mark: '#141414', shine: '#ffffff' },
    physics: { mass: 1.00, bounce: 1.00, drag: 1.00, spinGain: 1.00 },
    trail: { enabled: false, color: '#ffffff' }
  },
  {
    id: 'golden', name: 'Golden', desc: 'I rëndë, por godet si çekiç.',
    art: { pattern: 'classic', base: '#f0c33c', mark: '#8a6410', shine: '#fff3c4' },
    physics: { mass: 1.18, bounce: 0.94, drag: 0.96, spinGain: 0.88 },
    trail: { enabled: true, color: '#f5d67a' }
  },
  {
    id: 'fire', name: 'Fire', desc: 'I shpejtë, me gjurmë flakësh.',
    art: { pattern: 'flame', base: '#ff5a1f', mark: '#7a1a00', shine: '#ffd08a' },
    physics: { mass: 0.90, bounce: 1.06, drag: 0.92, spinGain: 1.14 },
    trail: { enabled: true, color: '#ff7a2b' }
  },
  {
    id: 'ice', name: 'Ice', desc: 'Rrëshqet gjatë, fërkim minimal.',
    art: { pattern: 'ice', base: '#bfe9ff', mark: '#2b7fb8', shine: '#ffffff' },
    physics: { mass: 0.94, bounce: 1.02, drag: 0.90, spinGain: 1.06 },
    trail: { enabled: true, color: '#9fdcff' }
  },
  {
    id: 'street', name: 'Street', desc: 'Top rruge, kërcim i ulët.',
    art: { pattern: 'street', base: '#3c3c44', mark: '#f0f0f0', shine: '#8a8a95' },
    physics: { mass: 1.10, bounce: 0.86, drag: 1.06, spinGain: 0.94 },
    trail: { enabled: false, color: '#8a8a95' }
  },
  {
    id: 'champions', name: 'Champions', desc: 'Balancë perfekte, kontroll maksimal.',
    art: { pattern: 'stars', base: '#f6f8ff', mark: '#132a6b', shine: '#ffffff' },
    physics: { mass: 1.00, bounce: 1.02, drag: 0.98, spinGain: 1.08 },
    trail: { enabled: true, color: '#8ea8ff' }
  }
];

export const BALL_MAP = Object.freeze(
  BALLS.reduce((map, b) => { map[b.id] = b; return map; }, {})
);

export function getBall(id) {
  return BALL_MAP[id] || BALLS[0];
}
