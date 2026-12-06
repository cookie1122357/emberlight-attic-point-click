// puzzle.js — what happens when Mira reaches a hotspot, or uses an item on one.
// All spoken lines live in dialogue.js; this file only decides state changes.

import { LINES, anselmLine } from './dialogue.js';

function openChest(st) {
  st.flags.chestOpen = true;
  st.flags.noteRead = true;
  return LINES.noteRead;
}

// Plain click on a hotspot. Runs after Mira walks up to it.
export function act(st, hotspotId) {
  const f = st.flags;
  switch (hotspotId) {
    case 'lantern':
      if (!f.oiled) return LINES.wickDry;
      if (!f.lit) {
        f.lit = true;
        f.won = true;
        return LINES.lampLit;
      }
      return LINES.lampWarm;

    case 'chest':
      if (f.chestOpen) return LINES.chestEmpty;
      if (st.selected === 'key') return openChest(st);
      return LINES.chestLocked;

    case 'window':
      return f.lit ? LINES.windowBeam : LINES.windowDark;

    case 'chart': {
      // Re-readable: the three entries cycle, so the scene rewards a second look.
      const entries = LINES.chartEntries;
      const line = entries[f.chartReads % entries.length];
      f.chartReads += 1;
      return line;
    }

    case 'anselm': {
      const line = anselmLine(f);
      f.talked = true;
      return line;
    }

    default:
      return null;
  }
}

// An inventory item used on a hotspot. Returns the line to show.
export function useItem(st, itemId, hotspotId) {
  const f = st.flags;
  if (itemId === 'oil') {
    if (hotspotId === 'lantern') {
      if (f.oiled) return LINES.oilFull;
      f.oiled = true;
      return LINES.oilPoured;
    }
    if (hotspotId === 'chest') return LINES.oilNoLock;
    if (hotspotId === 'window') return LINES.oilWindow;
    if (hotspotId === 'anselm') return LINES.oilAnselm;
    return LINES.oilElse;
  }
  if (itemId === 'key') {
    if (hotspotId === 'chest') {
      if (f.chestOpen) return LINES.chestEmpty;
      return openChest(st);
    }
    if (hotspotId === 'lantern') return LINES.keyNoWick;
    if (hotspotId === 'window') return LINES.keyWindow;
    if (hotspotId === 'anselm') return LINES.keyAnselm;
    return LINES.keyElse;
  }
  return null;
}
