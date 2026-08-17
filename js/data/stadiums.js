/**
 * data/stadiums.js
 * 8 stadiume me ilustrim ORIGJINAL (gjenerohet proceduralisht nga
 * js/art/stadiumArt.js). Çdo stadium përcakton paletën e tribunave,
 * formën e çatisë, ndriçimin dhe ngjyrat e barit.
 */

export const STADIUMS = [
  {
    id: 'santa_arena', name: 'Santa Arena', city: 'Madrid', capacity: 81000,
    palette: { sky: ['#7fc2f0', '#cfe9ff'], structure: '#e8e8ee', deck: '#c9ccd6',
               seatA: '#f0f0f4', seatB: '#c8ccd8', roof: '#f4f4f8', accent: '#e0b64a' },
    grass: { light: '#3fa05a', dark: '#2f8548', stripes: 14 },
    features: { roof: 'ring', towers: 4, screens: 2, flags: 10 }
  },
  {
    id: 'olimpico', name: "Olimpico dell'Aquila", city: 'Roma', capacity: 72000,
    palette: { sky: ['#f0a45a', '#ffe0b0'], structure: '#d8c39a', deck: '#b8a37a',
               seatA: '#e8d8b0', seatB: '#c0a878', roof: '#efe4c8', accent: '#9c2b2b' },
    grass: { light: '#43a35e', dark: '#31874a', stripes: 12 },
    features: { roof: 'open', towers: 4, screens: 2, flags: 14 }
  },
  {
    id: 'allianz_park', name: 'Allianz Park', city: 'München', capacity: 75000,
    palette: { sky: ['#5a7fb8', '#b8d0e8'], structure: '#e0e4ee', deck: '#aab0c0',
               seatA: '#d81f26', seatB: '#a01820', roof: '#f0f2f8', accent: '#ffffff' },
    grass: { light: '#3d9e58', dark: '#2c8145', stripes: 16 },
    features: { roof: 'bubble', towers: 0, screens: 2, flags: 8 }
  },
  {
    id: 'camp_reial', name: 'Camp Reial', city: 'Barcelona', capacity: 99000,
    palette: { sky: ['#4a8ad0', '#c8e4ff'], structure: '#d0d4dc', deck: '#a8aeba',
               seatA: '#8b1a3f', seatB: '#123a80', roof: '#e0e4ec', accent: '#f5c518' },
    grass: { light: '#41a35c', dark: '#2f8749', stripes: 18 },
    features: { roof: 'open', towers: 2, screens: 3, flags: 16 }
  },
  {
    id: 'anfield_bay', name: 'Anfield Bay', city: 'Liverpool', capacity: 61000,
    palette: { sky: ['#6a7a8a', '#c0cad4'], structure: '#c8ccd2', deck: '#9aa2ac',
               seatA: '#c8202a', seatB: '#8f161d', roof: '#dfe3e8', accent: '#f0f0f0' },
    grass: { light: '#379752', dark: '#277a41', stripes: 12 },
    features: { roof: 'flat', towers: 4, screens: 2, flags: 12 }
  },
  {
    id: 'azteca_sol', name: 'Azteca del Sol', city: 'México', capacity: 87000,
    palette: { sky: ['#3f9ad8', '#d8f0ff'], structure: '#cfc4b0', deck: '#a89a84',
               seatA: '#f0a02b', seatB: '#2b8f6a', roof: '#e4dcc8', accent: '#e02128' },
    grass: { light: '#46a862', dark: '#348b4e', stripes: 14 },
    features: { roof: 'ring', towers: 4, screens: 4, flags: 18 }
  },
  {
    id: 'sakura_dome', name: 'Sakura Dome', city: 'Tokyo', capacity: 68000,
    palette: { sky: ['#f0a0c0', '#ffe4f0'], structure: '#f0e8f0', deck: '#d0c0d0',
               seatA: '#f8c8dc', seatB: '#d88ab0', roof: '#fdf2f8', accent: '#c8305f' },
    grass: { light: '#44a45f', dark: '#31874a', stripes: 20 },
    features: { roof: 'bubble', towers: 0, screens: 3, flags: 10 }
  },
  {
    id: 'alpine_bowl', name: 'Alpine Bowl', city: 'Zürich', capacity: 54000,
    palette: { sky: ['#8ec0e8', '#e8f4ff'], structure: '#dfe6ee', deck: '#b4bfcc',
               seatA: '#3c6ea8', seatB: '#22456e', roof: '#eef4fa', accent: '#ffffff' },
    grass: { light: '#3c9c57', dark: '#2b8044', stripes: 12 },
    features: { roof: 'flat', towers: 4, screens: 2, flags: 12 }
  }
];

export const STADIUM_MAP = Object.freeze(
  STADIUMS.reduce((map, s) => { map[s.id] = s; return map; }, {})
);

export function getStadium(id) {
  return STADIUM_MAP[id] || STADIUMS[0];
}

/** Opsionet e motit të disponueshme në ekranin e zgjedhjes. */
export const WEATHER_OPTIONS = [
  { id: 'sunny',  name: 'Sunny',  icon: '☀️', desc: 'Kushte perfekte.' },
  { id: 'cloudy', name: 'Cloudy', icon: '☁️', desc: 'Erë e lehtë.' },
  { id: 'night',  name: 'Night',  icon: '🌙', desc: 'Nën dritat e reflektorëve.' },
  { id: 'rain',   name: 'Rain',   icon: '🌧️', desc: 'Fushë e rrëshqitshme, kërcim i ulët.' },
  { id: 'snow',   name: 'Snow',   icon: '❄️', desc: 'Topi rrëshqet dhe frenohet.' },
  { id: 'wind',   name: 'Wind',   icon: '💨', desc: 'Erë e fortë anësore.' }
];

/** Kohëzgjatjet e disponueshme të ndeshjes (sekonda). */
export const TIME_OPTIONS = [30, 60, 90, 120, 180];
