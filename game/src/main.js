// Mothlight boot: canvas setup, the frame loop, and the state machine
// (title -> playing -> paused -> game over -> instant restart). The stage is a
// fixed 1280x800, letterboxed to the window, so the HUD always sits in the
// same place on every screen. ?shot=<name>&seed=<n> renders one fixed frame
// for screenshots instead of starting the loop.
import { STAGE_H, STAGE_W } from './config.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { createWorld, startRun, updateAttract, updatePlaying } from './world.js';
import { drawGameOver, drawPause, drawTitle, drawWorld } from './render.js';
import { setupShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const input = new Input(canvas);
const sfx = new SoundBank();

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || '1') || 1;
const world = createWorld(shotName ? seed : (Date.now() % 2147483647));

let scale = 1;
let offsetX = 0;
let offsetY = 0;
let dpr = 1;

function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  scale = Math.min(w / STAGE_W, h / STAGE_H);
  offsetX = (w - STAGE_W * scale) / 2;
  offsetY = (h - STAGE_H * scale) / 2;
  input.setViewport(scale, offsetX, offsetY);
}

function frame() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#07081a';
  ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
  ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * offsetX, dpr * offsetY);
  if (world.mode === 'title') drawTitle(ctx, world);
  else if (world.mode === 'gameover') drawGameOver(ctx, world);
  else if (world.mode === 'paused') drawPause(ctx, world);
  else drawWorld(ctx, world);
}

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

function beginRun() {
  sfx.ensure();
  sfx.click();
  startRun(world);
  announce(`Wave 1. Score 0. ${world.lives} lives.`);
}

function togglePause() {
  if (world.mode === 'playing') {
    world.mode = 'paused';
    announce('Paused.');
  } else if (world.mode === 'paused') {
    world.mode = 'playing';
    announce('Resumed.');
  }
}

if (shotName) {
  // Screenshot mode: one deterministic frame, then signal readiness.
  const shotWorld = setupShot(shotName, seed);
  Object.assign(world, shotWorld);
  resize();
  frame();
  window.__shotReady = true;
} else {
  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('blur', () => {
    if (world.mode === 'playing') world.mode = 'paused';
  });

  let last = performance.now();
  function loop(now) {
    const dt = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    if (input.wasPressed('KeyM')) {
      const muted = sfx.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
    if (world.mode === 'title') {
      updateAttract(world, dt);
      if (input.wasPressed('Enter') || input.wasPressed('Space') || input.mouse.down) beginRun();
    } else if (world.mode === 'playing') {
      if (input.wasPressed('KeyP') || input.wasPressed('Escape')) togglePause();
      else updatePlaying(world, input, dt, sfx);
    } else if (world.mode === 'paused') {
      if (input.wasPressed('KeyP') || input.wasPressed('Escape') || input.wasPressed('Enter')) togglePause();
    } else if (world.mode === 'gameover') {
      if (input.wasPressed('KeyR') || input.wasPressed('Enter') || input.mouse.down) beginRun();
    }
    frame();
    input.endFrame();
    requestAnimationFrame(loop);
  }
  frame();
  requestAnimationFrame(loop);
}
