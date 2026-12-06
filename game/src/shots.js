// shots.js — deterministic states for the screenshots (?shot=start|play|end).
// Each preset keeps the whole game visible: scene, character, three glowing
// hotspots, a dialogue line, and the two-item inventory strip.
import { LINES } from './dialogue.js';

export function applyShot(st, name) {
  if (name === 'play') {
    // Mid-puzzle: chest already opened (note found), oil in hand, hovering the
    // lantern so its tooltip shows — the cursor "speaking" on camera.
    st.flags.talked = true;
    st.flags.chestOpen = true;
    st.flags.noteRead = true;
    st.selected = 'oil';
    st.hover = 'lantern';
    st.pointer = { x: 700, y: 300, has: true };
    st.mira.x = 560;
    st.mira.tx = 560;
    st.line = LINES.noteRead;
    return;
  }
  if (name === 'end') {
    // Won: lamp lit, beam out the window, victory overlay over the live scene.
    st.flags.talked = true;
    st.flags.chestOpen = true;
    st.flags.noteRead = true;
    st.flags.oiled = true;
    st.flags.lit = true;
    st.flags.won = true;
    st.mira.x = 850;
    st.mira.tx = 850;
    st.line = LINES.lampLit;
    return;
  }
  // 'start' (default): fresh attic, Anselm's opening line, Mira standing clear
  // of the lantern (left of the table) so all three hotspots read at once.
  st.mira.x = 480;
  st.mira.tx = 480;
  st.hover = null;
}

export function shotFromUrl() {
  const q = new URLSearchParams(window.location.search);
  return q.get('shot') || 'start';
}
