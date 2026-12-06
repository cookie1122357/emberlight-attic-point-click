// walk.js — Mira's movement along the attic floor.
import { W } from './config.js';

const SPEED = 260; // px per second
const ARRIVE = 2; // px tolerance
const MARGIN = 48; // keep Mira inside the room
const MAX_DT = 0.1; // guard against tab-switch jumps

export function startWalk(st, x) {
  const target = Math.max(MARGIN, Math.min(W - MARGIN, x));
  st.mira.tx = target;
  st.mira.walking = true;
  st.mira.bob = 1;
}

export function updateWalk(st, dt) {
  const m = st.mira;
  if (!m.walking) {
    m.bob = 0;
    return;
  }
  const step = SPEED * Math.max(0, Math.min(MAX_DT, dt || 0));
  const delta = m.tx - m.x;
  const move = Math.min(step, Math.abs(delta)) * Math.sign(delta);
  m.x += move;
  if (Math.abs(m.tx - m.x) <= ARRIVE) {
    m.x = m.tx;
    m.walking = false;
    m.bob = 0;
    return;
  }
  m.bob = 1;
}
