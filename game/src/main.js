// Twin Lanterns — game logic. Two pictures side by side; click either
// one where they disagree. Found differences get a gold ring on both
// pictures, the counter says how many remain, and each scene hides
// seven. Keyboard players move the same ring with the arrow keys.

import { LEVELS, PANEL_W, PANEL_H } from './levels.js';
import { drawScene } from './scene.js';
import { chimeFound, buzzWrong, fanfare, setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const $ = (id) => document.getElementById(id);

// Picture placement on the 1224 x 600 board.
const LEFT = { x: 8, y: 40 };
const RIGHT = { x: 620, y: 40 };
const PANELS = [LEFT, RIGHT];

const state = {
  levelIndex: 0,
  found: new Set(),
  mistakes: 0,
  hintsLeft: 3,
  hintUntil: 0,
  hintId: null,
  score: 0,
  startedAt: Date.now(),
  finished: false,
  reticle: { panel: 0, x: PANEL_W / 2, y: PANEL_H / 2, visible: false },
  ripple: null, // {panel, x, y, at, good}
  shakeUntil: 0,
};

const level = () => LEVELS[state.levelIndex];
const remaining = () => level().differences.length - state.found.size;

function fmtTime(ms) {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function say(text, kind = '') {
  const el = $('msg');
  el.textContent = text;
  el.className = `msg ${kind}`;
}

function syncHud() {
  $('remain').textContent = remaining();
  $('score').textContent = `Score ${state.score}`;
  $('hints').textContent = state.hintsLeft;
  $('hintBtn').disabled = state.hintsLeft <= 0 || state.finished;
  const dots = $('dots');
  dots.innerHTML = '';
  level().differences.forEach((d) => {
    const dot = document.createElement('span');
    dot.className = `dot${state.found.has(d.id) ? ' on' : ''}`;
    dots.appendChild(dot);
  });
  document.querySelectorAll('#levels button').forEach((b, i) => {
    b.classList.toggle('active', i === state.levelIndex);
  });
}

function startLevel(index, keepScore = true) {
  state.levelIndex = index;
  state.found = new Set();
  state.mistakes = 0;
  state.hintsLeft = 3;
  state.hintId = null;
  state.finished = false;
  state.startedAt = Date.now();
  if (!keepScore) state.score = 0;
  $('banner').classList.remove('show');
  say(`${level().title} — ${level().blurb}`);
  syncHud();
}

function guess(panel, x, y) {
  if (state.finished) return;
  const hit = level().differences.find((d) =>
    !state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r);
  state.ripple = { panel, x, y, at: performance.now(), good: Boolean(hit) };
  if (hit) {
    state.found.add(hit.id);
    state.score += 100;
    if (state.hintId === hit.id) state.hintId = null;
    chimeFound();
    if (remaining() === 0) {
      state.finished = true;
      const secs = Math.round((Date.now() - state.startedAt) / 1000);
      const bonus = Math.max(0, 300 - secs * 2 - state.mistakes * 25);
      state.score += bonus;
      fanfare();
      const last = state.levelIndex === LEVELS.length - 1;
      $('bannerTitle').textContent = last ? 'Every lantern lit!' : `${level().title} complete!`;
      $('bannerText').textContent =
        `All 7 differences found in ${fmtTime(Date.now() - state.startedAt)} ` +
        `with ${state.mistakes} mistake${state.mistakes === 1 ? '' : 's'}. ` +
        `Time bonus +${bonus}. Score ${state.score}.`;
      $('bannerBtn').textContent = last ? 'Play again from the harbor' : 'Next scene';
      $('banner').classList.add('show');
      say('Scene complete — every difference found.', 'good');
    } else {
      say(`Found it: ${hit.label}. ${remaining()} to go.`, 'good');
    }
  } else {
    state.mistakes += 1;
    state.score = Math.max(0, state.score - 15);
    state.shakeUntil = performance.now() + 260;
    buzzWrong();
    say('Those two spots agree — keep looking.', 'bad');
  }
  syncHud();
}

function useHint() {
  if (state.finished || state.hintsLeft <= 0) return;
  const open = level().differences.filter((d) => !state.found.has(d.id));
  if (!open.length) return;
  const pick = open[Math.floor(Math.random() * open.length)];
  state.hintsLeft -= 1;
  state.hintId = pick.id;
  state.hintUntil = performance.now() + 2400;
  state.score = Math.max(0, state.score - 30);
  say('A lantern glows near one difference…');
  syncHud();
}

/* ---------------- drawing the board ---------------- */

function drawPanelLabel(x, text) {
  ctx.save();
  ctx.font = 'bold 17px Trebuchet MS, sans-serif';
  const w = ctx.measureText(text).width + 34;
  ctx.beginPath();
  ctx.roundRect(x + PANEL_W / 2 - w / 2, 4, w, 30, 15);
  ctx.fillStyle = '#1d2440';
  ctx.fill();
  ctx.fillStyle = '#ffe9b8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + PANEL_W / 2, 20);
  ctx.restore();
}

function ring(x, y, r, stroke, width, dash = []) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.stroke();
  ctx.setLineDash([]);
}

function draw(now) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const shake = now < state.shakeUntil
    ? Math.sin(now / 18) * 4 * (state.shakeUntil - now) / 260 : 0;

  PANELS.forEach((panel, i) => {
    ctx.save();
    ctx.translate(panel.x + shake, panel.y);
    ctx.beginPath();
    ctx.roundRect(0, 0, PANEL_W, PANEL_H, 14);
    ctx.clip();
    drawScene(ctx, level(), i === 1);
    ctx.restore();
    ctx.beginPath();
    ctx.roundRect(panel.x + shake, panel.y, PANEL_W, PANEL_H, 14);
    ctx.strokeStyle = '#33415e';
    ctx.lineWidth = 3;
    ctx.stroke();
  });
  drawPanelLabel(LEFT.x, 'ORIGINAL');
  drawPanelLabel(RIGHT.x, 'THE TWIN');

  // Gold rings on every difference found so far, on both pictures.
  for (const d of level().differences) {
    if (!state.found.has(d.id)) continue;
    for (const panel of PANELS) {
      ring(panel.x + shake + d.x, panel.y + d.y, d.r * 0.82, 'rgba(255,176,58,.35)', 9);
      ring(panel.x + shake + d.x, panel.y + d.y, d.r * 0.82, '#e4572e', 3.5);
      ctx.beginPath();
      ctx.arc(panel.x + shake + d.x, panel.y + d.y - d.r * 0.82, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffb03a';
      ctx.fill();
    }
  }

  // Hint glow: a breathing dashed ring, on the twin only.
  if (state.hintId && now < state.hintUntil) {
    const d = level().differences.find((x) => x.id === state.hintId);
    if (d) {
      const pulse = 1 + Math.sin(now / 160) * 0.12;
      ring(RIGHT.x + d.x, RIGHT.y + d.y, d.r * 1.15 * pulse, '#14707e', 4, [10, 8]);
    }
  }

  // Click ripple.
  if (state.ripple) {
    const age = now - state.ripple.at;
    if (age < 450) {
      const panel = PANELS[state.ripple.panel];
      ring(panel.x + state.ripple.x, panel.y + state.ripple.y,
        8 + age / 9, state.ripple.good ? '#1c7a3d' : '#c23b22', 3.5);
    } else state.ripple = null;
  }

  // Keyboard reticle.
  if (state.reticle.visible && !state.finished) {
    const panel = PANELS[state.reticle.panel];
    const x = panel.x + state.reticle.x, y = panel.y + state.reticle.y;
    ring(x, y, 22, '#1d2440', 3);
    ring(x, y, 22, 'rgba(255,255,255,.65)', 1.4, [5, 6]);
    ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#e4572e'; ctx.fill();
  }
}

function frame(now) {
  draw(now);
  if (!state.finished) $('timer').textContent = fmtTime(Date.now() - state.startedAt);
  requestAnimationFrame(frame);
}

/* ---------------- input ---------------- */

function toScene(evt) {
  const box = canvas.getBoundingClientRect();
  const x = (evt.clientX - box.left) * canvas.width / box.width;
  const y = (evt.clientY - box.top) * canvas.height / box.height;
  for (let i = 0; i < PANELS.length; i++) {
    const p = PANELS[i];
    if (x >= p.x && x <= p.x + PANEL_W && y >= p.y && y <= p.y + PANEL_H) {
      return { panel: i, x: x - p.x, y: y - p.y };
    }
  }
  return null;
}

canvas.addEventListener('pointerdown', (evt) => {
  const hit = toScene(evt);
  if (hit) {
    state.reticle = { ...hit, visible: false };
    guess(hit.panel, hit.x, hit.y);
  }
});

window.addEventListener('keydown', (evt) => {
  const step = evt.shiftKey ? 34 : 14;
  const r = state.reticle;
  const move = (dx, dy) => {
    r.visible = true;
    r.x = Math.min(PANEL_W - 6, Math.max(6, r.x + dx));
    r.y = Math.min(PANEL_H - 6, Math.max(6, r.y + dy));
    evt.preventDefault();
  };
  if (evt.key === 'ArrowLeft') move(-step, 0);
  else if (evt.key === 'ArrowRight') move(step, 0);
  else if (evt.key === 'ArrowUp') move(0, -step);
  else if (evt.key === 'ArrowDown') move(0, step);
  else if (evt.key === 'Tab') { r.panel = 1 - r.panel; r.visible = true; evt.preventDefault(); }
  else if (evt.key === 'Enter' || evt.key === ' ') { r.visible = true; guess(r.panel, r.x, r.y); evt.preventDefault(); }
  else if (evt.key === 'h' || evt.key === 'H') useHint();
  else if (evt.key === 'r' || evt.key === 'R') startLevel(state.levelIndex);
  else if (['1', '2', '3'].includes(evt.key)) startLevel(Number(evt.key) - 1);
});

/* ---------------- page wiring ---------------- */

const levelsNav = $('levels');
LEVELS.forEach((l, i) => {
  const b = document.createElement('button');
  b.textContent = l.name;
  b.addEventListener('click', () => startLevel(i));
  levelsNav.appendChild(b);
});
$('hintBtn').addEventListener('click', useHint);
$('restartBtn').addEventListener('click', () => startLevel(state.levelIndex));
$('soundBtn').addEventListener('click', (evt) => {
  setMuted(!isMuted());
  evt.target.textContent = `Sound: ${isMuted() ? 'off' : 'on'}`;
});
$('bannerBtn').addEventListener('click', () => {
  const next = (state.levelIndex + 1) % LEVELS.length;
  startLevel(next, next !== 0);
});

/* Screenshot staging: ?shot=cover|market|night|win poses the game
   mid-play so the entry screenshots show real gameplay, markers and
   the remaining counter included. Normal play ignores the parameter. */
function stageShot(name) {
  const poses = {
    cover:  { level: 0, found: ['flag', 'sail', 'window'], score: 300, msg: 'Found it: the big sail lost its stripe. 4 to go.' },
    market: { level: 1, found: ['awning', 'clock'], score: 850, msg: 'Found it: the tower clock tells another time. 5 to go.' },
    night:  { level: 2, found: ['moon', 'owl', 'cabin', 'comet'], score: 1400, msg: 'Found it: the owl closed its eyes. 3 to go.' },
    win:    { level: 0, found: 'all', score: 980, msg: 'Scene complete — every difference found.' },
  };
  const pose = poses[name];
  if (!pose) return;
  startLevel(pose.level, false);
  state.score = pose.score;
  state.found = new Set(pose.found === 'all'
    ? level().differences.map((d) => d.id) : pose.found);
  state.startedAt = Date.now() - 75400;
  if (pose.found === 'all') {
    state.finished = true;
    $('timer').textContent = '1:15';
    $('bannerTitle').textContent = 'Harbor Dawn complete!';
    $('bannerText').textContent = 'All 7 differences found in 1:15 with 1 mistake. Time bonus +125. Score 980.';
    $('bannerBtn').textContent = 'Next scene';
    $('banner').classList.add('show');
  }
  say(pose.msg, 'good');
  syncHud();
}

startLevel(0, false);
stageShot(new URLSearchParams(location.search).get('shot'));
requestAnimationFrame(frame);
