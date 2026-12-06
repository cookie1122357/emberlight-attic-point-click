// state.js — the whole game state in one plain object, plus a fresh copy.
import { GROUND_Y } from './config.js';
import { openingLine } from './dialogue.js';

export function freshState() {
  return {
    mira: { x: 640, y: GROUND_Y, tx: 640, walking: false, bob: 0 },
    flags: {
      oiled: false,
      lit: false,
      chestOpen: false,
      talked: false,
      noteRead: false,
      won: false,
      chartReads: 0, // how many times Mira has read the sea chart
    },
    selected: null, // 'key' | 'oil' | null
    hover: null, // hotspot id | null
    pointer: { x: 0, y: 0, has: false },
    line: openingLine(),
    toast: '',
    pending: null, // { hotspotId } — action to run once Mira arrives
  };
}

export const state = freshState();

export function resetState() {
  const next = freshState();
  for (const k of Object.keys(next)) state[k] = next[k];
  return state;
}
