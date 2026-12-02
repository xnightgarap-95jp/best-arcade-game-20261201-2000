// Mothlight world: all game state and rules, no drawing and no DOM.
// One rule: eat the drifting pollen, dodge the bats. Each wave asks for more
// pollen and sends faster bats; moon pollen (cyan, worth 50) spawns beside a
// bat, so the big points always cost nerve. A combo multiplier grows while
// pollen keeps coming and resets the moment a bat touches the moth.
import { BAT, COLORS, GAME, HUD_H, MOTH, MOON_POLLEN, POLLEN, STAGE_H, STAGE_W } from './config.js';
import { makeRng } from './random.js';

export function createWorld(seed) {
  const rng = makeRng(seed);
  const stars = [];
  for (let i = 0; i < 90; i++) {
    stars.push({ x: rng.range(0, STAGE_W), y: rng.range(HUD_H + 8, STAGE_H - 8), r: rng.range(0.6, 2.1), tw: rng.range(0, Math.PI * 2) });
  }
  const world = {
    rng,
    stars,
    time: 0,
    mode: 'title',
    moth: { x: STAGE_W / 2, y: STAGE_H / 2 + 60, vx: 0, vy: 0, angle: -Math.PI / 2, invuln: 0 },
    pollen: [],
    bats: [],
    popups: [],
    score: 0,
    combo: 0,
    comboTimer: 0,
    lives: GAME.startLives,
    wave: 1,
    eaten: 0,
    totalEaten: 0,
    quota: waveQuota(1),
    best: 0,
    deaths: 0,
    cause: '',
    banner: null,
    shake: 0,
    pollenTimer: 0,
    batTimer: 0,
    attractTarget: { x: STAGE_W / 2, y: STAGE_H / 2 },
    attractTimer: 0,
  };
  seedPollen(world, 6);
  return world;
}

export function waveQuota(wave) {
  return GAME.quotaBase + GAME.quotaPerWave * wave;
}

function seedPollen(world, n) {
  for (let i = 0; i < n; i++) spawnPollen(world, false);
}

export function spawnPollen(world, moon) {
  const { rng } = world;
  let x;
  let y;
  if (moon && world.bats.length > 0) {
    // Moon pollen blooms beside a bat: the 50-point pickup is always a risk.
    const bat = rng.pick(world.bats);
    const a = rng.range(0, Math.PI * 2);
    const d = rng.range(70, 130);
    x = clamp(bat.x + Math.cos(a) * d, 30, STAGE_W - 30);
    y = clamp(bat.y + Math.sin(a) * d, HUD_H + 30, STAGE_H - 30);
  } else {
    x = rng.range(40, STAGE_W - 40);
    y = rng.range(HUD_H + 40, STAGE_H - 40);
  }
  world.pollen.push({ x, y, phase: rng.range(0, Math.PI * 2), age: 0, moon });
}

function spawnBat(world) {
  const { rng } = world;
  const edge = rng.int(0, 3);
  let x;
  let y;
  if (edge === 0) { x = rng.range(0, STAGE_W); y = HUD_H + 10; }
  else if (edge === 1) { x = rng.range(0, STAGE_W); y = STAGE_H - 10; }
  else if (edge === 2) { x = 10; y = rng.range(HUD_H + 20, STAGE_H - 20); }
  else { x = STAGE_W - 10; y = rng.range(HUD_H + 20, STAGE_H - 20); }
  // Never spawn on top of the moth: keep the first second fair.
  const dx = x - world.moth.x;
  const dy = y - world.moth.y;
  if (Math.hypot(dx, dy) < 260) {
    x = (x + STAGE_W / 2) % STAGE_W;
    y = clamp(y, HUD_H + 20, STAGE_H - 20);
  }
  const speed = Math.min(BAT.baseSpeed + BAT.speedPerWave * world.wave, BAT.maxSpeed);
  world.bats.push({ x, y, vx: 0, vy: 0, speed, phase: rng.range(0, Math.PI * 2), flap: rng.range(0, Math.PI * 2) });
}

export function startRun(world) {
  world.mode = 'playing';
  world.score = 0;
  world.combo = 0;
  world.comboTimer = 0;
  world.lives = GAME.startLives;
  world.wave = 1;
  world.eaten = 0;
  world.totalEaten = 0;
  world.quota = waveQuota(1);
  world.deaths = 0;
  world.cause = '';
  world.banner = null;
  world.shake = 0;
  world.pollen = [];
  world.bats = [];
  world.popups = [];
  world.moth.x = STAGE_W / 2;
  world.moth.y = STAGE_H / 2 + 60;
  world.moth.vx = 0;
  world.moth.vy = 0;
  world.moth.invuln = 0;
  seedPollen(world, 7);
}

function clamp(v, min, max) {
  return v < min ? min : v > max ? v : v;
}

function addPopup(world, x, y, text, color) {
  world.popups.push({ x, y, text, color, t: 0 });
  if (world.popups.length > 12) world.popups.shift();
}

function eatPollen(world, p, sfx) {
  const idx = world.pollen.indexOf(p);
  if (idx >= 0) world.pollen.splice(idx, 1);
  world.combo = Math.min(world.combo + 1, GAME.comboMax);
  world.comboTimer = GAME.comboWindow;
  const points = (p.moon ? MOON_POLLEN.points : POLLEN.points) * Math.max(world.combo, 1);
  world.score += points;
  world.eaten += 1;
  world.totalEaten += 1;
  addPopup(world, p.x, p.y - 14, `+${points}`, p.moon ? COLORS.moonPollen : COLORS.pollen);
  if (sfx) {
    if (p.moon) sfx.moonPollen();
    else sfx.pickup(world.combo);
  }
  if (world.eaten >= world.quota) clearWave(world, sfx);
}

function clearWave(world, sfx) {
  const bonus = GAME.waveBonus * world.wave;
  world.score += bonus;
  world.banner = { title: `WAVE ${world.wave} CLEAR!`, sub: `BONUS +${bonus}`, t: 0, dur: 1.8 };
  world.wave += 1;
  world.eaten = 0;
  world.quota = waveQuota(world.wave);
  world.bats = [];
  if (sfx) sfx.waveClear();
  seedPollen(world, 3);
}

function hitByBat(world, sfx) {
  const moth = world.moth;
  world.lives -= 1;
  world.deaths += 1;
  world.cause = 'A bat caught you';
  world.combo = 0;
  world.comboTimer = 0;
  world.shake = 0.45;
  moth.invuln = GAME.invulnerable;
  moth.vx = -moth.vx * 0.6;
  moth.vy = -moth.vy * 0.6;
  if (sfx) sfx.hit();
  // Scatter the bats so the respawn is readable, not a second instant hit.
  for (const bat of world.bats) {
    const dx = bat.x - moth.x;
    const dy = bat.y - moth.y;
    const d = Math.hypot(dx, dy) || 1;
    bat.x = clamp(bat.x + (dx / d) * GAME.hitScatter, 20, STAGE_W - 20);
    bat.y = clamp(bat.y + (dy / d) * GAME.hitScatter, HUD_H + 20, STAGE_H - 20);
  }
  if (world.lives <= 0) {
    world.mode = 'gameover';
    if (world.score > world.best) world.best = world.score;
    if (sfx) sfx.gameOver();
  }
}

function steerMoth(world, input, dt) {
  const moth = world.moth;
  const ax = input.axis();
  let tx = ax.x;
  let ty = ax.y;
  // Mouse steering: while the pointer moved recently, the moth leans toward it.
  // movedAt is a performance.now() clock, so compare it on that same clock.
  if (input.mouse.active && performance.now() / 1000 - input.mouse.movedAt < 1.5) {
    const dx = input.mouse.x - moth.x;
    const dy = input.mouse.y - moth.y;
    const d = Math.hypot(dx, dy);
    if (d > 24) {
      tx += dx / d;
      ty += dy / d;
    }
  }
  const len = Math.hypot(tx, ty);
  if (len > 0.01) {
    moth.vx += (tx / Math.min(len, 1.6)) * MOTH.accel * dt;
    moth.vy += (ty / Math.min(len, 1.6)) * MOTH.accel * dt;
  }
  const drag = Math.exp(-MOTH.drag * dt);
  moth.vx *= drag;
  moth.vy *= drag;
  const speed = Math.hypot(moth.vx, moth.vy);
  if (speed > MOTH.maxSpeed) {
    moth.vx = (moth.vx / speed) * MOTH.maxSpeed;
    moth.vy = (moth.vy / speed) * MOTH.maxSpeed;
  }
  moth.x = clamp(moth.x + moth.vx * dt, MOTH.radius, STAGE_W - MOTH.radius);
  moth.y = clamp(moth.y + moth.vy * dt, HUD_H + MOTH.radius, STAGE_H - MOTH.radius);
  if (speed > 30) moth.angle = Math.atan2(moth.vy, moth.vx);
  if (moth.invuln > 0) moth.invuln -= dt;
}

function updateBats(world, dt) {
  const moth = world.moth;
  for (const bat of world.bats) {
    const dx = moth.x - bat.x;
    const dy = moth.y - bat.y;
    const d = Math.hypot(dx, dy) || 1;
    const wob = Math.sin(world.time * BAT.wobble + bat.phase) * 0.7;
    const px = -dy / d;
    const py = dx / d;
    bat.vx += ((dx / d + px * wob) * bat.speed - bat.vx) * Math.min(1, dt * 2.2);
    bat.vy += ((dy / d + py * wob) * bat.speed - bat.vy) * Math.min(1, dt * 2.2);
    bat.x = clamp(bat.x + bat.vx * dt, BAT.radius + 8, STAGE_W - BAT.radius - 8);
    bat.y = clamp(bat.y + bat.vy * dt, HUD_H + BAT.radius + 8, STAGE_H - BAT.radius - 8);
    bat.flap += dt * 14;
  }
}

function updatePollen(world, dt) {
  for (const p of world.pollen) p.age += dt;
  world.pollen = world.pollen.filter((p) => p.age < (p.moon ? MOON_POLLEN.lifetime : POLLEN.lifetime));
}

export function updatePlaying(world, input, dt, sfx) {
  world.time += dt;
  if (world.shake > 0) world.shake -= dt;
  if (world.banner) {
    world.banner.t += dt;
    if (world.banner.t > world.banner.dur) world.banner = null;
  }
  if (world.comboTimer > 0) {
    world.comboTimer -= dt;
    if (world.comboTimer <= 0) world.combo = 0;
  }
  for (const p of world.popups) p.t += dt;
  world.popups = world.popups.filter((p) => p.t < 0.9);

  steerMoth(world, input, dt);
  updateBats(world, dt);
  updatePollen(world, dt);

  // Spawning: keep the field stocked, add bats up to the wave's cap.
  world.pollenTimer -= dt;
  if (world.pollenTimer <= 0 && world.pollen.length < GAME.pollenTarget) {
    spawnPollen(world, world.rng.chance(GAME.moonChance));
    world.pollenTimer = 0.55;
  }
  const maxBats = Math.min(1 + world.wave, GAME.maxBats);
  world.batTimer -= dt;
  if (world.batTimer <= 0 && world.bats.length < maxBats) {
    spawnBat(world);
    world.batTimer = BAT.spawnGap;
  }

  // Eating: the moth's glow reaches a little past its wings.
  const moth = world.moth;
  for (const p of [...world.pollen]) {
    const d = Math.hypot(p.x - moth.x, p.y - moth.y);
    if (d < MOTH.radius + (p.moon ? MOON_POLLEN.radius : POLLEN.radius) + 6) eatPollen(world, p, sfx);
  }

  // Bats: a touch costs a life, and the reason is always named on screen.
  if (moth.invuln <= 0) {
    for (const bat of world.bats) {
      const d = Math.hypot(bat.x - moth.x, bat.y - moth.y);
      if (d < MOTH.radius + BAT.radius - 6) {
        hitByBat(world, sfx);
        break;
      }
    }
  }
}

// Title-screen attract mode: a demo moth wanders the garden eating pollen, no
// bats, no score — the title screenshot stays alive without playing itself.
export function updateAttract(world, dt) {
  world.time += dt;
  world.attractTimer -= dt;
  if (world.attractTimer <= 0) {
    // Wander the margins, never behind the title panel (x 280..1000, y 110..640),
    // so the demo moth stays visible instead of hiding behind the panel.
    let target = null;
    for (let tries = 0; tries < 8 && !target; tries++) {
      const cand = {
        x: world.rng.range(120, STAGE_W - 120),
        y: world.rng.range(HUD_H + 120, STAGE_H - 120),
      };
      if (cand.x < 280 || cand.x > 1000 || cand.y < 110 || cand.y > 640) target = cand;
    }
    world.attractTarget = target ?? { x: 160, y: STAGE_H - 160 };
    world.attractTimer = world.rng.range(1.4, 2.6);
  }
  const moth = world.moth;
  const dx = world.attractTarget.x - moth.x;
  const dy = world.attractTarget.y - moth.y;
  const d = Math.hypot(dx, dy);
  if (d > 10) {
    moth.vx += (dx / d) * MOTH.accel * 0.5 * dt;
    moth.vy += (dy / d) * MOTH.accel * 0.5 * dt;
  }
  const drag = Math.exp(-MOTH.drag * dt);
  moth.vx *= drag;
  moth.vy *= drag;
  const speed = Math.hypot(moth.vx, moth.vy);
  if (speed > 220) {
    moth.vx = (moth.vx / speed) * 220;
    moth.vy = (moth.vy / speed) * 220;
  }
  moth.x = clamp(moth.x + moth.vx * dt, MOTH.radius, STAGE_W - MOTH.radius);
  moth.y = clamp(moth.y + moth.vy * dt, HUD_H + MOTH.radius, STAGE_H - MOTH.radius);
  if (speed > 30) moth.angle = Math.atan2(moth.vy, moth.vx);
  for (const p of [...world.pollen]) {
    if (Math.hypot(p.x - moth.x, p.y - moth.y) < MOTH.radius + POLLEN.radius + 6) {
      world.pollen.splice(world.pollen.indexOf(p), 1);
    }
  }
  world.pollenTimer -= dt;
  if (world.pollenTimer <= 0 && world.pollen.length < 7) {
    spawnPollen(world, false);
    world.pollenTimer = 0.8;
  }
  updatePollen(world, dt);
}
