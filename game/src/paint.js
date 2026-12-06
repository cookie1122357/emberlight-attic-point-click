// paint.js — every pixel of Emberlight Attic, drawn in code. No external assets.
import { W, H, PAL, HOTSPOTS, ITEMS, USABLE_IDS, GROUND_Y, FLOOR_TOP, itemSlot } from './config.js';

const FONT = "system-ui, 'Segoe UI', Helvetica, Arial, sans-serif";

// Deterministic pseudo-random in [0,1) so rain and clouds don't flicker.
function hash(n) {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
}

function roundRect(ctx, x, y, w, h, r) {
  const k = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + k, y);
  ctx.arcTo(x + w, y, x + w, y + h, k);
  ctx.arcTo(x + w, y + h, x, y + h, k);
  ctx.arcTo(x, y + h, x, y, k);
  ctx.arcTo(x, y, x + w, y, k);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function spot(id) {
  return HOTSPOTS.find((h) => h.id === id);
}

// --- room shell: dusk walls, beams, floorboards, rug -------------------------
function paintRoom(ctx, now) {
  const wall = ctx.createLinearGradient(0, 0, 0, FLOOR_TOP);
  wall.addColorStop(0, PAL.wallTop);
  wall.addColorStop(0.6, PAL.wallMid);
  wall.addColorStop(1, PAL.wallLow);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, FLOOR_TOP);

  const dusk = ctx.createRadialGradient(1060, 240, 30, 1060, 240, 760);
  dusk.addColorStop(0, 'rgba(255,176,96,0.20)');
  dusk.addColorStop(1, 'rgba(255,150,80,0)');
  ctx.fillStyle = dusk;
  ctx.fillRect(0, 0, W, FLOOR_TOP);

  // faint vertical plank seams on the wall
  ctx.strokeStyle = 'rgba(0,0,0,0.15)';
  ctx.lineWidth = 2;
  for (let x = 40; x < W; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, FLOOR_TOP);
    ctx.stroke();
  }

  // roof beams
  ctx.strokeStyle = PAL.beam;
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(0, 152);
  ctx.lineTo(300, 18);
  ctx.moveTo(W, 152);
  ctx.lineTo(W - 300, 18);
  ctx.stroke();
  ctx.fillStyle = PAL.beam;
  ctx.fillRect(0, 86, W, 26);
  for (const bx of [96, 430, 880, 1236]) ctx.fillRect(bx, 0, 26, FLOOR_TOP);
  ctx.fillStyle = 'rgba(255,205,150,0.07)';
  ctx.fillRect(0, 86, W, 5);

  // floorboards
  const fl = ctx.createLinearGradient(0, FLOOR_TOP, 0, 548);
  fl.addColorStop(0, PAL.floor);
  fl.addColorStop(1, PAL.floorLow);
  ctx.fillStyle = fl;
  ctx.fillRect(0, FLOOR_TOP, W, 548 - FLOOR_TOP);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (const y of [496, 514, 532]) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // round rug under the lantern table
  ellipse(ctx, 620, 532, 260, 18);
  ctx.fillStyle = PAL.rug;
  ctx.fill();
  ellipse(ctx, 620, 532, 200, 13);
  ctx.fillStyle = PAL.rugAlt;
  ctx.globalAlpha = 0.5;
  ctx.fill();
  ctx.globalAlpha = 1;
}

// --- sea chart on the wall -----------------------------------------------------
function paintChart(ctx) {
  const x = 812;
  const y = 138;
  const w = 136;
  const h = 104;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(x + 4, y + 5, w, h);
  ctx.fillStyle = PAL.woodDark;
  ctx.fillRect(x - 5, y - 5, w + 10, h + 10);
  ctx.fillStyle = '#e8d9b8';
  ctx.fillRect(x, y, w, h);
  // safe channel in blue, rocks in red, a pencilled course
  ctx.strokeStyle = '#3a6ea5';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 12, y + 84);
  ctx.quadraticCurveTo(x + 60, y + 40, x + 124, y + 22);
  ctx.stroke();
  ctx.fillStyle = '#a33327';
  for (const [rx, ry, rr] of [[34, 62, 4], [66, 48, 3], [96, 66, 5], [112, 34, 3]]) {
    ctx.beginPath();
    ctx.arc(x + rx, y + ry, rr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#5a4632';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + 18, y + 78);
  ctx.lineTo(x + 118, y + 26);
  ctx.setLineDash([4, 4]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = '#8a6d3b';
  ctx.beginPath();
  ctx.arc(x + 112, y + 20, 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 112, y + 8);
  ctx.lineTo(x + 112, y + 32);
  ctx.moveTo(x + 100, y + 20);
  ctx.lineTo(x + 124, y + 20);
  ctx.stroke();
}

// --- round window: storm, sea, the Meridian ---------------------------------
function paintWindow(ctx, st, now) {
  const wx = 1060;
  const wy = 240;
  const r = 95;
  const lit = st.flags.lit;
  ctx.save();
  ellipse(ctx, wx, wy, r, r);
  ctx.clip();

  const sky = ctx.createLinearGradient(0, wy - r, 0, wy + r);
  sky.addColorStop(0, '#2e3742');
  sky.addColorStop(0.55, PAL.storm);
  sky.addColorStop(1, PAL.sea);
  ctx.fillStyle = sky;
  ctx.fillRect(wx - r, wy - r, r * 2, r * 2);

  // drifting storm clouds
  ctx.fillStyle = 'rgba(150,160,172,0.35)';
  for (let i = 0; i < 5; i++) {
    const cx = wx - r + ((hash(i) * 240 + now * 0.012) % 260) - 30;
    ellipse(ctx, cx, wy - 58 + i * 13, 50 + hash(i + 3) * 26, 14);
    ctx.fill();
  }

  // sea
  const hz = wy + 26;
  ctx.fillStyle = PAL.sea;
  ctx.fillRect(wx - r, hz, r * 2, r);
  ctx.strokeStyle = 'rgba(180,200,215,0.22)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const y = hz + 8 + i * 12;
    const off = Math.sin(now / 500 + i) * 8;
    ctx.beginPath();
    ctx.moveTo(wx - r, y);
    ctx.quadraticCurveTo(wx + off, y - 5, wx + r, y);
    ctx.stroke();
  }

  // the Meridian: wallowing blind, or turning home once the lamp burns
  const sx = lit ? wx + 22 : wx - 24 + Math.sin(now / 900) * 5;
  ctx.save();
  ctx.translate(sx, hz + 24);
  ctx.scale(lit ? 1 : -1, 1);
  ctx.rotate(lit ? -0.04 : Math.sin(now / 700) * 0.12);
  ctx.fillStyle = '#10161c';
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.lineTo(26, 0);
  ctx.lineTo(18, 10);
  ctx.lineTo(-18, 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-2, -30, 3, 30);
  ctx.beginPath();
  ctx.moveTo(1, -28);
  ctx.lineTo(18, -4);
  ctx.lineTo(1, -4);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-1, -24);
  ctx.lineTo(-14, -4);
  ctx.lineTo(-1, -4);
  ctx.closePath();
  ctx.fill();
  if (lit) {
    ctx.fillStyle = PAL.gold;
    ellipse(ctx, 20, -2, 3, 3);
    ctx.fill();
  }
  ctx.restore();

  // the beam reaching out through the glass
  if (lit) {
    const g = ctx.createLinearGradient(wx - r, wy, wx + r, wy);
    g.addColorStop(0, 'rgba(255,200,120,0.42)');
    g.addColorStop(1, 'rgba(255,190,110,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(wx - r, wy - 32);
    ctx.lineTo(wx + r, wy + 6);
    ctx.lineTo(wx + r, wy + 58);
    ctx.lineTo(wx - r, wy + 14);
    ctx.closePath();
    ctx.fill();
  }

  // rain slanting past the glass
  ctx.strokeStyle = 'rgba(205,225,240,0.38)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 70; i++) {
    const s = hash(i);
    const rx = wx - r + ((s * 200 + now * 0.06 * (0.6 + s)) % 200);
    const ry = wy - r + ((hash(i + 9) * 200 + now * 0.55 * (0.7 + s)) % 200);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 7, ry + 20);
    ctx.stroke();
  }
  // occasional lightning wash
  if (now % 7000 < 90) {
    ctx.fillStyle = 'rgba(230,240,255,0.22)';
    ctx.fillRect(wx - r, wy - r, r * 2, r * 2);
  }
  ctx.restore();

  // brass frame + crossbars
  ctx.strokeStyle = PAL.brassDark;
  ctx.lineWidth = 12;
  ellipse(ctx, wx, wy, r + 4, r + 4);
  ctx.stroke();
  ctx.strokeStyle = PAL.brass;
  ctx.lineWidth = 3;
  ellipse(ctx, wx, wy, r + 9, r + 9);
  ctx.stroke();
  ctx.strokeStyle = PAL.brassDark;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(wx - r, wy);
  ctx.lineTo(wx + r, wy);
  ctx.moveTo(wx, wy - r);
  ctx.lineTo(wx, wy + r);
  ctx.stroke();
}

// --- table + brass lantern ----------------------------------------------------
function paintLantern(ctx, st, now) {
  const lit = st.flags.lit;
  // table: top at 392, legs down to the floor
  ctx.fillStyle = PAL.woodDark;
  ctx.fillRect(556, 408, 12, 112);
  ctx.fillRect(712, 408, 12, 112);
  ctx.fillStyle = PAL.wood;
  roundRect(ctx, 536, 392, 208, 16, 5);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(536, 406, 208, 5);

  if (lit) {
    const pulse = 0.9 + Math.sin(now / 260) * 0.1;
    const halo = ctx.createRadialGradient(640, 340, 12, 640, 340, 250 * pulse);
    halo.addColorStop(0, 'rgba(255,206,130,0.55)');
    halo.addColorStop(0.45, 'rgba(255,170,80,0.18)');
    halo.addColorStop(1, 'rgba(255,150,60,0)');
    ctx.fillStyle = halo;
    ellipse(ctx, 640, 340, 250 * pulse, 250 * pulse);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,186,100,0.16)';
    ellipse(ctx, 640, 526, 230, 24);
    ctx.fill();
  }

  const body = lit ? PAL.brass : PAL.brassDark;
  // base
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(612, 392);
  ctx.lineTo(668, 392);
  ctx.lineTo(660, 376);
  ctx.lineTo(620, 376);
  ctx.closePath();
  ctx.fill();
  // glass chamber
  const glass = ctx.createLinearGradient(0, 306, 0, 376);
  if (lit) {
    glass.addColorStop(0, '#fff0c4');
    glass.addColorStop(1, '#ff9f3c');
  } else {
    glass.addColorStop(0, '#2b2b33');
    glass.addColorStop(1, '#1d1d24');
  }
  ctx.fillStyle = glass;
  roundRect(ctx, 618, 306, 44, 70, 8);
  ctx.fill();
  ctx.strokeStyle = body;
  ctx.lineWidth = 4;
  roundRect(ctx, 618, 306, 44, 70, 8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(640, 306);
  ctx.lineTo(640, 376);
  ctx.stroke();
  // cap + handle
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(608, 306);
  ctx.lineTo(672, 306);
  ctx.lineTo(654, 284);
  ctx.lineTo(626, 284);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = body;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(640, 280, 16, Math.PI, 0);
  ctx.stroke();
  if (lit) {
    const f = 1 + Math.sin(now / 110) * 0.14;
    ctx.fillStyle = '#fff6d8';
    ellipse(ctx, 640, 344, 7 * f, 15 * f);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,170,60,0.85)';
    ellipse(ctx, 640, 350, 11 * f, 20 * f);
    ctx.fill();
  } else {
    // dry wick stub
    ctx.strokeStyle = '#3b3b44';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(640, 366);
    ctx.lineTo(640, 352);
    ctx.stroke();
  }
}

// --- sea chest ----------------------------------------------------------------
function paintChest(ctx, st) {
  const open = st.flags.chestOpen;
  const x = 130;
  const y = 440;
  const w = 200;
  const h = 80;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ellipse(ctx, 230, 524, 110, 10);
  ctx.fill();
  // body
  ctx.fillStyle = PAL.wood;
  roundRect(ctx, x, y, w, h, 6);
  ctx.fill();
  ctx.strokeStyle = PAL.woodDark;
  ctx.lineWidth = 3;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x, y + i * 20);
    ctx.lineTo(x + w, y + i * 20);
    ctx.stroke();
  }
  ctx.fillStyle = PAL.iron;
  ctx.fillRect(x + 22, y, 12, h);
  ctx.fillRect(x + w - 34, y, 12, h);
  // lid
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(open ? -1.05 : 0);
  ctx.fillStyle = PAL.woodDark;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -20);
  ctx.quadraticCurveTo(w / 2, -46, w, -20);
  ctx.lineTo(w, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PAL.iron;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(28, -2);
  ctx.lineTo(28, -30);
  ctx.moveTo(w - 28, -2);
  ctx.lineTo(w - 28, -30);
  ctx.stroke();
  ctx.restore();
  if (open) {
    // the folded note, left on top
    ctx.fillStyle = '#1b1109';
    roundRect(ctx, x + 6, y - 4, w - 12, 14, 4);
    ctx.fill();
    ctx.save();
    ctx.translate(226, 428);
    ctx.rotate(-0.12);
    ctx.fillStyle = PAL.paper;
    roundRect(ctx, -30, -16, 60, 30, 3);
    ctx.fill();
    ctx.restore();
  } else {
    // padlock
    ctx.strokeStyle = PAL.iron;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(230, 446, 10, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = PAL.brassDark;
    roundRect(ctx, 216, 446, 28, 26, 5);
    ctx.fill();
    ctx.fillStyle = '#20160e';
    ellipse(ctx, 230, 458, 4, 5);
    ctx.fill();
  }
}

// --- hearth + Old Anselm ------------------------------------------------------
function paintAnselm(ctx, now) {
  // hearth
  ctx.fillStyle = '#3a2a22';
  roundRect(ctx, 1140, 380, 140, 140, 8);
  ctx.fill();
  ctx.fillStyle = '#140c08';
  roundRect(ctx, 1164, 420, 92, 100, 10);
  ctx.fill();
  const f = 0.8 + Math.sin(now / 170) * 0.2;
  const fire = ctx.createRadialGradient(1210, 500, 4, 1210, 500, 90 * f);
  fire.addColorStop(0, 'rgba(255,180,80,0.85)');
  fire.addColorStop(1, 'rgba(255,120,40,0)');
  ctx.fillStyle = fire;
  ellipse(ctx, 1210, 500, 90 * f, 80 * f);
  ctx.fill();
  ctx.fillStyle = '#ff9a3c';
  ellipse(ctx, 1210, 508, 22 * f, 14 * f);
  ctx.fill();

  // Anselm on his stool
  const bx = 1010;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ellipse(ctx, bx, GROUND_Y + 4, 52, 10);
  ctx.fill();
  ctx.fillStyle = PAL.woodDark;
  ctx.fillRect(bx - 26, 492, 52, 10);
  ctx.fillRect(bx - 22, 502, 8, 18);
  ctx.fillRect(bx + 14, 502, 8, 18);
  // seated coat
  ctx.fillStyle = '#1d1410';
  ctx.beginPath();
  ctx.moveTo(bx - 34, 494);
  ctx.quadraticCurveTo(bx - 30, 428, bx, 422);
  ctx.quadraticCurveTo(bx + 32, 428, bx + 34, 494);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(bx - 6, 494, 44, 12);
  ctx.strokeStyle = 'rgba(255,166,86,0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(bx + 30, 432);
  ctx.quadraticCurveTo(bx + 36, 466, bx + 32, 492);
  ctx.stroke();
  // head: skin face, white chin beard, felt cap — the face stays visible
  ctx.fillStyle = PAL.skin;
  ellipse(ctx, bx + 2, 402, 17, 19);
  ctx.fill();
  ctx.fillStyle = '#241a14';
  ellipse(ctx, bx - 4, 398, 1.8, 2.2);
  ctx.fill();
  ellipse(ctx, bx + 8, 398, 1.8, 2.2);
  ctx.fill();
  ctx.fillStyle = '#e9e3d6';
  ctx.beginPath();
  ctx.moveTo(bx - 10, 414);
  ctx.quadraticCurveTo(bx + 2, 452, bx + 14, 414);
  ctx.quadraticCurveTo(bx + 2, 422, bx - 10, 414);
  ctx.fill();
  ctx.fillStyle = '#2b211a';
  ellipse(ctx, bx + 2, 388, 30, 7);
  ctx.fill();
  roundRect(ctx, bx - 16, 368, 36, 22, 6);
  ctx.fill();
}

// --- Mira ---------------------------------------------------------------------
function paintMira(ctx, st, now) {
  const m = st.mira;
  const bob = m.walking ? Math.sin(now / 90) * 3 : 0;
  const swing = m.walking ? Math.sin(now / 90) * 8 : 0;
  const x = m.x;
  const y = m.y + bob;
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ellipse(ctx, m.x, m.y + 4, 30, 8);
  ctx.fill();
  // legs
  ctx.strokeStyle = '#20242e';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 5, y - 42);
  ctx.lineTo(x - 6 + swing, y - 4);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 5, y - 42);
  ctx.lineTo(x + 6 - swing, y - 4);
  ctx.stroke();
  ctx.fillStyle = '#171a22';
  roundRect(ctx, x - 16 + swing, y - 8, 20, 8, 3);
  ctx.fill();
  roundRect(ctx, x - 4 - swing, y - 8, 20, 8, 3);
  ctx.fill();
  // coat
  ctx.fillStyle = PAL.coat;
  ctx.beginPath();
  ctx.moveTo(x - 20, y - 40);
  ctx.lineTo(x - 16, y - 108);
  ctx.lineTo(x + 16, y - 108);
  ctx.lineTo(x + 20, y - 40);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PAL.coat;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x - 15, y - 100);
  ctx.lineTo(x - 22 - swing * 0.5, y - 60);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 15, y - 100);
  ctx.lineTo(x + 22 + swing * 0.5, y - 60);
  ctx.stroke();
  // red scarf, one end fluttering
  ctx.fillStyle = PAL.scarf;
  roundRect(ctx, x - 17, y - 116, 34, 12, 5);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 8, y - 110);
  ctx.lineTo(x + 22 + swing * 0.4, y - 74);
  ctx.lineTo(x + 12, y - 76);
  ctx.closePath();
  ctx.fill();
  // head: skin, hair bun, eyes
  ctx.fillStyle = PAL.skin;
  ellipse(ctx, x, y - 132, 14, 16);
  ctx.fill();
  ctx.fillStyle = PAL.hair;
  ctx.beginPath();
  ctx.arc(x, y - 136, 15, Math.PI, 0);
  ctx.fill();
  ellipse(ctx, x - 15, y - 140, 8, 8);
  ctx.fill();
  ctx.fillStyle = '#241a14';
  ellipse(ctx, x - 5, y - 131, 1.8, 2.2);
  ctx.fill();
  ellipse(ctx, x + 5, y - 131, 1.8, 2.2);
  ctx.fill();
  ctx.lineCap = 'butt';
}

// --- hotspot glow rings --------------------------------------------------------
function paintRings(ctx, st, now) {
  for (const id of USABLE_IDS) {
    const h = spot(id);
    if (!h) continue;
    const hot = st.hover === id;
    const a = hot
      ? 0.5 + Math.sin(now / 220) * 0.2
      : 0.16 + Math.sin(now / 620 + h.x) * 0.1;
    ctx.strokeStyle = `rgba(242,198,106,${Math.max(0.05, a)})`;
    ctx.lineWidth = hot ? 3.5 : 2;
    ellipse(ctx, h.x, h.y, h.rx, h.ry);
    ctx.stroke();
    if (hot) {
      const g = ctx.createRadialGradient(h.x, h.y, 4, h.x, h.y, Math.max(h.rx, h.ry));
      g.addColorStop(0, 'rgba(255,206,130,0.14)');
      g.addColorStop(1, 'rgba(255,206,130,0)');
      ctx.fillStyle = g;
      ellipse(ctx, h.x, h.y, h.rx, h.ry);
      ctx.fill();
    }
  }
}

// --- inventory strip ------------------------------------------------------------
function paintKeyIcon(ctx, cx, cy) {
  ctx.strokeStyle = PAL.gold;
  ctx.lineWidth = 3.5;
  ellipse(ctx, cx - 14, cy, 7, 7);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 7, cy);
  ctx.lineTo(cx + 16, cy);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + 10, cy);
  ctx.lineTo(cx + 10, cy + 7);
  ctx.moveTo(cx + 16, cy);
  ctx.lineTo(cx + 16, cy + 8);
  ctx.stroke();
}

function paintOilIcon(ctx, cx, cy) {
  ctx.fillStyle = '#9fb0bd';
  roundRect(ctx, cx - 14, cy - 6, 22, 15, 4);
  ctx.fill();
  ctx.strokeStyle = '#9fb0bd';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx + 8, cy - 2);
  ctx.lineTo(cx + 20, cy - 10);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx - 4, cy - 8, 7, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = PAL.gold;
  ellipse(ctx, cx + 21, cy - 6, 2, 3);
  ctx.fill();
}

function paintInventory(ctx, st) {
  ctx.fillStyle = 'rgba(16,10,7,0.88)';
  ctx.fillRect(0, 648, W, 64);
  ctx.strokeStyle = 'rgba(242,198,106,0.3)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 649);
  ctx.lineTo(W, 649);
  ctx.stroke();
  ctx.font = `12px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(240,225,200,0.55)';
  ctx.fillText('SATCHEL', 32, 686);
  ITEMS.slice(0, 2).forEach((it, i) => {
    const s = itemSlot(i);
    const sel = st.selected === it.id;
    ctx.fillStyle = sel ? 'rgba(80,54,26,0.9)' : 'rgba(38,26,18,0.9)';
    roundRect(ctx, s.x, s.y, s.w, s.h, 8);
    ctx.fill();
    ctx.strokeStyle = sel ? PAL.gold : 'rgba(200,170,120,0.35)';
    ctx.lineWidth = sel ? 2.5 : 1.5;
    roundRect(ctx, s.x, s.y, s.w, s.h, 8);
    ctx.stroke();
    if (it.id === 'key') paintKeyIcon(ctx, s.x + s.w / 2, s.y + s.h / 2);
    else paintOilIcon(ctx, s.x + s.w / 2, s.y + s.h / 2);
    ctx.font = `11px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillStyle = sel ? PAL.gold : 'rgba(235,220,195,0.7)';
    ctx.fillText(it.name, s.x + s.w / 2, 708);
  });
  ctx.textAlign = 'left';
}

// --- dialogue bar + toast --------------------------------------------------------
function wrapText(ctx, text, maxW) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(t).width > maxW && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = t;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function paintDialogue(ctx, st) {
  const line = st.line;
  if (!line || !line.text) return;
  ctx.fillStyle = 'rgba(18,12,8,0.8)';
  roundRect(ctx, 24, 556, 760, 84, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(242,198,106,0.28)';
  ctx.lineWidth = 2;
  roundRect(ctx, 24, 556, 760, 84, 14);
  ctx.stroke();
  ctx.font = `bold 14px ${FONT}`;
  ctx.fillStyle = PAL.gold;
  ctx.textAlign = 'left';
  ctx.fillText(line.speaker || '', 44, 580);
  ctx.font = `15px ${FONT}`;
  ctx.fillStyle = PAL.paper;
  const lines = wrapText(ctx, line.text, 700).slice(0, 3);
  lines.forEach((t, i) => ctx.fillText(t, 44, 602 + i * 19));
}

function paintToast(ctx, st) {
  if (!st.toast) return;
  ctx.font = `13px ${FONT}`;
  const w = ctx.measureText(st.toast).width + 32;
  ctx.fillStyle = 'rgba(18,12,8,0.82)';
  roundRect(ctx, W / 2 - w / 2, 24, w, 30, 15);
  ctx.fill();
  ctx.strokeStyle = 'rgba(242,198,106,0.35)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, W / 2 - w / 2, 24, w, 30, 15);
  ctx.stroke();
  ctx.fillStyle = PAL.paper;
  ctx.textAlign = 'center';
  ctx.fillText(st.toast, W / 2, 44);
  ctx.textAlign = 'left';
}

// --- victory overlay (scene stays visible behind it) ------------------------------
function paintVictory(ctx, now) {
  ctx.fillStyle = 'rgba(12,7,4,0.55)';
  ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(W / 2, 320, 20, W / 2, 320, 420);
  g.addColorStop(0, `rgba(255,190,110,${0.16 + Math.sin(now / 500) * 0.04})`);
  g.addColorStop(1, 'rgba(255,170,80,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.font = `bold 44px ${FONT}`;
  ctx.fillStyle = PAL.gold;
  ctx.fillText('THE MERIDIAN TURNS FOR HOME', W / 2, 320);
  ctx.font = `18px ${FONT}`;
  ctx.fillStyle = PAL.paper;
  ctx.fillText("The lamp burns. The rocks are marked. Your brother's letters are safe.", W / 2, 358);
  ctx.font = `14px ${FONT}`;
  ctx.fillStyle = 'rgba(240,225,200,0.7)';
  ctx.fillText('Emberlight Attic — chapter complete', W / 2, 392);
  ctx.textAlign = 'left';
}

// --- hover tooltip: the cursor saying what answers back ---------------------------
function paintTooltip(ctx, st) {
  const h = st.hover && spot(st.hover);
  if (!h) return;
  const p = st.pointer;
  const ax = p.has ? p.x + 16 : h.x + h.rx * 0.5;
  const ay = p.has ? p.y + 18 : h.y - h.ry - 40;
  ctx.font = `bold 13px ${FONT}`;
  const w1 = ctx.measureText(h.label).width;
  ctx.font = `12px ${FONT}`;
  const w2 = ctx.measureText(h.verb).width;
  const w = Math.max(w1, w2) + 22;
  const hh = 44;
  const x = Math.max(8, Math.min(W - w - 8, ax));
  const y = Math.max(8, Math.min(H - hh - 8, ay));
  ctx.fillStyle = 'rgba(20,13,8,0.9)';
  roundRect(ctx, x, y, w, hh, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(242,198,106,0.5)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, w, hh, 8);
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.font = `bold 13px ${FONT}`;
  ctx.fillStyle = PAL.paper;
  ctx.fillText(h.label, x + 11, y + 18);
  ctx.font = `12px ${FONT}`;
  ctx.fillStyle = PAL.gold;
  ctx.fillText(h.verb, x + 11, y + 34);
}

// --- frame -----------------------------------------------------------------------
export function draw(ctx, st, now) {
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  paintRoom(ctx, now);
  paintChart(ctx);
  paintWindow(ctx, st, now);
  if (st.flags.lit) {
    // warm beam across the room, lantern to window
    const a = 0.16 + Math.sin(now / 420) * 0.03;
    const g = ctx.createLinearGradient(640, 320, 1060, 240);
    g.addColorStop(0, `rgba(255,196,116,${a + 0.14})`);
    g.addColorStop(1, 'rgba(255,190,110,0.03)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(626, 316);
    ctx.lineTo(1058, 168);
    ctx.lineTo(1058, 336);
    ctx.lineTo(654, 344);
    ctx.closePath();
    ctx.fill();
  }
  paintAnselm(ctx, now);
  paintChest(ctx, st);
  paintLantern(ctx, st, now);
  paintRings(ctx, st, now);
  paintMira(ctx, st, now);
  paintDialogue(ctx, st);
  paintInventory(ctx, st);
  paintToast(ctx, st);
  if (st.flags.won) paintVictory(ctx, now);
  paintTooltip(ctx, st);
  ctx.restore();
}
