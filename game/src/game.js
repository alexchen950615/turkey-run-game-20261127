// Turkey Run — the game itself: states (title / playing / paused / over),
// the loop, scoring, levels, collisions, the farmer-gap chase and the win
// condition (reach the forest gate at 2,000 m).

import { ESCAPE_DISTANCE, FARMER, GROUND_Y, LEVELS, LIVES, SCORE, TURKEY, VIEW } from './config.js';
import { createAudio } from './audio.js';
import { createFarmer, drawFarmer, updateFarmer } from './farmer.js';
import { drawHUD } from './hud.js';
import { createInput } from './input.js';
import { boxOf, createSpawner, drawItem, overlaps, updateSpawner } from './obstacles.js';
import { mulberry32 } from './random.js';
import { drawEnd, drawPaused, drawTitle } from './render.js';
import { createTurkey, drawTurkey, turkeyBox, updateTurkey } from './turkey.js';
import { createWorld, drawWorld, updateWorld } from './world.js';

const BEST_KEY = 'turkey-run-best';

export function createGame(canvas) {
  const ctx = canvas.getContext('2d');
  const input = createInput(canvas);
  const audio = createAudio();
  const seed = (Date.now() % 2147483647) || 7;

  let state = 'title'; // title | playing | paused | over
  let turkey = createTurkey();
  let farmer = createFarmer();
  let world = createWorld(seed);
  let spawner = createSpawner(mulberry32(seed ^ 0x9e3779b9));
  let score = 0;
  let distance = 0; // metres run
  let corn = 0;
  let lives = LIVES;
  let shield = false; // golden feather: eats the next hit instead of a life
  let level = 1;
  let speed = LEVELS[0].speed;
  let lastHitAt = -9999;
  let endResult = null;
  let buttons = {};
  let best = Number(localStorage.getItem(BEST_KEY) || 0);
  let newBest = false;
  let lastTs = 0;
  let acc = 0; // fractional metres, for per-metre scoring

  function reset() {
    turkey = createTurkey();
    farmer = createFarmer();
    world = createWorld(seed + Math.floor(Math.random() * 100000));
    spawner = createSpawner(mulberry32((seed + Date.now()) >>> 0));
    score = 0;
    distance = 0;
    corn = 0;
    lives = LIVES;
    shield = false;
    level = 1;
    speed = LEVELS[0].speed;
    lastHitAt = -9999;
    endResult = null;
    newBest = false;
    acc = 0;
  }

  function startRun() {
    reset();
    state = 'playing';
    audio.unlock();
  }

  function endRun(escaped) {
    state = 'over';
    turkey.dead = !escaped;
    if (escaped) {
      audio.escape();
    } else {
      audio.gobble();
    }
    newBest = score > best;
    if (newBest) {
      best = score;
      try {
        localStorage.setItem(BEST_KEY, String(best));
      } catch { /* private mode: best score just does not persist */ }
    }
    endResult = {
      escaped,
      score,
      distance,
      corn,
      level,
      best,
      newBest,
      farmerGap: farmer.gap,
    };
  }

  function levelFor(d) {
    return Math.min(LEVELS.length, 1 + Math.floor(d / 400));
  }

  function hitObstacle(now) {
    if (now < turkey.invulnerableUntil) return;
    if (shield) {
      // The golden feather shatters instead of a life: small gap loss only.
      shield = false;
      farmer.gap = Math.max(0, farmer.gap - FARMER.lossPerHitShielded);
      turkey.invulnerableUntil = now + 1400;
      audio.shield();
      return;
    }
    lives -= 1;
    farmer.gap = Math.max(0, farmer.gap - FARMER.lossPerHit);
    turkey.invulnerableUntil = now + 1400;
    lastHitAt = now;
    audio.hit();
    if (lives <= 0 || farmer.gap <= FARMER.catchGap) {
      farmer.caught = true;
      endRun(false);
    }
  }

  function update(dt, now) {
    if (state !== 'playing') return;
    const sprinting = input.sprintHeld;
    const targetSpeed = LEVELS[level - 1].speed * (sprinting ? TURKEY.sprintMultiplier : 1);
    speed += (targetSpeed - speed) * Math.min(1, dt * 3);

    const prevLevel = level;
    distance += (speed * dt) / 14; // ~14 px per metre
    acc += (speed * dt) / 14;
    const whole = Math.floor(acc);
    if (whole > 0) {
      score += whole * SCORE.perMetre;
      acc -= whole;
    }
    level = levelFor(distance);
    if (level > prevLevel) {
      score += SCORE.levelBonus;
      audio.level();
    }
    if (distance >= ESCAPE_DISTANCE) {
      endRun(true);
      return;
    }

    const jumped = input.jumpPressed;
    updateTurkey(turkey, input, dt, now, speed);
    if (jumped && turkey.jumps === 1) audio.jump();
    if (jumped && turkey.jumps === 2) audio.doubleJump();

    updateFarmer(farmer, dt, speed, true);
    updateWorld(world, dt, speed);
    updateSpawner(spawner, dt, speed, LEVELS[level - 1], distance);

    const tBox = turkeyBox(turkey);
    for (const it of [...spawner.items]) {
      if (it.passed) continue;
      const box = boxOf(it);
      if (it.kind === 'corn' || it.kind === 'goldencorn' || it.kind === 'pie' || it.kind === 'feather') {
        if (overlaps(tBox, box)) {
          it.passed = true;
          if (it.kind === 'pie') {
            if (lives < LIVES) lives += 1;
            audio.pie();
          } else if (it.kind === 'feather') {
            shield = true;
            audio.shieldPickup();
          } else {
            corn += 1;
            score += it.kind === 'goldencorn' ? SCORE.goldenCorn : SCORE.corn;
            farmer.gap = Math.min(FARMER.maxGap, farmer.gap + FARMER.gainPerCorn);
            if (it.kind === 'goldencorn') audio.golden();
            else audio.corn();
          }
        }
      } else if (overlaps(tBox, box)) {
        it.passed = true;
        hitObstacle(now);
        if (state !== 'playing') return;
      } else if (box.x + box.w < tBox.x && !it.passed) {
        it.passed = true; // cleared cleanly: small reward, farmer falls back a touch
        farmer.gap = Math.min(FARMER.maxGap, farmer.gap + 8);
      }
    }
    spawner.items = spawner.items.filter((it) => !it.passed || it.kind === 'knife');

    if (farmer.gap <= FARMER.catchGap) {
      farmer.caught = true;
      endRun(false);
    }
  }

  function draw(now) {
    ctx.clearRect(0, 0, VIEW.w, VIEW.h);
    drawWorld(ctx, world, distance, state === 'over' && endResult?.escaped);
    for (const it of spawner.items) drawItem(ctx, it, now);
    drawFarmer(ctx, farmer, turkey.x, now);
    drawTurkey(ctx, turkey, now);
    if (state === 'playing' || state === 'paused') {
      drawHUD(ctx, {
        score, distance, lives, level,
        speedKmh: (speed / 14) * 3.6,
        farmerGap: farmer.gap, corn, shield,
      });
    }
    if (state === 'title') buttons = drawTitle(ctx, best);
    if (state === 'paused') buttons = drawPaused(ctx);
    if (state === 'over' && endResult) buttons = drawEnd(ctx, endResult);
  }

  function inButton(rect) {
    if (!rect) return false;
    const p = input.pointer;
    return p.x >= rect.x && p.x <= rect.x + rect.w && p.y >= rect.y && p.y <= rect.y + rect.h;
  }

  function frame(ts) {
    const now = ts;
    const dt = Math.min(0.05, lastTs ? (ts - lastTs) / 1000 : 0.016);
    lastTs = ts;

    if (input.mutePressed) audio.toggleMute();
    if (state === 'playing' && input.pausePressed) state = 'paused';
    else if (state === 'paused' && (input.pausePressed || input.restartPressed)) state = 'playing';

    if (state === 'title' && (input.restartPressed || input.jumpPressed ||
        (input.pointerClicked && inButton(buttons.start)))) {
      startRun();
    }
    if (state === 'over' && input.restartPressed) startRun();
    if (state === 'over' && input.pointerClicked && inButton(buttons.restart)) startRun();
    if (state === 'paused' && input.pointerClicked && inButton(buttons.resume)) state = 'playing';
    if (state === 'playing' && input.pointerClicked && !inButton(buttons.start)) audio.unlock();

    update(dt, now);
    draw(now);
    input.endFrame();
    requestAnimationFrame(frame);
  }

  return {
    start() {
      requestAnimationFrame(frame);
    },
    // Deterministic setups for screenshots and tests: the game is driven to a
    // fixed state by its own code, then rendered — still a real render.
    applyShot(name) {
      if (name === 'title') {
        state = 'title';
      } else if (name === 'play') {
        startRun();
        // Fast-forward ~6 seconds of running so the field is busy. The turkey
        // is invulnerable during the fast-forward so the shot is a mid-run
        // frame, not an accidental game over.
        turkey.invulnerableUntil = Number.MAX_SAFE_INTEGER;
        for (let i = 0; i < 360; i++) {
          update(1 / 60, i * 16);
          if (state !== 'playing') break;
        }
        turkey.invulnerableUntil = 0;
        // Freeze mid-jump over a fence for a lively frame.
        turkey.y = GROUND_Y - TURKEY.h - 120;
        turkey.vy = -300;
        turkey.grounded = false;
        turkey.jumps = 1;
      } else if (name === 'caught') {
        startRun();
        for (let i = 0; i < 200; i++) update(1 / 60, i * 16);
        lives = 1;
        farmer.gap = 40;
        hitObstacle(performance.now());
      } else if (name === 'escaped') {
        startRun();
        distance = ESCAPE_DISTANCE - 4;
        for (let i = 0; i < 40; i++) update(1 / 60, i * 16);
      }
      draw(performance.now());
    },
    get state() {
      return state;
    },
    get debug() {
      return { score, distance, corn, lives, level, shield, farmerGap: farmer.gap };
    },
  };
}
