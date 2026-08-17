/**
 * data/teams.js
 * Ekipet e lojës. Emrat janë ata realë të klubeve/kombëtareve, kurse
 * STEMAT dhe FANELLAT janë vizatime origjinale të gjeneruara me kod —
 * asnjë logo apo aset zyrtar nuk kopjohet.
 *
 * Fusha `crest` përshkruan formën gjeometrike që gjeneron logon proceduralisht
 * (shih js/art/logoArt.js), `kit` përshkruan fanellën.
 */

export const TEAMS = [
  {
    id: 'crimson', name: 'Manchester United', short: 'MUN', city: 'Manchester',
    colors: { primary: '#d81f26', secondary: '#ffffff', accent: '#f5c518', dark: '#7d0d13' },
    crest: { shape: 'shield', symbol: 'trident', bg: '#d81f26', fg: '#f5c518' },
    kit: { style: 'solid', base: '#d81f26', trim: '#ffffff', shorts: '#ffffff' }
  },
  {
    id: 'azzurro', name: 'Inter Milan', short: 'INT', city: 'Milano',
    colors: { primary: '#1462b3', secondary: '#0b0f19', accent: '#ffffff', dark: '#0a3f78' },
    crest: { shape: 'circle', symbol: 'serpent', bg: '#0b0f19', fg: '#1462b3' },
    kit: { style: 'stripes', base: '#1462b3', trim: '#0b0f19', shorts: '#0b0f19' }
  },
  {
    id: 'blancos', name: 'Real Madrid', short: 'RMA', city: 'Madrid',
    colors: { primary: '#f4f4f6', secondary: '#3b3f4a', accent: '#e0b64a', dark: '#c9c9cf' },
    crest: { shape: 'circle', symbol: 'crown', bg: '#f4f4f6', fg: '#e0b64a' },
    kit: { style: 'solid', base: '#f4f4f6', trim: '#e0b64a', shorts: '#f4f4f6' }
  },
  {
    id: 'catalans', name: 'FC Barcelona', short: 'BAR', city: 'Barcelona',
    colors: { primary: '#8b1a3f', secondary: '#123a80', accent: '#f5c518', dark: '#5d1029' },
    crest: { shape: 'shield', symbol: 'cross', bg: '#8b1a3f', fg: '#f5c518' },
    kit: { style: 'halves', base: '#8b1a3f', trim: '#123a80', shorts: '#123a80' }
  },
  {
    id: 'bavaria', name: 'Bayern München', short: 'BAY', city: 'München',
    colors: { primary: '#e01c2b', secondary: '#0d2a5c', accent: '#ffffff', dark: '#8f0f1c' },
    crest: { shape: 'circle', symbol: 'diamond', bg: '#e01c2b', fg: '#0d2a5c' },
    kit: { style: 'solid', base: '#e01c2b', trim: '#0d2a5c', shorts: '#e01c2b' }
  },
  {
    id: 'etoile', name: 'Paris Saint-Germain', short: 'PSG', city: 'Paris',
    colors: { primary: '#0c1b45', secondary: '#d3202a', accent: '#ffffff', dark: '#06102b' },
    crest: { shape: 'shield', symbol: 'tower', bg: '#0c1b45', fg: '#d3202a' },
    kit: { style: 'band', base: '#0c1b45', trim: '#d3202a', shorts: '#0c1b45' }
  },
  {
    id: 'shqiponjat', name: 'Shqipëria', short: 'ALB', city: 'Tiranë',
    colors: { primary: '#c8102e', secondary: '#0f0f0f', accent: '#ffffff', dark: '#7d0a1d' },
    crest: { shape: 'shield', symbol: 'eagle', bg: '#c8102e', fg: '#0f0f0f' },
    kit: { style: 'solid', base: '#c8102e', trim: '#0f0f0f', shorts: '#0f0f0f' }
  },
  {
    id: 'gunners', name: 'Arsenal', short: 'ARS', city: 'London',
    colors: { primary: '#e02128', secondary: '#f4f4f6', accent: '#0b3a72', dark: '#8f1319' },
    crest: { shape: 'circle', symbol: 'cannon', bg: '#e02128', fg: '#f4f4f6' },
    kit: { style: 'sleeves', base: '#e02128', trim: '#f4f4f6', shorts: '#f4f4f6' }
  },
  {
    id: 'adler', name: 'Juventus', short: 'JUV', city: 'Torino',
    colors: { primary: '#141414', secondary: '#f4f4f6', accent: '#e0b64a', dark: '#000000' },
    crest: { shape: 'shield', symbol: 'eagle', bg: '#141414', fg: '#e0b64a' },
    kit: { style: 'stripes', base: '#141414', trim: '#f4f4f6', shorts: '#f4f4f6' }
  },
  {
    id: 'oranje', name: 'Holanda', short: 'NED', city: 'Amsterdam',
    colors: { primary: '#f07314', secondary: '#0b2a6b', accent: '#ffffff', dark: '#9c460a' },
    crest: { shape: 'circle', symbol: 'lion', bg: '#f07314', fg: '#0b2a6b' },
    kit: { style: 'band', base: '#f07314', trim: '#0b2a6b', shorts: '#ffffff' }
  },
  {
    id: 'albiceleste', name: 'Argjentina', short: 'ARG', city: 'Buenos Aires',
    colors: { primary: '#78c6f0', secondary: '#ffffff', accent: '#f5c518', dark: '#3a8ab8' },
    crest: { shape: 'circle', symbol: 'sun', bg: '#78c6f0', fg: '#f5c518' },
    kit: { style: 'stripes', base: '#78c6f0', trim: '#ffffff', shorts: '#0b2a6b' }
  },
  {
    id: 'verdeamarela', name: 'Brazili', short: 'BRA', city: 'Rio',
    colors: { primary: '#f5c518', secondary: '#0f7a3d', accent: '#0b2a6b', dark: '#b08c0c' },
    crest: { shape: 'shield', symbol: 'star', bg: '#f5c518', fg: '#0f7a3d' },
    kit: { style: 'solid', base: '#f5c518', trim: '#0f7a3d', shorts: '#0b2a6b' }
  }
];

/** Harta id → ekip për akses O(1). */
export const TEAM_MAP = Object.freeze(
  TEAMS.reduce((map, team) => { map[team.id] = team; return map; }, {})
);

/** Kthen ekipin sipas id-së, ose të parin si fallback. */
export function getTeam(id) {
  return TEAM_MAP[id] || TEAMS[0];
}
