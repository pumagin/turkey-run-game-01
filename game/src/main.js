// Gobble's Great Escape — the game loop: states (title, playing, paused,
// caught, escaped), collisions, scoring, stage banners, and the deterministic
// ?shot= screenshot mode that renders one fixed frame for the dossier.
import { GAME, stageFor } from './config.js';
import { makeRng } from './rng.js';
import { SoundBank } from './audio.js';
import { InputQueue } from './input.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { ObstacleField } from './obstacles.js';
import { World } from './world.js';
import { drawHud, drawBanner, drawTitle, drawCaught, drawEscaped, drawPaused } from './hud.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 7);

const rng = makeRng(seed);
const sounds = new SoundBank();
const input = new InputQueue(canvas);
const turkey = new Turkey();
const farmer = new Farmer();
const field = new ObstacleField(rng);
const world = new World(rng);

const state = {
  mode: 'title',
  score: 0,
  distance: 0,
  lives: GAME.startLives,
  corn: 0,
  best: 0,
  timeSinceHit: 99,
  bannerText: '',
  bannerLeft: 0,
  lastStage: null,
  muted: false,
};

function fitCanvas() {
  const scale = Math.min(window.innerWidth / GAME.width, window.innerHeight / GAME.height);
  canvas.width = Math.round(GAME.width * scale * window.devicePixelRatio);
  canvas.height = Math.round(GAME.height * scale * window.devicePixelRatio);
  canvas.style.width = `${Math.round(GAME.width * scale)}px`;
  canvas.style.height = `${Math.round(GAME.height * scale)}px`;
  ctx.setTransform(canvas.width / GAME.width, 0, 0, canvas.height / GAME.height, 0, 0);
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function currentSpeed() {
  return Math.min(GAME.maxSpeed, GAME.baseSpeed + state.distance * GAME.speedGainPerMetre);
}

function resetRun() {
  turkey.reset();
  farmer.reset();
  field.reset();
  state.score = 0;
  state.distance = 0;
  state.lives = GAME.startLives;
  state.corn = 0;
  state.featherBonus = 0;
  state.timeSinceHit = 99;
  state.bannerText = '';
  state.bannerLeft = 0;
  state.lastStage = stageFor(0);
  state.mode = 'playing';
  statusLine.textContent = 'Gobble is running! Jump the hay bales, slide under the knives.';
}

function endRun(escaped) {
  state.mode = escaped ? 'escaped' : 'caught';
  state.best = Math.max(state.best, state.score);
  statusLine.textContent = escaped
    ? `Escaped! Final score ${state.score}.`
    : `Caught after ${Math.floor(state.distance)} metres. Score ${state.score}.`;
  if (escaped) sounds.escaped();
  else sounds.caught();
}

function handleAction(action) {
  sounds.unlock();
  if (action === 'mute') {
    state.muted = sounds.toggleMute();
    return;
  }
  if (state.mode === 'title') {
    if (action === 'jump' || action === 'tap' || action === 'restart') resetRun();
    return;
  }
  if (state.mode === 'paused') {
    if (action === 'pause' || action === 'tap' || action === 'jump') state.mode = 'playing';
    return;
  }
  if (state.mode === 'caught' || state.mode === 'escaped') {
    if (action === 'restart' || action === 'tap' || action === 'jump') resetRun();
    return;
  }
  // playing
  if (action === 'jump') {
    if (turkey.jump()) sounds.jump();
  } else if (action === 'slide') {
    if (turkey.slide()) sounds.slide();
  } else if (action === 'pause') {
    state.mode = 'paused';
  }
}

input.onFirstGesture = () => sounds.unlock();

function step(dt) {
  if (state.mode !== 'playing') return;
  const speed = currentSpeed();
  state.distance += (speed * dt) / 28;
  state.score = Math.floor(state.distance) * GAME.metreScore + state.corn * GAME.cornScore + state.featherBonus;
  state.timeSinceHit += dt;

  const stage = stageFor(state.distance);
  if (stage !== state.lastStage) {
    state.lastStage = stage;
    state.bannerText = stage.banner;
    state.bannerLeft = 2.6;
  }
  if (state.bannerLeft > 0) state.bannerLeft -= dt;

  turkey.update(dt);
  farmer.update(dt, speed, state.timeSinceHit > 2);
  field.update(dt, speed, state.distance);
  world.update(dt, speed);

  for (const item of field.collectTest(turkey.bounds)) {
    if (item.type === 'corn') {
      state.corn += 1;
      sounds.corn();
    } else if (item.type === 'feather') {
      state.featherBonus = (state.featherBonus ?? 0) + GAME.featherScore;
      sounds.feather();
    }
  }

  const hit = field.hitTest(turkey.bounds);
  if (hit && turkey.invulnerableLeft <= 0) {
    state.lives -= 1;
    state.timeSinceHit = 0;
    turkey.stumble();
    farmer.closeIn(70);
    sounds.thud();
    sounds.gobble();
    statusLine.textContent = `Ouch! ${hit.kind === 'knife' ? 'The carving knife' : `The ${hit.kind}`} hit Gobble. ${state.lives} ${state.lives === 1 ? 'life' : 'lives'} left.`;
    if (state.lives <= 0) { endRun(false); return; }
  }
  if (farmer.caught) { endRun(false); return; }
  if (state.distance >= GAME.escapeDistance) { endRun(true); }
}
state.featherBonus = 0;

function render() {
  world.draw(ctx, state.distance);
  field.draw(ctx);
  farmer.draw(ctx, GAME.groundY);
  turkey.draw(ctx);
  if (state.mode === 'playing' || state.mode === 'paused') {
    drawHud(ctx, { ...state, farmerGap: farmer.gap });
    drawBanner(ctx, state.bannerText, Math.min(1, state.bannerLeft));
  }
  if (state.mode === 'title') drawTitle(ctx);
  if (state.mode === 'caught') drawCaught(ctx, state);
  if (state.mode === 'escaped') drawEscaped(ctx, state);
  if (state.mode === 'paused') drawPaused(ctx);
}

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  for (const action of input.drain()) handleAction(action);
  step(dt);
  render();
  requestAnimationFrame(frame);
}

// ---- Deterministic screenshot mode ---------------------------------------
// ?shot=start  — title screen over the farmyard.
// ?shot=play   — mid-run in the farmyard with obstacles, corn and the HUD.
// ?shot=kitchen — mid-run in the kitchen stage, ovens and knives in view.
// ?shot=end    — the caught end screen with a restart prompt.
// A tiny auto-player jumps and slides so the play shots show real gameplay.
function autoPlay(seconds) {
  const stepDt = 1 / 60;
  const steps = Math.round(seconds / stepDt);
  for (let i = 0; i < steps; i += 1) {
    const speed = currentSpeed();
    let nearest = null;
    for (const item of field.items) {
      if (item.type !== 'obstacle') continue;
      const gap = item.x - turkey.x;
      if (gap > 0 && gap < 320 && (!nearest || gap < nearest.x - turkey.x)) nearest = item;
    }
    if (nearest && turkey.onGround) {
      if (nearest.kind === 'knife') turkey.slide();
      else turkey.jump();
    }
    step(stepDt);
    if (state.mode !== 'playing') break;
  }
}

function renderShot() {
  if (shot === 'start') {
    state.mode = 'title';
  } else if (shot === 'play') {
    resetRun();
    autoPlay(4.2);
    state.mode = 'playing';
  } else if (shot === 'kitchen') {
    resetRun();
    state.distance = 1540;
    state.score = 1540;
    state.lastStage = stageFor(state.distance);
    autoPlay(2.6);
    state.mode = 'playing';
  } else if (shot === 'end') {
    resetRun();
    state.distance = 812;
    state.score = 1240;
    state.corn = 9;
    state.lives = 0;
    endRun(false);
  }
  render();
  window.__shotReady = true;
}

if (shot) {
  renderShot();
} else {
  requestAnimationFrame(frame);
}
