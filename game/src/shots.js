// Deterministic screenshot scenes: ?shot=start|play|wave|end&seed=N renders one
// fixed frame of the game's own code, so every screenshot is a real render and
// re-running it produces the identical image. No wall-clock time is read here:
// the world is advanced in fixed 1/60 s steps from a seeded rng.
import { GAME, HUD_H, STAGE_H, STAGE_W } from './config.js';
import { createWorld, spawnPollen, startRun, updateAttract, updatePlaying, waveQuota } from './world.js';

const STEP = 1 / 60;

function placeBat(world, x, y, speed) {
  world.bats.push({ x, y, vx: 0, vy: 0, speed, phase: world.rng.range(0, Math.PI * 2), flap: world.rng.range(0, Math.PI * 2) });
}

function placePollen(world, x, y, moon) {
  world.pollen.push({ x, y, phase: world.rng.range(0, Math.PI * 2), age: world.rng.range(0, 3), moon });
}

const idleInput = {
  axis() { return { x: 0, y: 0 }; },
  mouse: { active: false, x: 0, y: 0, movedAt: -1e9, down: false },
};

function step(world, seconds, sfx) {
  const n = Math.round(seconds / STEP);
  for (let i = 0; i < n; i++) updatePlaying(world, idleInput, STEP, sfx);
}

export function setupShot(name, seed) {
  const world = createWorld(seed);
  if (name === 'start') {
    world.mode = 'title';
    for (let i = 0; i < 360; i++) updateAttract(world, STEP);
    world.best = 2870;
    return world;
  }
  if (name === 'play') {
    startRun(world);
    world.wave = 3;
    world.quota = waveQuota(3);
    world.eaten = 5;
    world.score = 1240;
    world.combo = 3;
    world.comboTimer = 2.5;
    world.moth.x = 620;
    world.moth.y = 430;
    world.moth.angle = -0.4;
    placeBat(world, 300, 300, 166);
    placeBat(world, 940, 260, 166);
    placeBat(world, 1020, 560, 166);
    placeBat(world, 420, 620, 166);
    placePollen(world, 760, 380, false);
    placePollen(world, 520, 300, false);
    placePollen(world, 860, 520, false);
    placePollen(world, 380, 470, false);
    placePollen(world, 1010, 330, true);
    placePollen(world, 240, 220, false);
    step(world, 0.5, null);
    return world;
  }
  if (name === 'wave') {
    startRun(world);
    world.wave = 3;
    world.quota = waveQuota(3);
    world.eaten = 0;
    world.score = 2310;
    world.lives = 2;
    world.combo = 0;
    world.banner = { title: 'WAVE 2 CLEAR!', sub: 'BONUS +200', t: 0.5, dur: 1.8 };
    world.moth.x = 640;
    world.moth.y = 460;
    world.moth.angle = 0.3;
    placeBat(world, 250, 260, 150);
    placeBat(world, 1050, 600, 150);
    placePollen(world, 500, 330, false);
    placePollen(world, 820, 420, false);
    placePollen(world, 700, 620, true);
    step(world, 0.25, null);
    return world;
  }
  // 'end'
  startRun(world);
  world.mode = 'gameover';
  world.score = 2870;
  world.wave = 5;
  world.lives = 0;
  world.cause = 'A bat caught you';
  world.eaten = 4;
  world.totalEaten = 41;
  world.moth.x = 640;
  world.moth.y = 480;
  placeBat(world, 700, 420, 200);
  placeBat(world, 560, 560, 200);
  placePollen(world, 420, 300, false);
  placePollen(world, 900, 330, false);
  world.time = 1.2;
  return world;
}

export function shotNames() {
  return ['start', 'play', 'wave', 'end'];
}

export { GAME, HUD_H, STAGE_H, STAGE_W, spawnPollen };
