// All of the artwork in Twin Lanterns is drawn here with plain canvas
// shapes — no image files, so the game plays offline from its own folder.
// drawScene(ctx, level, twin) paints one picture; when twin is true the
// seven differences of that level are applied, everything else is the
// same deterministic drawing, pixel for pixel.

import { PANEL_W, PANEL_H } from './levels.js';

function circle(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function ellipse(c, x, y, rx, ry, fill) {
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fillStyle = fill; c.fill();
}
function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function rr(c, x, y, w, h, r, fill) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
  c.fillStyle = fill; c.fill();
}
function poly(c, pts, fill) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fillStyle = fill; c.fill();
}
function line(c, x1, y1, x2, y2, stroke, w = 3) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}
function grad(c, y0, y1, stops) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  for (const [at, col] of stops) g.addColorStop(at, col);
  return g;
}
// Deterministic scatter so both pictures share every pebble and star.
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function cloud(c, x, y, s, fill) {
  ellipse(c, x, y, 44 * s, 17 * s, fill);
  ellipse(c, x - 30 * s, y + 5 * s, 30 * s, 13 * s, fill);
  ellipse(c, x + 32 * s, y + 5 * s, 32 * s, 14 * s, fill);
  ellipse(c, x + 2 * s, y - 12 * s, 28 * s, 15 * s, fill);
}
function bird(c, x, y, s, col) {
  c.beginPath();
  c.moveTo(x - 11 * s, y); c.quadraticCurveTo(x - 4 * s, y - 8 * s, x, y);
  c.quadraticCurveTo(x + 4 * s, y - 8 * s, x + 11 * s, y);
  c.strokeStyle = col; c.lineWidth = 2.6 * s; c.lineCap = 'round'; c.stroke();
}
function pine(c, x, y, h, dark, light) {
  rect(c, x - 4, y - 14, 8, 16, '#5a3d26');
  for (let i = 0; i < 3; i++) {
    const w = (h * 0.42) * (1 - i * 0.24), top = y - h + i * h * 0.26;
    poly(c, [[x - w / 2, top + h * 0.34], [x + w / 2, top + h * 0.34], [x, top]], i % 2 ? light : dark);
  }
}
function lanternPost(c, x, y, lit, postCol = '#33415e') {
  rect(c, x - 3, y - 74, 6, 74, postCol);
  rect(c, x - 13, y - 96, 26, 5, postCol);
  rr(c, x - 11, y - 91, 22, 26, 5, lit ? '#ffd98a' : '#9aa3b8');
  if (lit) {
    const g = c.createRadialGradient(x, y - 78, 2, x, y - 78, 44);
    g.addColorStop(0, 'rgba(255,205,110,.55)'); g.addColorStop(1, 'rgba(255,205,110,0)');
    circle(c, x, y - 78, 44, g);
    circle(c, x, y - 78, 6, '#fff3cf');
  }
  line(c, x - 11, y - 78, x + 11, y - 78, postCol, 2);
}

/* ---------------- Scene 1: Harbor Dawn ---------------- */

function house(c, x, y, w, h, wall, roof, litWindows, darkOne) {
  rect(c, x, y, w, h, wall);
  poly(c, [[x - 8, y], [x + w + 8, y], [x + w / 2, y - 34]], roof);
  rect(c, x + w / 2 - 9, y + h - 34, 18, 34, '#6b4630');
  circle(c, x + w / 2 + 5, y + h - 17, 2.4, '#ffd98a');
  const wins = [[x + 12, y + 16], [x + w - 28, y + 16], [x + 12, y + 48], [x + w - 28, y + 48]];
  wins.forEach(([wx, wy], i) => {
    const lit = litWindows.includes(i) && !(darkOne && i === 0);
    rr(c, wx, wy, 16, 20, 3, lit ? '#ffdf94' : '#7d8aa8');
    line(c, wx + 8, wy, wx + 8, wy + 20, 'rgba(60,50,40,.5)', 2);
    line(c, wx, wy + 10, wx + 16, wy + 10, 'rgba(60,50,40,.5)', 2);
  });
}

function boat(c, x, y, s, hull, stripe) {
  line(c, x, y - 92 * s, x, y, '#5a3d26', 4 * s);
  poly(c, [[x + 4 * s, y - 90 * s], [x + 4 * s, y - 8 * s], [x + 52 * s, y - 8 * s]], '#fff6e3');
  if (stripe) {
    c.save();
    c.beginPath();
    c.moveTo(x + 4 * s, y - 90 * s); c.lineTo(x + 4 * s, y - 8 * s); c.lineTo(x + 52 * s, y - 8 * s);
    c.closePath(); c.clip();
    rect(c, x, y - 52 * s, 56 * s, 13 * s, '#e4572e');
    c.restore();
  }
  poly(c, [[x - 4 * s, y - 80 * s], [x - 4 * s, y - 8 * s], [x - 38 * s, y - 8 * s]], '#f3e2c2');
  poly(c, [[x - 58 * s, y], [x + 62 * s, y], [x + 44 * s, y + 24 * s], [x - 40 * s, y + 24 * s]], hull);
  rect(c, x - 58 * s, y - 5 * s, 120 * s, 7 * s, '#7a4a2c');
  ellipse(c, x, y + 34 * s, 62 * s, 7 * s, 'rgba(255,255,255,.35)');
}

function drawHarbor(c, twin) {
  const d = (id) => twin; // every listed id changes in the twin
  rect(c, 0, 0, PANEL_W, PANEL_H, grad(c, 0, 340, [[0, '#8ec9e8'], [0.55, '#cdeaf2'], [1, '#ffe9c4']]));
  // sun and its halo (difference: sun-halo)
  if (!d('sun-halo')) {
    const g = c.createRadialGradient(92, 84, 10, 92, 84, 78);
    g.addColorStop(0, 'rgba(255,214,120,.85)'); g.addColorStop(1, 'rgba(255,214,120,0)');
    circle(c, 92, 84, 78, g);
    c.beginPath(); c.arc(92, 84, 52, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(255,190,80,.75)'; c.lineWidth = 5; c.stroke();
  }
  circle(c, 92, 84, 34, '#ffd35c');
  circle(c, 92, 84, 27, '#ffe08a');
  cloud(c, 238, 66, 0.9, 'rgba(255,255,255,.92)');
  cloud(c, 420, 48, 0.7, 'rgba(255,255,255,.85)');
  cloud(c, 150, 140, 0.6, 'rgba(255,255,255,.7)');
  // bird flock (difference: birds — one leaves)
  const flock = [[306, 84], [338, 70], [368, 88], [322, 108], [356, 112]];
  flock.forEach(([x, y], i) => { if (!(d('birds') && i === 1)) bird(c, x, y, 1, '#33506e'); });
  // far hills
  poly(c, [[0, 300], [90, 218], [190, 282], [300, 205], [420, 286], [520, 232], [596, 292], [596, 340], [0, 340]], '#7fae9b');
  poly(c, [[0, 322], [130, 262], [260, 318], [400, 258], [596, 322], [596, 348], [0, 348]], '#5d947e');
  // shore cottages; the middle cottage carries the window difference
  house(c, 36, 252, 84, 88, '#fdf0d5', '#c6503c', [0, 2, 3], false);
  house(c, 138, 238, 96, 102, '#ffe3ba', '#14707e', [0, 1, 3], d('window'));
  house(c, 252, 258, 78, 82, '#f6d9e0', '#8a4a7a', [1, 2], false);
  // clock tower behind the cottages
  rect(c, 344, 196, 34, 144, '#e8dcc0');
  poly(c, [[338, 196], [384, 196], [361, 158]], '#33415e');
  circle(c, 361, 224, 15, '#fffaf0');
  line(c, 361, 224, 361, 213, '#33415e', 3);
  line(c, 361, 224, 369, 228, '#33415e', 3);
  // lighthouse on its rock (difference: flag colour)
  poly(c, [[448, 368], [596, 368], [566, 300], [486, 300]], '#6d7a8c');
  poly(c, [[470, 368], [560, 368], [538, 318], [496, 318]], '#8593a8');
  for (let i = 0; i < 4; i++) {
    const y = 176 + i * 34, w = 46 - i * 2;
    poly(c, [[512 - w / 2, y + 34], [512 + w / 2, y + 34], [512 + (w - 4) / 2, y], [512 - (w - 4) / 2, y]],
      i % 2 ? '#f4f1e8' : '#d94f3d');
  }
  rect(c, 490, 152, 44, 26, '#33415e');
  rr(c, 500, 157, 24, 17, 3, '#ffe9a8');
  poly(c, [[486, 152], [538, 152], [512, 128]], '#22315e');
  line(c, 512, 128, 512, 102, '#22315e', 3);
  poly(c, [[512, 102], [512, 122], [544, 112]], d('flag') ? '#14707e' : '#e4572e');
  // sea
  rect(c, 0, 340, PANEL_W, 150, grad(c, 340, 490, [[0, '#3d9db5'], [1, '#1d6e8c']]));
  const r = rng(42);
  for (let i = 0; i < 70; i++) {
    const x = r() * PANEL_W, y = 350 + r() * 132, w = 14 + r() * 30;
    line(c, x, y, x + w, y, `rgba(255,255,255,${0.14 + r() * 0.25})`, 2.4);
  }
  ellipse(c, 92, 392, 46, 8, 'rgba(255,211,92,.45)');
  ellipse(c, 92, 424, 34, 6, 'rgba(255,211,92,.35)');
  // boats (difference: sail stripe)
  boat(c, 176, 442, 1, '#b23a2e', !d('sail'));
  boat(c, 356, 466, 0.72, '#14707e', true);
  boat(c, 272, 482, 0.55, '#e08a2e', true);
  // dock foreground
  rect(c, 0, 490, PANEL_W, 62, '#8a5a38');
  for (let x = 0; x < PANEL_W; x += 46) line(c, x, 490, x, 552, 'rgba(70,42,22,.45)', 3);
  rect(c, 0, 490, PANEL_W, 8, '#a06a42');
  // crates and barrels
  rr(c, 118, 500, 44, 40, 4, '#c98d54'); line(c, 118, 500, 162, 540, '#8a5a38', 4); line(c, 162, 500, 118, 540, '#8a5a38', 4);
  rr(c, 168, 510, 36, 32, 4, '#b57a44'); line(c, 168, 526, 204, 526, '#8a5a38', 4);
  ellipse(c, 248, 502, 20, 7, '#7a4a2c'); rect(c, 228, 502, 40, 38, '#96603a'); ellipse(c, 248, 540, 20, 7, '#7a4a2c');
  line(c, 228, 516, 268, 516, '#5f3a20', 4);
  // coiled rope
  c.beginPath(); c.arc(322, 524, 22, 0, Math.PI * 2); c.strokeStyle = '#d9b878'; c.lineWidth = 7; c.stroke();
  c.beginPath(); c.arc(322, 524, 11, 0, Math.PI * 2); c.stroke();
  // lantern posts (difference: the left one is unlit in the twin)
  lanternPost(c, 74, 552, !d('lantern'));
  lanternPost(c, 548, 552, true);
  // the supervising cat (difference: white patch)
  const cx = 458, cy = 520;
  ellipse(c, cx, cy + 12, 30, 17, '#3c4257');
  circle(c, cx - 24, cy - 4, 15, '#3c4257');
  poly(c, [[cx - 36, cy - 14], [cx - 30, cy - 28], [cx - 22, cy - 15]], '#3c4257');
  poly(c, [[cx - 18, cy - 16], [cx - 10, cy - 29], [cx - 6, cy - 14]], '#3c4257');
  circle(c, cx - 29, cy - 5, 2.6, '#ffd35c'); circle(c, cx - 18, cy - 5, 2.6, '#ffd35c');
  if (!d('cat')) ellipse(c, cx + 8, cy + 14, 15, 11, '#f6f1e6');
  c.beginPath(); c.moveTo(cx + 28, cy + 16);
  c.quadraticCurveTo(cx + 52, cy + 4, cx + 46, cy - 20);
  c.strokeStyle = '#3c4257'; c.lineWidth = 8; c.lineCap = 'round'; c.stroke();
}

/* ---------------- Scene 2: Market Noon ---------------- */

function stall(c, x, y, awningA, awningB, goods) {
  rect(c, x, y, 150, 12, '#7a4a2c');
  rect(c, x + 6, y + 12, 10, 96, '#96603a');
  rect(c, x + 134, y + 12, 10, 96, '#96603a');
  // striped awning with a scalloped edge
  for (let i = 0; i < 6; i++) {
    poly(c, [[x - 8 + i * 28, y - 44], [x + 20 + i * 28, y - 44], [x + 14 + i * 28, y], [x - 14 + i * 28, y]],
      i % 2 ? awningB : awningA);
    circle(c, x - 1 + i * 28, y, 13, i % 2 ? awningB : awningA);
  }
  rect(c, x - 4, y + 62, 158, 14, '#a06a42');
  rect(c, x + 2, y + 76, 146, 44, '#8a5a38');
  goods(c, x, y);
}
function fruitPile(c, x, y, col, hi) {
  const rows = [5, 4, 3];
  rows.forEach((n, ri) => {
    for (let i = 0; i < n; i++) {
      const fx = x + i * 24 + ri * 12, fy = y - ri * 17;
      circle(c, fx, fy, 12, col);
      circle(c, fx - 4, fy - 4, 4, hi);
    }
  });
}

function drawMarket(c, twin) {
  const d = () => twin;
  rect(c, 0, 0, PANEL_W, PANEL_H, grad(c, 0, 330, [[0, '#7ec8ee'], [1, '#dff4fb']]));
  circle(c, 70, 66, 30, '#ffd35c'); circle(c, 70, 66, 23, '#ffe08a');
  cloud(c, 210, 58, 0.85, 'rgba(255,255,255,.95)');
  cloud(c, 392, 86, 0.65, 'rgba(255,255,255,.9)');
  // balloons (difference: one floats away)
  const balloons = [[452, 74, '#e4572e'], [486, 96, '#7a4a9e'], [518, 66, '#14707e']];
  balloons.forEach(([x, y, col], i) => {
    if (d('balloon') && i === 1) return;
    ellipse(c, x, y, 21, 26, col);
    ellipse(c, x - 7, y - 9, 6, 9, 'rgba(255,255,255,.55)');
    poly(c, [[x - 4, y + 26], [x + 4, y + 26], [x, y + 34]], col);
    c.beginPath(); c.moveTo(x, y + 34);
    c.quadraticCurveTo(x - 8, y + 66, x + 2, y + 96);
    c.strokeStyle = 'rgba(50,55,80,.6)'; c.lineWidth = 2; c.stroke();
  });
  // rooftops behind the square
  const roofs = [[0, 208, 120, '#e8b4a0', '#b23a2e'], [118, 188, 110, '#f6e3ba', '#c96a2e'],
                 [356, 196, 104, '#d9e6d0', '#5d947e']];
  roofs.forEach(([x, y, w, wall, roof]) => {
    rect(c, x, y, w, 150, wall);
    poly(c, [[x - 6, y], [x + w + 6, y], [x + w / 2, y - 42]], roof);
    for (let i = 0; i < 3; i++) rr(c, x + 16 + i * (w / 3), y + 26, 20, 28, 3, '#8fb6c9');
  });
  // clock tower (difference: the time)
  rect(c, 492, 176, 56, 196, '#efe3c8');
  poly(c, [[486, 176], [554, 176], [520, 122]], '#33415e');
  circle(c, 520, 232, 27, '#fffaf0');
  c.beginPath(); c.arc(520, 232, 27, 0, Math.PI * 2);
  c.strokeStyle = '#33415e'; c.lineWidth = 4; c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    circle(c, 520 + Math.sin(a) * 21, 232 - Math.cos(a) * 21, 2, '#33415e');
  }
  line(c, 520, 232, 520, 214, '#22315e', 4);
  if (d('clock')) line(c, 520, 232, 506, 240, '#22315e', 4);
  else line(c, 520, 232, 534, 240, '#22315e', 4);
  rr(c, 506, 300, 28, 72, 12, '#6b4630');
  // bunting across the square (difference: one flag's colour)
  const flagCols = ['#e4572e', '#f2b33d', '#14707e', '#7a4a9e', '#3d9db5'];
  c.beginPath(); c.moveTo(6, 118);
  c.quadraticCurveTo(298, 196, 590, 112);
  c.strokeStyle = 'rgba(50,55,80,.55)'; c.lineWidth = 2.5; c.stroke();
  for (let i = 0; i < 13; i++) {
    const t = (i + 0.5) / 13;
    const x = (1 - t) * (1 - t) * 6 + 2 * (1 - t) * t * 298 + t * t * 590;
    const y = (1 - t) * (1 - t) * 118 + 2 * (1 - t) * t * 196 + t * t * 112;
    let col = flagCols[i % flagCols.length];
    if (d('bunting') && i === 6) col = '#e4572e';
    poly(c, [[x - 13, y], [x + 13, y], [x, y + 30]], col);
  }
  // cobbled square
  rect(c, 0, 372, PANEL_W, 180, '#d9c49c');
  const r = rng(7);
  for (let i = 0; i < 90; i++) {
    ellipse(c, r() * PANEL_W, 382 + r() * 162, 16 + r() * 18, 6 + r() * 5, 'rgba(160,130,90,.35)');
  }
  // stalls (differences: first awning colour, middle fruit)
  stall(c, 26, 282, d('awning') ? '#14707e' : '#e4572e', '#fff6e3', (cc, x, y) => {
    fruitPile(cc, x + 34, y + 52, '#d94f3d', '#ff9a8a');
    fruitPile(cc, x + 104, y + 52, '#7ab648', '#c4e39a');
  });
  stall(c, 222, 282, '#7a4a9e', '#fff6e3', (cc, x, y) => {
    if (d('fruit')) fruitPile(cc, x + 40, y + 52, '#f2d13d', '#fff3a8');
    else fruitPile(cc, x + 40, y + 52, '#f08a24', '#ffc98a');
    fruitPile(cc, x + 108, y + 52, '#b23a5e', '#e88ab0');
  });
  // bread stall, smaller, at the right
  stall(c, 418, 300, '#3d9db5', '#fff6e3', (cc, x, y) => {
    for (let i = 0; i < 4; i++) {
      ellipse(cc, x + 28 + i * 34, y + 46, 17, 11, '#d9a45c');
      line(cc, x + 18 + i * 34, y + 40, x + 38 + i * 34, y + 40, '#b57a44', 3);
    }
  });
  // fountain (difference: jet height)
  ellipse(c, 452, 470, 74, 20, '#8fb6c9');
  ellipse(c, 452, 462, 74, 20, '#bfe0ee');
  rect(c, 444, 420, 16, 44, '#7d9db0');
  circle(c, 452, 414, 13, '#8fb6c9');
  const jet = d('fountain') ? 22 : 52;
  for (const dx of [-26, -12, 0, 12, 26]) {
    c.beginPath(); c.moveTo(452, 404);
    c.quadraticCurveTo(452 + dx * 0.6, 404 - jet, 452 + dx * 1.7, 458);
    c.strokeStyle = 'rgba(90,170,210,.85)'; c.lineWidth = 3.4; c.stroke();
  }
  // crates, sacks, a leaning sign
  rr(c, 196, 470, 46, 42, 4, '#c98d54'); line(c, 196, 470, 242, 512, '#8a5a38', 4); line(c, 242, 470, 196, 512, '#8a5a38', 4);
  ellipse(c, 282, 500, 26, 20, '#c9b088');
  rr(c, 318, 462, 52, 40, 5, '#fff6e3');
  c.fillStyle = '#b23a2e'; c.font = 'bold 24px Trebuchet MS, sans-serif';
  c.textAlign = 'center'; c.fillText('2 for 1', 344, 490);
  // the market dog (difference: its spot)
  const dx = 96, dy = 500;
  ellipse(c, dx, dy, 38, 21, '#e8dcc8');
  circle(c, dx + 40, dy - 16, 17, '#e8dcc8');
  ellipse(c, dx + 30, dy - 26, 8, 14, '#8a5a38');
  circle(c, dx + 46, dy - 18, 3, '#22315e');
  ellipse(c, dx + 55, dy - 10, 7, 5, '#c9b088');
  if (!d('dog')) ellipse(c, dx - 8, dy - 4, 16, 12, '#8a5a38');
  rect(c, dx - 28, dy + 14, 9, 22, '#d9cbb0'); rect(c, dx + 20, dy + 14, 9, 22, '#d9cbb0');
  c.beginPath(); c.moveTo(dx - 36, dy - 8);
  c.quadraticCurveTo(dx - 58, dy - 26, dx - 50, dy - 40);
  c.strokeStyle = '#e8dcc8'; c.lineWidth = 8; c.lineCap = 'round'; c.stroke();
  rect(c, dx + 26, dy - 8, 20, 7, '#e4572e');
}

/* ---------------- Scene 3: Observatory Night ---------------- */

function drawObservatory(c, twin) {
  const d = () => twin;
  rect(c, 0, 0, PANEL_W, PANEL_H, grad(c, 0, 400, [[0, '#141b3d'], [0.6, '#24315e'], [1, '#3a4a7a']]));
  // starfield (shared) and the named constellation (difference)
  const r = rng(99);
  for (let i = 0; i < 150; i++) {
    const x = r() * PANEL_W, y = r() * 330, s = r();
    circle(c, x, y, s < 0.85 ? 1.4 : 2.4, `rgba(255,246,220,${0.35 + r() * 0.6})`);
  }
  const stars = [[268, 66], [300, 92], [322, 104], [352, 84], [378, 118], [348, 140]];
  c.beginPath();
  stars.forEach(([x, y], i) => { if (i === 0) c.moveTo(x, y); else c.lineTo(x, y); });
  c.strokeStyle = 'rgba(190,210,255,.5)'; c.lineWidth = 2; c.stroke();
  stars.forEach(([x, y], i) => {
    if (d('constell') && i === 2) return;
    circle(c, x, y, 5, '#fff3cf');
    line(c, x - 10, y, x + 10, y, 'rgba(255,243,207,.7)', 2);
    line(c, x, y - 10, x, y + 10, 'rgba(255,243,207,.7)', 2);
  });
  // moon (difference: an extra crater)
  const mg = c.createRadialGradient(96, 88, 8, 96, 88, 84);
  mg.addColorStop(0, 'rgba(255,240,200,.5)'); mg.addColorStop(1, 'rgba(255,240,200,0)');
  circle(c, 96, 88, 84, mg);
  circle(c, 96, 88, 40, '#f6ecd2');
  circle(c, 82, 76, 8, '#e2d4b4'); circle(c, 110, 102, 6, '#e2d4b4'); circle(c, 104, 70, 4.5, '#e2d4b4');
  if (d('moon')) circle(c, 84, 104, 9, '#d9c9a4');
  // comet (difference: it vanishes)
  if (!d('comet')) {
    const cg = c.createLinearGradient(520, 56, 440, 104);
    cg.addColorStop(0, 'rgba(190,230,255,.95)'); cg.addColorStop(1, 'rgba(190,230,255,0)');
    c.beginPath(); c.moveTo(524, 50); c.lineTo(438, 108); c.lineTo(452, 116); c.lineTo(528, 64);
    c.closePath(); c.fillStyle = cg; c.fill();
    circle(c, 522, 58, 9, '#eaf6ff');
  }
  // distant ridge and pines
  poly(c, [[0, 356], [110, 292], [230, 344], [360, 286], [480, 340], [596, 300], [596, 400], [0, 400]], '#1f2c4e');
  pine(c, 44, 372, 96, '#16223f', '#1e3054');
  pine(c, 92, 384, 72, '#16223f', '#1e3054');
  pine(c, 556, 380, 104, '#16223f', '#1e3054');
  pine(c, 508, 392, 70, '#16223f', '#1e3054');
  // snowy ground
  rect(c, 0, 392, PANEL_W, 160, grad(c, 392, 552, [[0, '#cdd9ee'], [1, '#eef3fc']]));
  ellipse(c, 140, 430, 190, 26, 'rgba(255,255,255,.5)');
  ellipse(c, 470, 512, 210, 30, 'rgba(255,255,255,.45)');
  // observatory dome and telescope (difference: tilt)
  rect(c, 330, 330, 156, 96, '#8d99b8');
  rect(c, 330, 330, 156, 14, '#6d7a9c');
  for (let i = 0; i < 4; i++) rr(c, 348 + i * 38, 362, 22, 30, 4, i === 1 ? '#ffe9a8' : '#4a5878');
  rr(c, 392, 392, 32, 34, 4, '#4a3a5e');
  c.beginPath(); c.arc(408, 332, 84, Math.PI, 0); c.closePath();
  c.fillStyle = '#b8c4de'; c.fill();
  c.beginPath(); c.arc(408, 332, 84, Math.PI, 0);
  c.strokeStyle = '#8d99b8'; c.lineWidth = 3; c.stroke();
  // dome slit, open toward the sky
  poly(c, [[392, 332], [424, 332], [446, 258], [420, 250]], '#141b3d');
  c.save();
  c.translate(408, 300);
  c.rotate(d('telescope') ? 0.98 : 0.62);
  rr(c, -14, -118, 28, 118, 10, '#e8b84b');
  rr(c, -17, -128, 34, 22, 6, '#33415e');
  rr(c, -10, -44, 20, 16, 4, '#b23a2e');
  c.restore();
  circle(c, 408, 306, 13, '#33415e');
  line(c, 408, 306, 382, 344, '#33415e', 6);
  line(c, 408, 306, 434, 344, '#33415e', 6);
  // cabin (difference: window dark)
  rect(c, 96, 372, 118, 74, '#6b4a34');
  for (let y = 384; y < 446; y += 14) line(c, 96, y, 214, y, 'rgba(40,24,14,.4)', 2.5);
  poly(c, [[84, 374], [226, 374], [155, 322]], '#4a3226');
  poly(c, [[84, 374], [226, 374], [214, 362], [96, 362]], '#eef3fc');
  rect(c, 182, 330, 16, 30, '#7d6a58');
  ellipse(c, 196, 316, 10, 7, 'rgba(230,238,250,.75)');
  ellipse(c, 206, 300, 13, 9, 'rgba(230,238,250,.55)');
  rr(c, 132, 368, 36, 34, 4, d('cabin') ? '#3a4460' : '#ffdf94');
  line(c, 150, 368, 150, 402, 'rgba(60,50,40,.6)', 3);
  line(c, 132, 385, 168, 385, 'rgba(60,50,40,.6)', 3);
  rr(c, 186, 398, 24, 48, 3, '#4a3226');
  circle(c, 204, 424, 2.6, '#ffd98a');
  // path with lanterns (difference: middle one unlit)
  poly(c, [[196, 552], [262, 446], [308, 446], [330, 552]], '#b9c8e2');
  lanternPost(c, 226, 528, true, '#2a3552');
  lanternPost(c, 262, 560, !d('pathlight'), '#2a3552');
  lanternPost(c, 306, 500, true, '#2a3552');
  // owl on its branch (difference: eyes closed)
  line(c, 470, 392, 586, 372, '#4a3226', 9);
  pine(c, 566, 440, 150, '#16223f', '#1e3054');
  const ox = 524, oy = 344;
  ellipse(c, ox, oy + 18, 24, 30, '#8a6a4a');
  ellipse(c, ox, oy + 26, 15, 20, '#e8dcc8');
  circle(c, ox, oy - 12, 21, '#9a7a56');
  poly(c, [[ox - 18, oy - 26], [ox - 12, oy - 40], [ox - 4, oy - 28]], '#9a7a56');
  poly(c, [[ox + 18, oy - 26], [ox + 12, oy - 40], [ox + 4, oy - 28]], '#9a7a56');
  if (d('owl')) {
    line(c, ox - 13, oy - 12, ox - 3, oy - 12, '#2a1e12', 3.4);
    line(c, ox + 3, oy - 12, ox + 13, oy - 12, '#2a1e12', 3.4);
  } else {
    circle(c, ox - 8, oy - 12, 7.5, '#fff6e3'); circle(c, ox + 8, oy - 12, 7.5, '#fff6e3');
    circle(c, ox - 8, oy - 12, 3.6, '#22315e'); circle(c, ox + 8, oy - 12, 3.6, '#22315e');
  }
  poly(c, [[ox - 4, oy - 4], [ox + 4, oy - 4], [ox, oy + 3]], '#e08a2e');
  line(c, ox - 10, oy + 46, ox - 10, oy + 54, '#e08a2e', 3.4);
  line(c, ox + 10, oy + 46, ox + 10, oy + 54, '#e08a2e', 3.4);
  // footprints in the snow
  const fp = [[238, 536], [256, 518], [244, 500], [264, 484], [256, 466]];
  fp.forEach(([x, y]) => ellipse(c, x, y, 6, 9, 'rgba(140,160,200,.55)'));
}

const PAINTERS = { harbor: drawHarbor, market: drawMarket, observatory: drawObservatory };

export function drawScene(ctx, level, twin) {
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, PANEL_W, PANEL_H); ctx.clip();
  PAINTERS[level.id](ctx, twin);
  ctx.restore();
}
