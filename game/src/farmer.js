// The farmer: he chases from the left, pitchfork in hand. His screen gap to
// the turkey is the run's real health bar — corn and clean running push him
// back, hits let him close in, and at catch distance the run is over.

import { FARMER, GROUND_Y } from './config.js';

export function createFarmer() {
  return { gap: FARMER.startGap, runPhase: 0, caught: false };
}

export function farmerX(turkeyX, gap) {
  return turkeyX - gap - 70;
}

export function updateFarmer(f, dt, speed, cleanRunning) {
  f.runPhase += (dt * speed) / 30;
  if (cleanRunning) f.gap = Math.min(FARMER.maxGap, f.gap + FARMER.gainPerSecond * dt);
}

export function drawFarmer(ctx, f, turkeyX, now) {
  const x = farmerX(turkeyX, f.gap);
  if (x < -160) return; // off screen left, still chasing
  const y = GROUND_Y - 118;
  const swing = Math.sin(f.runPhase) * 16;
  ctx.save();

  // Pitchfork (held high, prongs catching the light).
  ctx.strokeStyle = '#5d3a1a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 52, y + 108);
  ctx.lineTo(x + 78, y + 8);
  ctx.stroke();
  ctx.strokeStyle = '#c9c9c9';
  ctx.lineWidth = 3;
  for (const dx of [-8, 0, 8]) {
    ctx.beginPath();
    ctx.moveTo(x + 78 + dx, y + 8);
    ctx.lineTo(x + 78 + dx, y - 12);
    ctx.stroke();
  }

  // Legs.
  ctx.strokeStyle = '#3a2a18';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 18, y + 78);
  ctx.lineTo(x + 18 + swing, GROUND_Y);
  ctx.moveTo(x + 38, y + 78);
  ctx.lineTo(x + 38 - swing, GROUND_Y);
  ctx.stroke();

  // Overalls + shirt.
  ctx.fillStyle = '#2f5d8a';
  ctx.fillRect(x + 8, y + 46, 44, 40);
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(x + 8, y + 30, 44, 20);
  ctx.fillStyle = '#2f5d8a';
  ctx.fillRect(x + 14, y + 30, 8, 22);
  ctx.fillRect(x + 38, y + 30, 8, 22);

  // Arms pumping.
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x + 14, y + 38);
  ctx.lineTo(x - 2, y + 58 + swing * 0.5);
  ctx.moveTo(x + 46, y + 38);
  ctx.lineTo(x + 62, y + 58 - swing * 0.5);
  ctx.stroke();

  // Head + straw hat.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(x + 30, y + 16, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath();
  ctx.ellipse(x + 30, y + 4, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x + 30, y - 2, 15, 8, 0, Math.PI, 0);
  ctx.fill();
  // Angry eyes + moustache.
  ctx.fillStyle = '#1d130b';
  ctx.fillRect(x + 34, y + 12, 5, 2);
  ctx.fillRect(x + 42, y + 12, 5, 2);
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(x + 34, y + 24, 14, 3);

  ctx.restore();
}
