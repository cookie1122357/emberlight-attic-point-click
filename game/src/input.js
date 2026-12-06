// input.js — pointer, hover cursor, clicks, keyboard. No game logic lives here;
// clicks turn into a walk order plus a pending action that main.js runs on arrival.
import { HOTSPOTS, ITEMS, itemSlot } from './config.js';
import { startWalk } from './walk.js';
import { GROUND_Y } from './config.js';

function toLogical(canvas, clientX, clientY) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((clientX - r.left) / r.width) * 1280,
    y: ((clientY - r.top) / r.height) * 720,
  };
}

function hitHotspot(x, y) {
  for (const h of HOTSPOTS) {
    const dx = (x - h.x) / h.rx;
    const dy = (y - h.y) / h.ry;
    if (dx * dx + dy * dy <= 1) return h;
  }
  return null;
}

function hitItem(x, y) {
  for (let i = 0; i < ITEMS.length; i++) {
    const s = itemSlot(i);
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return ITEMS[i].id;
  }
  return null;
}

function walkToHotspot(st, h) {
  // Mira stops a little short of the hotspot so she never stands inside it.
  const stopX = h.x + (st.mira.x < h.x ? -h.rx * 0.4 : h.rx * 0.4);
  startWalk(st, stopX);
}

export function attachInput(canvas, st) {
  canvas.addEventListener('pointermove', (e) => {
    const p = toLogical(canvas, e.clientX, e.clientY);
    st.pointer = { x: p.x, y: p.y, has: true };
    const h = hitHotspot(p.x, p.y);
    st.hover = h ? h.id : null;
    const item = hitItem(p.x, p.y);
    canvas.style.cursor = h || item ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerleave', () => {
    st.pointer.has = false;
    st.hover = null;
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('click', (e) => {
    const p = toLogical(canvas, e.clientX, e.clientY);
    const item = hitItem(p.x, p.y);
    if (item) {
      st.selected = st.selected === item ? null : item;
      st.toast = st.selected
        ? `${ITEMS.find((i) => i.id === item).name} in hand — click something to use it.`
        : '';
      return;
    }
    const h = hitHotspot(p.x, p.y);
    if (h) {
      walkToHotspot(st, h);
      st.pending =
        st.selected != null
          ? { kind: 'use', item: st.selected, hotspot: h.id }
          : { kind: 'act', hotspot: h.id };
      return;
    }
    // empty floor: just walk there, putting any held item away
    if (p.y > 470 && p.y < 640) {
      startWalk(st, p.x);
      st.pending = null;
      st.selected = null;
      st.toast = '';
    }
  });

  canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    st.selected = null;
    st.toast = '';
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      st.selected = null;
      st.toast = '';
      return;
    }
    if (e.key === '1' || e.key === '2') {
      const it = ITEMS[Number(e.key) - 1];
      if (it) st.selected = st.selected === it.id ? null : it.id;
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const ids = HOTSPOTS.map((h) => h.id);
      const i = ids.indexOf(st.hover);
      const next = ids[(i + 1) % ids.length];
      st.hover = next;
      const h = HOTSPOTS.find((x) => x.id === next);
      st.pointer = { x: h.x, y: h.y, has: true };
      return;
    }
    if (e.key === 'Enter' && st.hover) {
      const h = HOTSPOTS.find((x) => x.id === st.hover);
      walkToHotspot(st, h);
      st.pending =
        st.selected != null
          ? { kind: 'use', item: st.selected, hotspot: h.id }
          : { kind: 'act', hotspot: h.id };
    }
    if (e.key === 'r' || e.key === 'R') {
      if (st.flags.won) window.location.reload();
    }
  });
}

// For shots.js / tests: resolve a click without a real pointer event.
export function clickAt(st, x, y) {
  const item = hitItem(x, y);
  if (item) {
    st.selected = st.selected === item ? null : item;
    return { type: 'item', id: item };
  }
  const h = hitHotspot(x, y);
  if (h) {
    walkToHotspot(st, h);
    st.pending =
      st.selected != null
        ? { kind: 'use', item: st.selected, hotspot: h.id }
        : { kind: 'act', hotspot: h.id };
    return { type: 'hotspot', id: h.id };
  }
  if (y > 470 && y < 640) {
    startWalk(st, x);
    st.pending = null;
    st.selected = null;
    return { type: 'walk' };
  }
  return null;
}
