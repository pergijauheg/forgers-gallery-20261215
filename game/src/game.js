// The Forger's Gallery — game state, input, HUD and the gallery wall.
// Six paintings, six forgeries hidden in each: 36 fakes to expose before
// the night watch ends. Click either panel where the copy betrays itself.

import { PAINTINGS, PANEL_W, PANEL_H } from './paintings.js';
import { soundFound, soundWrong, soundHint, soundCleared, soundGallery, toggleMute, isMuted } from './audio.js';

const DIFFS_PER_PAINTING = 6;
const HINTS_PER_PAINTING = 3;
const TIME_PER_PAINTING = 180;          // seconds on the night watch
const WRONG_TIME_PENALTY = 5;           // seconds lost per false accusation
const HINT_COOLDOWN_MS = 4000;

const $ = (id) => document.getElementById(id);
const els = {
  title: $('painting-title'), artist: $('painting-artist'),
  counter: $('counter'), remain: $('remain'),
  timer: $('timer'), score: $('score'), streak: $('streak'),
  hintBtn: $('hint-btn'), nextBtn: $('next-btn'), restartBtn: $('restart-btn'),
  muteBtn: $('mute-btn'), message: $('message'), strip: $('strip'),
  stage: $('stage'), gallery: $('gallery'), galleryGrid: $('gallery-grid'),
  galleryScore: $('gallery-score'), againBtn: $('again-btn'),
  left: $('panel-left'), right: $('panel-right'),
};

const state = {
  painting: 0,
  unlocked: 1,                          // paintings the curator may open
  found: PAINTINGS.map(() => new Set()),
  cleared: PAINTINGS.map(() => false),
  hintsLeft: HINTS_PER_PAINTING,
  hintUntil: 0,                         // timestamp the hint glow fades
  hintDiff: -1,
  hintReadyAt: 0,
  timeLeft: TIME_PER_PAINTING,
  score: 0,
  streak: 0,
  bestStreak: 0,
  mistakes: 0,
  playing: true,
  finished: false,
  shotMode: false,
  cursor: { x: PANEL_W / 2, y: PANEL_H / 2, panel: 1, visible: false },
  ripples: [],                          // {x, y, panel, born, ok}
};

// ---- rendering -------------------------------------------------------------

function drawPanel(canvas, painting, forgedSet, panelIndex, now) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, PANEL_W, PANEL_H);
  painting.paint(ctx, forgedSet);
  // gold rings on the forgeries already exposed (both panels, so the eye
  // can compare the spot directly)
  for (const i of state.found[state.painting]) {
    const [x, y, r] = painting.diffs[i];
    ctx.strokeStyle = 'rgba(30,20,8,0.55)';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x, y, r * 0.72 + 3, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#f2c14e';
    ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(x, y, r * 0.72 + 3, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath(); ctx.arc(x, y - r * 0.72 - 3, 4.5, 0, Math.PI * 2); ctx.fill();
  }
  // hint lantern glow
  if (state.hintDiff >= 0 && now < state.hintUntil) {
    const [x, y] = painting.diffs[state.hintDiff];
    const pulse = 0.55 + 0.45 * Math.sin(now / 160);
    const g = ctx.createRadialGradient(x, y, 4, x, y, 64);
    g.addColorStop(0, `rgba(255,230,150,${0.5 * pulse})`);
    g.addColorStop(1, 'rgba(255,230,150,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, 64, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = `rgba(255,214,110,${0.85 * pulse})`;
    ctx.lineWidth = 2.6;
    ctx.setLineDash([7, 6]);
    ctx.beginPath(); ctx.arc(x, y, 46, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }
  // click ripples
  for (const rip of state.ripples) {
    if (rip.panel !== panelIndex) continue;
    const age = (now - rip.born) / 550;
    if (age > 1) continue;
    ctx.strokeStyle = rip.ok ? `rgba(242,193,78,${1 - age})` : `rgba(224,74,58,${1 - age})`;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(rip.x, rip.y, 8 + age * 30, 0, Math.PI * 2); ctx.stroke();
    if (!rip.ok) {
      const s = 9;
      ctx.beginPath();
      ctx.moveTo(rip.x - s, rip.y - s); ctx.lineTo(rip.x + s, rip.y + s);
      ctx.moveTo(rip.x + s, rip.y - s); ctx.lineTo(rip.x - s, rip.y + s);
      ctx.stroke();
    }
  }
  // keyboard loupe
  if (state.cursor.visible && state.cursor.panel === panelIndex) {
    const { x, y } = state.cursor;
    ctx.strokeStyle = '#fff3d6';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 28, y); ctx.lineTo(x - 12, y);
    ctx.moveTo(x + 12, y); ctx.lineTo(x + 28, y);
    ctx.moveTo(x, y - 28); ctx.lineTo(x, y - 12);
    ctx.moveTo(x, y + 12); ctx.lineTo(x, y + 28);
    ctx.stroke();
  }
}

function render(now = performance.now()) {
  const painting = PAINTINGS[state.painting];
  drawPanel(els.left, painting, new Set(), 0, now);
  drawPanel(els.right, painting, new Set(painting.diffs.keys()), 1, now);
}

function fmtTime(s) {
  s = Math.max(0, Math.ceil(s));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function refreshHud() {
  const painting = PAINTINGS[state.painting];
  const found = state.found[state.painting].size;
  const remain = DIFFS_PER_PAINTING - found;
  els.title.textContent = painting.title;
  els.artist.textContent = painting.artist;
  els.counter.textContent = `${found} / ${DIFFS_PER_PAINTING} FOUND`;
  els.remain.textContent = remain === 0 ? 'FORGERY EXPOSED' : `${remain} REMAIN`;
  els.remain.classList.toggle('done', remain === 0);
  els.timer.textContent = fmtTime(state.timeLeft);
  els.timer.classList.toggle('low', state.timeLeft <= 30 && state.playing);
  els.score.textContent = String(state.score);
  els.streak.textContent = state.streak > 1 ? `STREAK x${state.streak}` : 'STREAK —';
  els.hintBtn.textContent = `HINT LANTERN (${state.hintsLeft})`;
  els.hintBtn.disabled = state.hintsLeft <= 0 || !state.playing || remain === 0;
  els.nextBtn.hidden = !(state.cleared[state.painting] && state.painting < PAINTINGS.length - 1);
  els.nextBtn.textContent = state.painting === PAINTINGS.length - 2 ? 'FINAL PAINTING →' : 'NEXT PAINTING →';
  document.querySelectorAll('.chip').forEach((chip, i) => {
    chip.classList.toggle('active', i === state.painting);
    chip.classList.toggle('cleared', state.cleared[i]);
    chip.classList.toggle('locked', i >= state.unlocked);
    chip.querySelector('.chip-state').textContent =
      state.cleared[i] ? '✓ EXPOSED' : i >= state.unlocked ? '🔒 LOCKED' : `${state.found[i].size}/6`;
  });
}

function say(text) { els.message.textContent = text; }

// ---- the gallery strip (miniature paintings along the wall) ----------------

function buildStrip() {
  els.strip.innerHTML = '';
  PAINTINGS.forEach((painting, i) => {
    const chip = document.createElement('button');
    chip.className = 'chip';
    chip.type = 'button';
    const mini = document.createElement('canvas');
    mini.width = 150; mini.height = 90;
    const mctx = mini.getContext('2d');
    mctx.save();
    mctx.scale(150 / PANEL_W, 90 / PANEL_H);
    painting.paint(mctx, new Set());
    mctx.restore();
    const label = document.createElement('span');
    label.className = 'chip-label';
    label.textContent = painting.title.replace(/^[IVX]+\.\s*/, '');
    const st = document.createElement('span');
    st.className = 'chip-state';
    chip.append(mini, label, st);
    chip.addEventListener('click', () => openPainting(i));
    els.strip.appendChild(chip);
  });
}

// ---- play ------------------------------------------------------------------

function openPainting(i) {
  if (i >= state.unlocked || state.finished) {
    if (i >= state.unlocked) say('That painting is still under lock and key. Expose the current forgery first.');
    return;
  }
  state.painting = i;
  state.hintsLeft = HINTS_PER_PAINTING;
  state.hintDiff = -1;
  state.timeLeft = TIME_PER_PAINTING;
  state.playing = !state.cleared[i];
  say(state.cleared[i]
    ? 'Already exposed. Admire your work, curator.'
    : 'Two canvases, one is lying. Click every spot where the copy betrays itself.');
  refreshHud();
  render();
}

function accuse(x, y, panel) {
  if (!state.playing || state.finished) return;
  const painting = PAINTINGS[state.painting];
  let hit = -1, best = Infinity;
  painting.diffs.forEach(([dx, dy, r], i) => {
    if (state.found[state.painting].has(i)) return;
    const d = Math.hypot(x - dx, y - dy);
    if (d <= r && d < best) { best = d; hit = i; }
  });
  state.ripples.push({ x, y, panel, born: performance.now(), ok: hit >= 0 });
  if (hit >= 0) {
    state.found[state.painting].add(hit);
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const gained = 100 + (state.streak - 1) * 25;
    state.score += gained;
    if (state.hintDiff === hit) state.hintDiff = -1;
    soundFound(state.streak);
    say(`Exposed: ${painting.diffs[hit][3]}. +${gained} points.`);
    if (state.found[state.painting].size === DIFFS_PER_PAINTING) clearPainting();
  } else {
    state.streak = 0;
    state.mistakes += 1;
    state.timeLeft = Math.max(0, state.timeLeft - WRONG_TIME_PENALTY);
    state.score = Math.max(0, state.score - 25);
    soundWrong();
    say(`That spot is honest paint. The watch loses ${WRONG_TIME_PENALTY} seconds.`);
  }
  refreshHud();
  render();
}

function clearPainting() {
  state.cleared[state.painting] = true;
  state.playing = false;
  const bonus = Math.ceil(state.timeLeft) * 2;
  state.score += bonus;
  state.unlocked = Math.min(PAINTINGS.length, Math.max(state.unlocked, state.painting + 2));
  say(`Forgery exposed! Time bonus +${bonus}. ${state.painting < PAINTINGS.length - 1 ? 'The next painting is unlocked.' : ''}`);
  if (state.cleared.every(Boolean)) {
    soundGallery();
    setTimeout(showGallery, state.shotMode ? 0 : 900);
  } else {
    soundCleared();
  }
  refreshHud();
}

function useHint() {
  const now = performance.now();
  if (!state.playing || state.hintsLeft <= 0 || now < state.hintReadyAt) return;
  const painting = PAINTINGS[state.painting];
  const hidden = painting.diffs.map((_, i) => i).filter((i) => !state.found[state.painting].has(i));
  if (!hidden.length) return;
  state.hintDiff = hidden[Math.floor(Math.random() * hidden.length)];
  state.hintUntil = now + 2600;
  state.hintReadyAt = now + HINT_COOLDOWN_MS;
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 50);
  soundHint();
  say('The lantern glows where the paint lies. -50 points.');
  refreshHud();
  render(now);
}

function restartPainting() {
  if (state.finished) return;
  state.found[state.painting] = new Set();
  state.cleared[state.painting] = false;
  state.hintsLeft = HINTS_PER_PAINTING;
  state.hintDiff = -1;
  state.timeLeft = TIME_PER_PAINTING;
  state.streak = 0;
  state.playing = true;
  say('A fresh canvas pair is hung. Six lies hide in it again.');
  refreshHud();
  render();
}

function showGallery() {
  state.finished = true;
  els.stage.hidden = true;
  els.gallery.hidden = false;
  els.galleryGrid.innerHTML = '';
  PAINTINGS.forEach((painting, i) => {
    const card = document.createElement('figure');
    card.className = 'gallery-card';
    const mini = document.createElement('canvas');
    mini.width = 300; mini.height = 180;
    const mctx = mini.getContext('2d');
    mctx.save();
    mctx.scale(300 / PANEL_W, 180 / PANEL_H);
    painting.paint(mctx, new Set());
    mctx.restore();
    const cap = document.createElement('figcaption');
    cap.innerHTML = `<strong>${painting.title}</strong><span class="stamp ${state.cleared[i] ? 'exposed' : 'authentic'}">${state.cleared[i] ? 'FORGERY EXPOSED' : 'AUTHENTIC?'}</span>`;
    card.append(mini, cap);
    els.galleryGrid.appendChild(card);
  });
  const total = state.found.reduce((n, s) => n + s.size, 0);
  els.galleryScore.textContent =
    `${total} / 36 forgeries exposed · score ${state.score} · best streak x${Math.max(state.bestStreak, 1)} · ${state.mistakes} false accusations`;
  refreshHud();
}

function resetAll() {
  state.painting = 0;
  state.unlocked = 1;
  state.found = PAINTINGS.map(() => new Set());
  state.cleared = PAINTINGS.map(() => false);
  state.score = 0; state.streak = 0; state.bestStreak = 0; state.mistakes = 0;
  state.finished = false;
  els.gallery.hidden = true;
  els.stage.hidden = false;
  buildStrip();
  openPainting(0);
}

// ---- input -----------------------------------------------------------------

function panelPoint(canvas, event) {
  const box = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - box.left) * (PANEL_W / box.width),
    y: (event.clientY - box.top) * (PANEL_H / box.height),
  };
}
[[els.left, 0], [els.right, 1]].forEach(([canvas, panel]) => {
  canvas.addEventListener('pointerdown', (event) => {
    state.cursor.visible = false;
    const { x, y } = panelPoint(canvas, event);
    accuse(x, y, panel);
  });
});

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  const step = event.shiftKey ? 26 : 12;
  if (key === 'h') useHint();
  else if (key === 'r') restartPainting();
  else if (key === 'm') els.muteBtn.textContent = toggleMute() ? 'SOUND OFF' : 'SOUND ON';
  else if (key === 'n' && !els.nextBtn.hidden) openPainting(state.painting + 1);
  else if (/^[1-6]$/.test(key)) openPainting(Number(key) - 1);
  else if (key.startsWith('arrow')) {
    event.preventDefault();
    state.cursor.visible = true;
    if (key === 'arrowleft') state.cursor.x = Math.max(0, state.cursor.x - step);
    if (key === 'arrowright') state.cursor.x = Math.min(PANEL_W, state.cursor.x + step);
    if (key === 'arrowup') state.cursor.y = Math.max(0, state.cursor.y - step);
    if (key === 'arrowdown') state.cursor.y = Math.min(PANEL_H, state.cursor.y + step);
    render();
  } else if (key === 'tab') {
    event.preventDefault();
    state.cursor.visible = true;
    state.cursor.panel = state.cursor.panel === 0 ? 1 : 0;
    render();
  } else if ((key === 'enter' || key === ' ') && state.cursor.visible) {
    event.preventDefault();
    accuse(state.cursor.x, state.cursor.y, state.cursor.panel);
  }
});

els.hintBtn.addEventListener('click', useHint);
els.restartBtn.addEventListener('click', restartPainting);
els.nextBtn.addEventListener('click', () => openPainting(state.painting + 1));
els.muteBtn.addEventListener('click', () => {
  els.muteBtn.textContent = toggleMute() ? 'SOUND OFF' : 'SOUND ON';
});
els.againBtn.addEventListener('click', resetAll);

// ---- clock + animation -----------------------------------------------------

let lastTick = performance.now();
function loop(now) {
  const dt = (now - lastTick) / 1000;
  lastTick = now;
  if (state.playing && !state.shotMode) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.playing = false;
      state.streak = 0;
      say('The night watch ends. Press REHANG (R) and accuse more carefully.');
    }
    els.timer.textContent = fmtTime(state.timeLeft);
    els.timer.classList.toggle('low', state.timeLeft <= 30 && state.playing);
  }
  state.ripples = state.ripples.filter((r) => now - r.born < 600);
  if (state.ripples.length || (state.hintDiff >= 0 && now < state.hintUntil + 100)) render(now);
  requestAnimationFrame(loop);
}

// ---- screenshot staging (?shot=harbor|train|storm|gallery) -----------------
// Deterministic mid-game states for the entry screenshots: real gameplay
// positions with markers placed, several forgeries still hidden, and the
// counter showing what remains, exactly as a player would see them.

function stageShot(name) {
  state.shotMode = true;
  const stage = (painting, foundIdx, score, streak, time, hints) => {
    state.unlocked = painting + 1;
    state.painting = painting;
    for (let i = 0; i < painting; i++) {
      state.cleared[i] = true;
      state.found[i] = new Set(PAINTINGS[i].diffs.keys());
    }
    state.found[painting] = new Set(foundIdx);
    state.score = score; state.streak = streak; state.bestStreak = streak;
    state.timeLeft = time; state.hintsLeft = hints; state.playing = true;
  };
  if (name === 'harbor') {
    stage(0, [0, 1, 3], 375, 3, 142, 3);
    say('Exposed: the harbour flag changed colour. +150 points.');
  } else if (name === 'train') {
    stage(3, [0, 1, 2, 4, 5], 2480, 5, 96, 2);
    state.hintDiff = 3;
    state.hintUntil = performance.now() + 60_000;
    say('The lantern glows where the paint lies. One forgery remains.');
  } else if (name === 'storm') {
    stage(4, [3], 2950, 1, 168, 3);
    say('Exposed: the cottage window is dark. Five lies still hide in the storm.');
  } else if (name === 'gallery') {
    state.unlocked = PAINTINGS.length;
    PAINTINGS.forEach((p, i) => {
      state.cleared[i] = true;
      state.found[i] = new Set(p.diffs.keys());
    });
    state.score = 4215; state.bestStreak = 9; state.mistakes = 4;
    buildStrip();
    showGallery();
    return;
  } else {
    return;
  }
  buildStrip();
  refreshHud();
  render();
  // keep the hint glow painted for the capture
  if (state.hintDiff >= 0) setInterval(() => render(), 120);
}

// ---- boot ------------------------------------------------------------------

buildStrip();
const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);
else openPainting(0);
requestAnimationFrame(loop);
