// The farm scenery: sky, sun, drifting clouds, two hill layers, the red barn,
// trees, fence posts and the dirt track. Pure decoration — it scrolls with
// the world and never touches the gameplay.

import { GROUND_Y, VIEW } from './config.js';
import { mulberry32, range } from './random.js';

export function createWorld(seed) {
  const rand = mulberry32(seed);
  const clouds = [];
  for (let i = 0; i < 7; i++) {
    clouds.push({ x: rand() * 1400, y: 40 + rand() * 130, s: 0.7 + rand() * 0.9, v: 8 + rand() * 14 });
  }
  const trees = [];
  for (let i = 0; i < 14; i++) {
    trees.push({ x: i * 130 + range(rand, 0, 90), h: 70 + rand() * 70, kind: rand() < 0.5 ? 'oak' : 'pine' });
  }
  const posts = [];
  for (let i = 0; i < 20; i++) posts.push({ x: i * 90 });
  const birds = [];
  for (let i = 0; i < 5; i++) birds.push({ x: rand() * 1280, y: 70 + rand() * 120, p: rand() * 6 });
  return { rand, clouds, trees, posts, birds, scroll: 0 };
}

export function updateWorld(world, dt, speed) {
  world.scroll += speed * dt;
  for (const c of world.clouds) {
    c.x -= c.v * dt;
    if (c.x < -160) { c.x = 1360; c.y = 40 + world.rand() * 130; }
  }
  for (const b of world.birds) {
    b.x -= 26 * dt;
    b.p += dt * 6;
    if (b.x < -40) { b.x = 1320; b.y = 70 + world.rand() * 120; }
  }
}

function drawCloud(ctx, c) {
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.beginPath();
  ctx.ellipse(c.x, c.y, 52 * c.s, 20 * c.s, 0, 0, Math.PI * 2);
  ctx.ellipse(c.x - 34 * c.s, c.y + 6 * c.s, 30 * c.s, 15 * c.s, 0, 0, Math.PI * 2);
  ctx.ellipse(c.x + 36 * c.s, c.y + 7 * c.s, 32 * c.s, 15 * c.s, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawTree(ctx, x, h, kind) {
  const base = GROUND_Y;
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(x - 5, base - h * 0.4, 10, h * 0.4);
  if (kind === 'pine') {
    ctx.fillStyle = '#2e6b34';
    for (let i = 0; i < 3; i++) {
      const w = 54 - i * 13;
      ctx.beginPath();
      ctx.moveTo(x - w / 2, base - h * 0.35 - i * h * 0.22);
      ctx.lineTo(x, base - h - i * h * 0.12);
      ctx.lineTo(x + w / 2, base - h * 0.35 - i * h * 0.22);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    ctx.fillStyle = '#4e7a2e';
    ctx.beginPath();
    ctx.arc(x, base - h * 0.62, 34, 0, Math.PI * 2);
    ctx.arc(x - 24, base - h * 0.5, 22, 0, Math.PI * 2);
    ctx.arc(x + 24, base - h * 0.5, 22, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawWorld(ctx, world, distance, escaped) {
  const { w, h } = VIEW;
  // Sky: warm late-afternoon gradient.
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, '#8ec9ee');
  sky.addColorStop(0.55, '#f7c873');
  sky.addColorStop(1, '#e8956b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, GROUND_Y + 4);

  // Sun.
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath();
  ctx.arc(1080, 110, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,243,176,0.35)';
  ctx.beginPath();
  ctx.arc(1080, 110, 70, 0, Math.PI * 2);
  ctx.fill();

  for (const c of world.clouds) drawCloud(ctx, c);

  // Birds.
  ctx.strokeStyle = '#3a2a18';
  ctx.lineWidth = 2.5;
  for (const b of world.birds) {
    const flap = Math.sin(b.p) * 5;
    ctx.beginPath();
    ctx.moveTo(b.x - 10, b.y);
    ctx.quadraticCurveTo(b.x - 4, b.y - 6 - flap, b.x, b.y);
    ctx.quadraticCurveTo(b.x + 4, b.y - 6 - flap, b.x + 10, b.y);
    ctx.stroke();
  }

  // Far hills.
  ctx.fillStyle = '#a8c686';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y - 60);
  for (let x = 0; x <= w; x += 80) {
    ctx.lineTo(x, GROUND_Y - 90 - Math.sin((x + world.scroll * 0.2) * 0.006) * 42);
  }
  ctx.lineTo(w, GROUND_Y);
  ctx.lineTo(0, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // The red barn, far layer.
  const barnX = 880 - ((world.scroll * 0.3) % 1600);
  ctx.fillStyle = '#a63d2f';
  ctx.fillRect(barnX, GROUND_Y - 190, 150, 110);
  ctx.fillStyle = '#7c2c20';
  ctx.beginPath();
  ctx.moveTo(barnX - 12, GROUND_Y - 190);
  ctx.lineTo(barnX + 75, GROUND_Y - 250);
  ctx.lineTo(barnX + 162, GROUND_Y - 190);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f5e6c8';
  ctx.fillRect(barnX + 55, GROUND_Y - 120, 40, 40);
  ctx.strokeStyle = '#7c2c20';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(barnX + 55, GROUND_Y - 100);
  ctx.lineTo(barnX + 95, GROUND_Y - 100);
  ctx.moveTo(barnX + 75, GROUND_Y - 120);
  ctx.lineTo(barnX + 75, GROUND_Y - 80);
  ctx.stroke();

  // Near hills.
  ctx.fillStyle = '#7da65c';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y - 20);
  for (let x = 0; x <= w; x += 80) {
    ctx.lineTo(x, GROUND_Y - 46 - Math.sin((x + world.scroll * 0.5) * 0.008) * 22);
  }
  ctx.lineTo(w, GROUND_Y);
  ctx.lineTo(0, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // Trees (parallax 0.6).
  for (const t of world.trees) {
    let tx = t.x - ((world.scroll * 0.6) % (14 * 130));
    if (tx < -90) tx += 14 * 130;
    drawTree(ctx, tx, t.h, t.kind);
  }

  // Ground.
  ctx.fillStyle = '#b98a4e';
  ctx.fillRect(0, GROUND_Y, w, h - GROUND_Y);
  ctx.fillStyle = '#9c6f38';
  ctx.fillRect(0, GROUND_Y, w, 6);
  // Dirt speckles scrolling with the world.
  ctx.fillStyle = 'rgba(90,55,20,0.5)';
  for (let i = 0; i < 40; i++) {
    const sx = ((i * 173) % 1400) - ((world.scroll * 1.0) % 1400);
    const px = sx < -40 ? sx + 1400 : sx;
    ctx.fillRect(px, GROUND_Y + 18 + ((i * 47) % 70), 8, 3);
  }

  // Fence posts along the track.
  ctx.fillStyle = '#8a5a2b';
  for (const p of world.posts) {
    let px = p.x - (world.scroll % (20 * 90));
    if (px < -20) px += 20 * 90;
    ctx.fillRect(px, GROUND_Y - 44, 8, 44);
    ctx.fillRect(px - 2, GROUND_Y - 48, 12, 6);
  }

  // The forest gate: the escape line, drawn once the turkey is close.
  if (escaped || distance > 1850) {
    const gx = 1180 - (distance - 1850) * 1.2;
    if (gx > -40 && gx < 1320) {
      ctx.fillStyle = '#2e6b34';
      ctx.fillRect(gx, GROUND_Y - 210, 18, 210);
      ctx.fillRect(gx + 130, GROUND_Y - 210, 18, 210);
      ctx.fillStyle = '#4e7a2e';
      ctx.beginPath();
      ctx.ellipse(gx + 82, GROUND_Y - 210, 90, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f5e6c8';
      ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('FREEDOM →', gx + 82, GROUND_Y - 236);
    }
  }
}
