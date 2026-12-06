// config.js — fixed numbers for Emberlight Attic: canvas, palette, hotspots, items.
export const W = 1280;
export const H = 720;

// Scene occupies y 0..548; dialogue bar 556..640; inventory strip 648..712.
export const GROUND_Y = 520;
export const FLOOR_TOP = 478;

export const PAL = {
  wallTop: '#6b4126',
  wallMid: '#4a2b19',
  wallLow: '#2b1810',
  beam: '#33200f',
  floor: '#5c3a21',
  floorLow: '#2f1d10',
  rug: '#7a3630',
  rugAlt: '#c9a06a',
  brass: '#c9973f',
  brassDark: '#6d4a24',
  gold: '#f2c66a',
  warm: '#ffbf6b',
  wood: '#7a4a26',
  woodDark: '#432712',
  iron: '#4a4a52',
  ink: '#150d08',
  paper: '#f3e6cf',
  scarf: '#c2352f',
  coat: '#2c3242',
  skin: '#e8b78e',
  hair: '#3a2418',
  storm: '#3c4652',
  sea: '#232c36',
};

// The three usable hotspots, plus Anselm (dialogue only). rx/ry are the click ellipse.
export const HOTSPOTS = [
  { id: 'lantern', x: 640, y: 340, rx: 95, ry: 115, label: 'Brass Lantern', verb: 'Light' },
  { id: 'chest', x: 230, y: 480, rx: 115, ry: 60, label: 'Sea Chest', verb: 'Open' },
  { id: 'window', x: 1060, y: 240, rx: 105, ry: 105, label: 'Round Window', verb: 'Look' },
  { id: 'anselm', x: 1010, y: 460, rx: 85, ry: 85, label: 'Old Anselm', verb: 'Talk' },
  // A readable extra, not part of the main chain: Anselm's sea chart on the wall.
  { id: 'chart', x: 880, y: 190, rx: 70, ry: 55, label: "Sea Chart", verb: 'Read' },
];

export const USABLE_IDS = ['lantern', 'chest', 'window', 'chart'];

export const ITEMS = [
  { id: 'key', name: 'Brass Key' },
  { id: 'oil', name: 'Oil Can' },
];

// Inventory slot rectangles (shared by paint and input).
export function itemSlot(i) {
  return { x: W / 2 - 116 + i * 120, y: 652, w: 104, h: 42 };
}
