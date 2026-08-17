/**
 * data/characters.js
 * Personazhet (koka të mëdha, stil Head Soccer).
 * Emrat janë ata realë të futbollistëve, kurse PAMJET janë karikatura
 * origjinale të gjeneruara me kod — asnjë fytyrë reale nuk kopjohet.
 * Çdo personazh është një grup parametrash për gjeneruesin procedural
 * të sprite-ve (js/art/characterArt.js).
 */

export const CHARACTERS = [
  {
    id: 'raul', name: 'Sergio Ramos', country: 'ESP', tagline: 'El Capitán',
    stats: { speed: 0.92, power: 0.88, jump: 0.86 },
    look: {
      skin: '#e8b48a', hair: '#20160f', hairStyle: 'short', beard: 'stubble',
      brow: '#160f0a', eye: '#3a2a18', accessory: 'none', shirtNumber: 7
    },
    special: { name: 'Ramos Rocket', power: 1.32, color: '#ff5a2b' }
  },
  {
    id: 'kaito', name: 'Takefusa Kubo', country: 'JPN', tagline: 'Silent Blade',
    stats: { speed: 0.95, power: 0.78, jump: 0.90 },
    look: {
      skin: '#f0cfa8', hair: '#141414', hairStyle: 'spiky', beard: 'none',
      brow: '#0e0e0e', eye: '#2a2a2a', accessory: 'headband', shirtNumber: 10
    },
    special: { name: 'Rising Sun', power: 1.26, color: '#ff2b4d' }
  },
  {
    id: 'leo', name: 'Lionel Messi', country: 'ARG', tagline: 'La Pulga',
    stats: { speed: 0.88, power: 0.82, jump: 0.80 },
    look: {
      skin: '#e6b892', hair: '#3a2214', hairStyle: 'mid', beard: 'full',
      brow: '#2a1810', eye: '#4a3020', accessory: 'none', shirtNumber: 10
    },
    special: { name: 'Magic Left', power: 1.24, color: '#78c6f0' }
  },
  {
    id: 'cristo', name: 'Cristiano Ronaldo', country: 'POR', tagline: 'CR7',
    stats: { speed: 0.94, power: 0.96, jump: 0.99 },
    look: {
      skin: '#deab7e', hair: '#241610', hairStyle: 'quiff', beard: 'none',
      brow: '#1a100a', eye: '#3a2a18', accessory: 'none', shirtNumber: 7
    },
    special: { name: 'Sky Hammer', power: 1.38, color: '#f5c518' }
  },
  {
    id: 'neymo', name: 'Neymar Jr', country: 'BRA', tagline: 'Street King',
    stats: { speed: 0.96, power: 0.80, jump: 0.88 },
    look: {
      skin: '#c98b5e', hair: '#1c1208', hairStyle: 'mohawk', beard: 'stubble',
      brow: '#120b06', eye: '#2e1e12', accessory: 'none', shirtNumber: 11
    },
    special: { name: 'Samba Spin', power: 1.22, color: '#0fd97a' }
  },
  {
    id: 'kylan', name: 'Kylian Mbappé', country: 'FRA', tagline: 'Turbo',
    stats: { speed: 1.00, power: 0.84, jump: 0.85 },
    look: {
      skin: '#8a5a34', hair: '#100b07', hairStyle: 'short', beard: 'none',
      brow: '#0a0605', eye: '#241810', accessory: 'none', shirtNumber: 9
    },
    special: { name: 'Turbo Strike', power: 1.30, color: '#2b8cff' }
  },
  {
    id: 'zlato', name: 'Zlatan Ibrahimović', country: 'SWE', tagline: 'The Giant',
    stats: { speed: 0.78, power: 1.00, jump: 0.92 },
    look: {
      skin: '#dda87c', hair: '#0f0d0b', hairStyle: 'ponytail', beard: 'goatee',
      brow: '#090807', eye: '#332214', accessory: 'none', shirtNumber: 9
    },
    special: { name: 'Taekwondo Kick', power: 1.44, color: '#f0a02b' }
  },
  {
    id: 'haland', name: 'Erling Haaland', country: 'NOR', tagline: 'The Machine',
    stats: { speed: 0.86, power: 0.98, jump: 0.94 },
    look: {
      skin: '#f2d0b0', hair: '#e8d08a', hairStyle: 'ponytail', beard: 'none',
      brow: '#c2a45e', eye: '#4a7ab0', accessory: 'none', shirtNumber: 9
    },
    special: { name: 'Nordic Blast', power: 1.40, color: '#8ce0ff' }
  },
  {
    id: 'modro', name: 'Luka Modrić', country: 'CRO', tagline: 'Metronome',
    stats: { speed: 0.84, power: 0.80, jump: 0.82 },
    look: {
      skin: '#e9c19c', hair: '#c8a86a', hairStyle: 'mid', beard: 'stubble',
      brow: '#9a7f4a', eye: '#4a6a8a', accessory: 'none', shirtNumber: 10
    },
    special: { name: 'Midfield Missile', power: 1.20, color: '#c8f02b' }
  },
  {
    id: 'salad', name: 'Mohamed Salah', country: 'EGY', tagline: 'The Pharaoh',
    stats: { speed: 0.97, power: 0.86, jump: 0.84 },
    look: {
      skin: '#a06a3c', hair: '#1a1008', hairStyle: 'curly', beard: 'full',
      brow: '#100a05', eye: '#2a1c10', accessory: 'none', shirtNumber: 11
    },
    special: { name: 'Nile Curl', power: 1.28, color: '#e02128' }
  },
  {
    id: 'kanto', name: "N'Golo Kanté", country: 'FRA', tagline: 'The Engine',
    stats: { speed: 0.93, power: 0.76, jump: 0.86 },
    look: {
      skin: '#7d4f2c', hair: '#0d0906', hairStyle: 'short', beard: 'stubble',
      brow: '#080503', eye: '#241810', accessory: 'none', shirtNumber: 5
    },
    special: { name: 'Double Press', power: 1.18, color: '#ffffff' }
  },
  {
    id: 'rei', name: 'Rei Elezi', country: 'ALB', tagline: 'Balkan Bullet',
    stats: { speed: 0.90, power: 0.94, jump: 0.90 },
    look: {
      skin: '#e2b189', hair: '#181008', hairStyle: 'quiff', beard: 'stubble',
      brow: '#0f0a05', eye: '#33220f', accessory: 'headband', shirtNumber: 8
    },
    special: { name: 'Eagle Shot', power: 1.34, color: '#c8102e' }
  }
];

/** Harta id → personazh. */
export const CHARACTER_MAP = Object.freeze(
  CHARACTERS.reduce((map, c) => { map[c.id] = c; return map; }, {})
);

/** Kthen personazhin sipas id-së, ose të parin si fallback. */
export function getCharacter(id) {
  return CHARACTER_MAP[id] || CHARACTERS[0];
}
