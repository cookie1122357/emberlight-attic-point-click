// dialogue.js — every spoken line in one place, and Anselm's memory.
// puzzle.js imports from here; nothing here imports puzzle.js (no cycle).

export const MIRA = 'Mira';
export const ANSELM = 'Anselm';

export const LINES = {
  opening: {
    speaker: ANSELM,
    text: 'Storm is coming, Mira. The Meridian is out there — light the lamp before dark, or she will miss the rocks.',
  },
  wickDry: {
    speaker: MIRA,
    text: 'The wick is dry as old paper. It needs oil first.',
  },
  lampLit: {
    speaker: MIRA,
    text: 'The flint catches — the lamp blooms gold.',
  },
  lampWarm: {
    speaker: MIRA,
    text: 'Warm light spills across the attic.',
  },
  chestLocked: {
    speaker: MIRA,
    text: 'Locked tight. The brass key should fit.',
  },
  chestEmpty: {
    speaker: MIRA,
    text: 'The chest stands open. Only the smell of salt and old paper left.',
  },
  noteRead: {
    speaker: ANSELM,
    text: "Oil first, then the spark — and mind the rocks, the Meridian carries your brother's letters.",
  },
  windowDark: {
    speaker: MIRA,
    text: 'Rain hammers the glass. The Meridian fights the swell, her lamp dark.',
  },
  windowBeam: {
    speaker: MIRA,
    text: 'The beam finds her. The Meridian turns for home.',
  },
  oilPoured: {
    speaker: MIRA,
    text: 'You pour the oil. The wick drinks it dark.',
  },
  oilFull: {
    speaker: MIRA,
    text: 'The wick has drunk its fill. All it wants now is a spark.',
  },
  keyNoWick: {
    speaker: MIRA,
    text: 'The key is no wick. The lamp needs oil, then a spark.',
  },
  oilNoLock: {
    speaker: MIRA,
    text: 'Oil will not pick a lock.',
  },
  keyWindow: {
    speaker: MIRA,
    text: 'No lock on the glass. Only rain, and a ship that cannot see.',
  },
  oilWindow: {
    speaker: MIRA,
    text: 'Oil on the glass would only blur the storm. Save it for the wick.',
  },
  keyAnselm: {
    speaker: ANSELM,
    text: 'Keep your key, girl. My hands want nothing but a lit lamp.',
  },
  oilAnselm: {
    speaker: ANSELM,
    text: 'Pour it in the lantern, not in my palm. The wick is the thirsty one.',
  },
  keyElse: {
    speaker: MIRA,
    text: 'The brass key wants a lock, and this is not one.',
  },
  oilElse: {
    speaker: MIRA,
    text: 'Better keep the oil for the lantern wick.',
  },
  // The sea chart, read in turn — a scene worth re-reading.
  chartEntries: [
    {
      speaker: MIRA,
      text: "Anselm's chart — the rocks inked in red, the safe channel in blue. The Meridian's course is marked in his hand.",
    },
    {
      speaker: MIRA,
      text: "'Beware the third rock,' he wrote. 'It wears the fog like a coat.'",
    },
    {
      speaker: ANSELM,
      text: "That chart cost me a winter's pay. Worth every coin tonight, eh, girl?",
    },
  ],
};

export function openingLine() {
  return LINES.opening;
}

// Anselm remembers: what he says depends on what Mira has already done.
// The most recent deed wins: a lit lamp beats the note, the note beats the
// first hello — so opening the chest first changes his very first reply.
export function anselmLine(flags) {
  if (flags.lit) {
    // The letters beat must survive winning: fold it into the victory line
    // when the note was read, so no line is ever unreachable.
    return flags.noteRead
      ? { speaker: ANSELM, text: "There she goes — and your brother's letters are safe and dry. You did it, Mira." }
      : { speaker: ANSELM, text: 'There she goes. You did it, Mira.' };
  }
  if (flags.noteRead) {
    return {
      speaker: ANSELM,
      text: "Your brother's letters are in the chest, safe and dry. Now light that lamp, girl.",
    };
  }
  if (!flags.talked) return LINES.opening;
  return { speaker: ANSELM, text: 'The storm will pass. Keep the light.' };
}
