// Obstacles and pickups: fences to jump, ovens to jump, carving knives that
// fall from the sky, low branches to slide under, corn to eat, pumpkin pie
// that mends a wound. Spawning, movement, drawing and collision boxes.

import { GROUND_Y } from './config.js';
import { pick, range } from './random.js';

const KINDS = ['fence', 'oven', 'branch', 'haybale'];

export function createSpawner(rand) {
  return { rand, timer: 1.1, items: [] };
}

function spawnOne(sp, speed, distance, level) {
  const rand = sp.rand;
  const kind = pick(rand, KINDS);
  const base = { x: 1340, kind, passed: false, vy: 0, bob: rand() * Math.PI * 2 };
  if (kind === 'fence') Object.assign(base, { w: 46, h: 74, y: GROUND_Y - 74 });
  if (kind === 'haybale') Object.assign(base, { w: 74, h: 62, y: GROUND_Y - 62 });
  if (kind === 'oven') Object.assign(base, { w: 92, h: 104, y: GROUND_Y - 104 });
  if (kind === 'branch') Object.assign(base, { w: 96, h: 52, y: GROUND_Y - 158 });
  sp.items.push(base);

  // A knife sometimes drops from the sky a moment after an obstacle appears.
  // The chance grows with the level; it telegraphs for 0.6 s before falling.
  if (rand() < (level.knives ?? 0.3)) {
    sp.items.push({
      x: 1340 + range(rand, 60, 260), kind: 'knife',
      w: 26, h: 78, y: -90, vy: range(rand, 520, 720), passed: false, bob: 0,
      delay: 0.6,
    });
  }
  // Golden feather: a shield that eats one hit. Rare, floats high.
  if (rand() < 0.08) {
    sp.items.push({
      x: 1560, kind: 'feather', w: 36, h: 44,
      y: GROUND_Y - 210, passed: false, vy: 0, bob: rand() * Math.PI * 2,
    });
  }
  // Corn trails: a line of corn to eat, sometimes golden.
  if (rand() < 0.62) {
    const golden = rand() < 0.14;
    const n = 3 + Math.floor(rand() * 3);
    const y = rand() < 0.5 ? GROUND_Y - 56 : GROUND_Y - 190;
    for (let i = 0; i < n; i++) {
      sp.items.push({
        x: 1400 + i * 52, kind: golden ? 'goldencorn' : 'corn',
        w: 34, h: 40, y, passed: false, vy: 0, bob: rand() * Math.PI * 2,
      });
    }
  }
  // Pumpkin pie is rare: it restores one life.
  if (rand() < 0.09) {
    sp.items.push({
      x: 1500, kind: 'pie', w: 46, h: 34,
      y: GROUND_Y - 130, passed: false, vy: 0, bob: rand() * Math.PI * 2,
    });
  }
}

export function updateSpawner(sp, dt, speed, level, distance) {
  sp.timer -= dt;
  if (sp.timer <= 0) {
    spawnOne(sp, speed, distance, level);
    const [lo, hi] = level.spawnEvery;
    sp.timer = range(sp.rand, lo, hi);
  }
  for (const it of sp.items) {
    it.x -= speed * dt;
    if (it.kind === 'knife') {
      if (it.delay > 0) {
        it.delay -= dt; // telegraph: hover and warn, then fall
      } else {
        it.vy += 900 * dt;
        it.y += it.vy * dt;
        if (it.y > GROUND_Y - it.h) it.y = GROUND_Y - it.h;
      }
    }
    it.bob += dt * 4;
  }
  sp.items = sp.items.filter((it) => it.x > -220 && !(it.kind === 'knife' && it.y >= GROUND_Y - it.h && it.x < -60));
}

export function boxOf(it) {
  if (it.kind === 'branch') return { x: it.x + 6, y: it.y + 30, w: it.w - 12, h: it.h - 30 };
  if (it.kind === 'knife') return { x: it.x + 6, y: it.y + 8, w: it.w - 12, h: it.h - 8 };
  if (it.kind === 'corn' || it.kind === 'goldencorn') return { x: it.x + 4, y: it.y + 4, w: it.w - 8, h: it.h - 8 };
  if (it.kind === 'pie') return { x: it.x + 2, y: it.y + 2, w: it.w - 4, h: it.h - 4 };
  if (it.kind === 'feather') return { x: it.x + 2, y: it.y + 2, w: it.w - 4, h: it.h - 4 };
  return { x: it.x + 6, y: it.y + 6, w: it.w - 12, h: it.h - 6 };
}

export function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function drawItem(ctx, it, now) {
  const { x, y, w, h } = it;
  ctx.save();
  if (it.kind === 'fence') {
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(x, y + 8, w, 8);
    ctx.fillRect(x, y + 34, w, 8);
    ctx.fillRect(x + 4, y, 9, h);
    ctx.fillRect(x + w - 13, y, 9, h);
    ctx.fillStyle = '#6b4423';
    ctx.beginPath();
    ctx.moveTo(x + 8, y);
    ctx.lineTo(x + 8, y - 8);
    ctx.lineTo(x + 16, y);
    ctx.moveTo(x + w - 8, y);
    ctx.lineTo(x + w - 8, y - 8);
    ctx.lineTo(x + w - 16, y);
    ctx.fill();
  } else if (it.kind === 'haybale') {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a87c22';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 2 - 8, h / 2 - 7, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 2 - 18, h / 2 - 14, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (it.kind === 'oven') {
    ctx.fillStyle = '#4a4a52';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#33333a';
    ctx.fillRect(x, y, w, 14);
    ctx.fillStyle = '#ff8c2e';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + 58, 26, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + 62, 14, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#22222a';
    ctx.fillRect(x + 10, y + 12, w - 20, 8);
    ctx.fillStyle = '#c9c9c9';
    ctx.fillRect(x + w - 16, y + 84, 10, 4);
    // Heat shimmer lines.
    ctx.strokeStyle = 'rgba(255,140,46,0.7)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      const sx = x + 18 + i * 26;
      ctx.beginPath();
      ctx.moveTo(sx, y - 6);
      ctx.quadraticCurveTo(sx + 6, y - 18, sx, y - 30);
      ctx.stroke();
    }
  } else if (it.kind === 'branch') {
    ctx.fillStyle = '#5d3a1a';
    ctx.fillRect(x, y, w, 16);
    ctx.fillStyle = '#4e7a2e';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.ellipse(x + 10 + i * 18, y + 22, 14, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#d23b2e';
    ctx.beginPath();
    ctx.arc(x + 20, y + 30, 5, 0, Math.PI * 2);
    ctx.arc(x + 66, y + 28, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (it.kind === 'knife') {
    // Telegraph: while the delay runs, a red warning marker on the ground.
    if (it.delay > 0) {
      ctx.fillStyle = 'rgba(210,59,46,0.85)';
      ctx.beginPath();
      ctx.moveTo(x + w / 2, GROUND_Y - 44);
      ctx.lineTo(x + w / 2 - 14, GROUND_Y - 12);
      ctx.lineTo(x + w / 2 + 14, GROUND_Y - 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', x + w / 2, GROUND_Y - 18);
    }
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2 + (it.delay > 0 ? Math.sin(now / 60) * 3 : 0));
    ctx.rotate(0.5);
    ctx.fillStyle = '#dfe3e8';
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(10, 6);
    ctx.lineTo(0, 16);
    ctx.lineTo(-10, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5d3a1a';
    ctx.fillRect(-5, 14, 10, 20);
    ctx.restore();
  } else if (it.kind === 'corn' || it.kind === 'goldencorn') {
    const bobY = Math.sin(it.bob) * 4;
    ctx.fillStyle = it.kind === 'goldencorn' ? '#ffd23e' : '#f2c14e';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2 + bobY, 13, 18, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = it.kind === 'goldencorn' ? '#fff3b0' : '#ffe08a';
    for (let r = -1; r <= 1; r++) {
      ctx.beginPath();
      ctx.ellipse(x + w / 2 + r * 6, y + h / 2 + bobY, 3, 12, 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#4e7a2e';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h - 2 + bobY, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    if (it.kind === 'goldencorn') {
      ctx.strokeStyle = 'rgba(255,210,62,0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x + w / 2, y + h / 2 + bobY, 24, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (it.kind === 'feather') {
    const bobY = Math.sin(it.bob) * 5;
    ctx.strokeStyle = '#ffd23e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2 + bobY, 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#f5e6c8';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2 + bobY, 9, 18, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c98a3d';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2 + bobY, 4, 12, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7dc24a';
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SHIELD', x + w / 2, y + h + 12 + bobY);
  } else if (it.kind === 'pie') {
    const bobY = Math.sin(it.bob) * 4;
    ctx.fillStyle = '#c98a3d';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2 + bobY, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8b45a';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2 + bobY - 3, w / 2 - 6, h / 2 - 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a63d2f';
    ctx.beginPath();
    ctx.arc(x + w / 2 - 8, y + h / 2 + bobY - 4, 3, 0, Math.PI * 2);
    ctx.arc(x + w / 2 + 8, y + h / 2 + bobY - 4, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
