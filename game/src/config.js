// Turkey Run — tuning numbers and level definitions.
// One place for every number the designer tweaks; the game reads from here.

export const VIEW = { w: 1280, h: 720 };
export const GROUND_Y = 620; // y of the dirt the turkey runs on

export const TURKEY = {
  x: 250, // fixed screen x; the world scrolls past
  w: 86,
  h: 96,
  slideH: 58,
  gravity: 2600, // px / s^2
  jumpV: -980, // px / s
  doubleJumpV: -820,
  sprintMultiplier: 1.45,
};

export const FARMER = {
  startGap: 210, // px behind the turkey at the start of a run
  catchGap: 46, // gap at or below this means the farmer grabs the turkey
  maxGap: 420, // corn and clean running push him back this far
  gainPerCorn: 26, // px of breathing room per corn eaten
  gainPerSecond: 7, // clean running slowly opens the gap
  lossPerHit: 95, // px lost when an obstacle is hit
  lossPerHitShielded: 30, // px lost when the feather shield eats a hit
};

// Escape the farm: reach the forest gate at this distance (metres).
export const ESCAPE_DISTANCE = 2000;

export const LIVES = 3;

// Speed (world scroll px/s) and spawn density per level. A level lasts 400 m.
export const LEVELS = [
  { speed: 330, spawnEvery: [0.95, 1.5], knives: 0.0 },
  { speed: 390, spawnEvery: [0.85, 1.35], knives: 0.12 },
  { speed: 450, spawnEvery: [0.75, 1.2], knives: 0.2 },
  { speed: 510, spawnEvery: [0.65, 1.05], knives: 0.28 },
  { speed: 570, spawnEvery: [0.55, 0.95], knives: 0.36 },
];

export const SCORE = {
  perMetre: 1,
  corn: 100,
  goldenCorn: 250,
  pie: 0, // pie restores a life instead of points
  levelBonus: 500,
};

export const COLOURS = {
  skyTop: '#8ec9ee',
  skyMid: '#f7c873',
  skyDusk: '#e8956b',
  hillFar: '#a8c686',
  hillNear: '#7da65c',
  ground: '#b98a4e',
  groundDark: '#9c6f38',
  barn: '#a63d2f',
  barnRoof: '#7c2c20',
  fence: '#8a5a2b',
};
