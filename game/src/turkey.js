// The turkey: physics (run, jump, double jump, slide), hit flashes and the
// hand-drawn bird itself — body, fanned tail, wattle, beak, running legs.

import { GROUND_Y, TURKEY } from './config.js';

export function createTurkey() {
  return {
    x: TURKEY.x,
    y: GROUND_Y - TURKEY.h,
    vy: 0,
    w: TURKEY.w,
    h: TURKEY.h,
    grounded: true,
    jumps: 0, // jumps used since leaving the ground (1 = single, 2 = double)
    sliding: false,
    invulnerableUntil: 0, // ms timestamp; flashing while this is in the future
    runPhase: 0, // leg-cycle phase, advanced by distance
    dead: false,
  };
}

export function turkeyBox(t) {
  const h = t.sliding ? TURKEY.slideH : TURKEY.h;
  return { x: t.x - 18, y: t.y + (TURKEY.h - h), w: t.w - 8, h };
}

export function updateTurkey(t, input, dt, now, speed) {
  if (t.dead) return;
  t.runPhase += (dt * speed) / 34;

  if (input.jumpPressed && t.jumps < 2) {
    t.vy = t.jumps === 0 ? TURKEY.jumpV : TURKEY.doubleJumpV;
    t.jumps += 1;
    t.grounded = false;
    t.sliding = false;
  }
  t.sliding = t.grounded && input.slideHeld;

  t.vy += TURKEY.gravity * dt;
  t.y += t.vy * dt;
  if (t.y >= GROUND_Y - TURKEY.h) {
    t.y = GROUND_Y - TURKEY.h;
    t.vy = 0;
    t.grounded = true;
    t.jumps = 0;
  }
}

export function drawTurkey(ctx, t, now) {
  const flashing = now < t.invulnerableUntil && Math.floor(now / 90) % 2 === 0;
  ctx.save();
  if (flashing) ctx.globalAlpha = 0.35;
  const x = t.x;
  const y = t.y;
  const slide = t.sliding;
  const bob = t.grounded && !slide ? Math.sin(t.runPhase) * 3 : 0;
  const legSwing = Math.sin(t.runPhase) * 14;

  // Fanned tail feathers (behind the body).
  ctx.fillStyle = '#6b3a1d';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(x + 8, y + 46 + bob);
    ctx.rotate(i * 0.38);
    ctx.beginPath();
    ctx.ellipse(-26, -16, 9, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i === 0 ? '#c98a3d' : '#8a4f24';
    ctx.beginPath();
    ctx.ellipse(-26, -34, 4, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6b3a1d';
    ctx.restore();
  }

  // Body.
  ctx.fillStyle = '#8a4f24';
  ctx.beginPath();
  ctx.ellipse(x + 14, y + 52 + bob, 34, slide ? 26 : 36, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a86a35';
  ctx.beginPath();
  ctx.ellipse(x + 20, y + 60 + bob, 24, slide ? 18 : 26, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing.
  ctx.fillStyle = '#6b3a1d';
  ctx.beginPath();
  ctx.ellipse(x + 10, y + 50 + bob, 20, 13, slide ? -0.5 : -0.25 + Math.sin(t.runPhase) * 0.12, 0, Math.PI * 2);
  ctx.fill();

  // Neck + head.
  const headY = y + (slide ? 26 : 2) + bob;
  ctx.fillStyle = '#8a4f24';
  ctx.fillRect(x + 38, headY, 12, 30);
  ctx.fillStyle = '#c98a3d';
  ctx.beginPath();
  ctx.arc(x + 46, headY, 15, 0, Math.PI * 2);
  ctx.fill();
  // Wattle.
  ctx.fillStyle = '#d23b2e';
  ctx.beginPath();
  ctx.ellipse(x + 52, headY + 12, 5, 9, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // Beak.
  ctx.fillStyle = '#e8a13a';
  ctx.beginPath();
  ctx.moveTo(x + 58, headY - 2);
  ctx.lineTo(x + 74, headY + 3);
  ctx.lineTo(x + 58, headY + 8);
  ctx.closePath();
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#1d130b';
  ctx.beginPath();
  ctx.arc(x + 50, headY - 4, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(x + 51, headY - 5, 1.2, 0, Math.PI * 2);
  ctx.fill();

  // Legs (two, alternating while running; tucked while sliding).
  ctx.strokeStyle = '#e8a13a';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  if (slide) {
    ctx.beginPath();
    ctx.moveTo(x + 4, y + 78);
    ctx.lineTo(x - 8, y + 92);
    ctx.moveTo(x + 24, y + 78);
    ctx.lineTo(x + 36, y + 92);
    ctx.stroke();
  } else if (t.grounded) {
    ctx.beginPath();
    ctx.moveTo(x + 2, y + 82);
    ctx.lineTo(x + 2 + legSwing, GROUND_Y);
    ctx.moveTo(x + 26, y + 82);
    ctx.lineTo(x + 26 - legSwing, GROUND_Y);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(x + 2, y + 82);
    ctx.lineTo(x - 6, y + 96);
    ctx.moveTo(x + 26, y + 82);
    ctx.lineTo(x + 34, y + 96);
    ctx.stroke();
  }
  ctx.restore();
}
