// Mothlight configuration: every tunable number of the game in one place.
// The playfield is a fixed 1280x800 stage, letterboxed to the browser window.
export const STAGE_W = 1280;
export const STAGE_H = 800;
export const HUD_H = 64;

export const MOTH = {
  radius: 16,
  accel: 2600,
  maxSpeed: 360,
  drag: 3.2,
  turnRate: 10,
};

export const POLLEN = {
  radius: 7,
  points: 10,
  lifetime: 14,
  drift: 14,
  bobAmp: 5,
};

export const MOON_POLLEN = {
  radius: 11,
  points: 50,
  lifetime: 9,
};

export const BAT = {
  radius: 18,
  baseSpeed: 118,
  speedPerWave: 16,
  maxSpeed: 300,
  wobble: 2.4,
  spawnGap: 1.6,
};

export const GAME = {
  startLives: 3,
  comboWindow: 3.5,
  comboMax: 5,
  invulnerable: 2.0,
  hitScatter: 170,
  quotaBase: 6,
  quotaPerWave: 2,
  waveBonus: 100,
  maxBats: 8,
  pollenTarget: 9,
  moonChance: 0.22,
};

// Night-garden palette: deep indigo field, warm amber moth, gold pollen,
// violet bats with red eyes. High contrast so the nearest threat reads first.
export const COLORS = {
  skyTop: '#141a3d',
  skyBottom: '#0a0c26',
  stars: '#cdd7ff',
  lanternGlow: '#ffb347',
  lanternCore: '#ffe9a8',
  mothBody: '#ffd166',
  mothWing: '#ffe29a',
  mothWingEdge: '#f4a259',
  pollen: '#ffd94d',
  pollenCore: '#fff3b0',
  moonPollen: '#6ef3ff',
  moonCore: '#d8fbff',
  bat: '#6d5bd0',
  batWing: '#4b3d99',
  batEye: '#ff4d6d',
  hudText: '#f5f1e6',
  hudDim: '#9aa3c7',
  danger: '#ff5d73',
  good: '#8dff9e',
  panel: 'rgba(8, 10, 30, 0.82)',
  panelEdge: '#3a4470',
};
