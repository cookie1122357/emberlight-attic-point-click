// main.js — bootstrap: canvas setup, screenshot presets, game loop.
import { W, H } from './config.js';
import { state } from './state.js';
import { draw } from './paint.js';
import { attachInput } from './input.js';
import { updateWalk } from './walk.js';
import { act, useItem } from './puzzle.js';
import { applyShot, shotFromUrl } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
fitCanvas();
window.addEventListener('resize', fitCanvas);

applyShot(state, shotFromUrl());
attachInput(canvas, state);

// Run whatever Mira was sent to do, now that she has arrived.
function runPending() {
  const p = state.pending;
  if (!p || state.mira.walking) return;
  state.pending = null;
  const line = p.kind === 'use' ? useItem(state, p.item, p.hotspot) : act(state, p.hotspot);
  if (line) state.line = line;
  if (p.kind === 'use') state.selected = null;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  updateWalk(state, dt);
  runPending();
  draw(ctx, state, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
