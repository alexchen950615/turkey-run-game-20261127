// Full-screen overlays: the title screen, the pause card, and the two end
// screens (escaped / caught), each with a restart button the mouse can click.

import { ESCAPE_DISTANCE, VIEW } from './config.js';

export function buttonRect(cx, cy, w, h) {
  return { x: cx - w / 2, y: cy - h / 2, w, h };
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(29,19,11,0.78)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = '#f2c14e';
  ctx.lineWidth = 3;
  ctx.stroke();
}

function button(ctx, rect, label, sub) {
  ctx.fillStyle = '#e8a13a';
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#7a4a21';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#1d130b';
  ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + 34);
  if (sub) {
    ctx.font = '15px "Trebuchet MS", sans-serif';
    ctx.fillText(sub, rect.x + rect.w / 2, rect.y + 56);
  }
}

export function drawTitle(ctx, best) {
  const { w, h } = VIEW;
  ctx.save();
  panel(ctx, w / 2 - 430, 66, 860, 370);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 74px "Trebuchet MS", sans-serif';
  ctx.fillText('🦃 TURKEY RUN', w / 2, 150);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
  ctx.fillText('Escape Thanksgiving Dinner', w / 2, 198);
  ctx.font = '21px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#f5e6c8';
  ctx.fillText('The farmer is coming with his carving knife. Run 2,000 m to the forest,', w / 2, 246);
  ctx.fillText('jump the fences and ovens, slide under the branches, eat the corn.', w / 2, 276);
  ctx.fillText('Grab a golden feather for a shield — it eats one hit. Watch the red ! : a knife is falling.', w / 2, 306);
  ctx.fillText('One hit costs a life — and lets the farmer catch up.', w / 2, 336);
  ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffd23e';
  ctx.fillText('SPACE / ↑ jump (twice in the air) · ↓ slide · SHIFT sprint', w / 2, 378);
  ctx.fillStyle = '#fff';
  ctx.font = '19px "Trebuchet MS", sans-serif';
  ctx.fillText('or click / tap to jump — P pauses, R restarts, M mutes', w / 2, 406);
  if (best > 0) {
    ctx.fillStyle = '#7dc24a';
    ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
    ctx.fillText(`Best score so far: ${best}`, w / 2, 424);
  }
  button(ctx, buttonRect(w / 2, 500, 300, 66), '▶  START RUN', 'or press Enter');
  ctx.restore();
  return { start: buttonRect(w / 2, 500, 300, 66) };
}

export function drawPaused(ctx) {
  const { w, h } = VIEW;
  ctx.save();
  ctx.fillStyle = 'rgba(29,19,11,0.45)';
  ctx.fillRect(0, 0, w, h);
  panel(ctx, w / 2 - 260, h / 2 - 110, 520, 220);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 44px "Trebuchet MS", sans-serif';
  ctx.fillText('PAUSED', w / 2, h / 2 - 36);
  ctx.font = '21px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#f5e6c8';
  ctx.fillText('The turkey catches its breath. The farmer waits.', w / 2, h / 2 + 6);
  button(ctx, buttonRect(w / 2, h / 2 + 62, 260, 56), 'RESUME', 'or press P');
  ctx.restore();
  return { resume: buttonRect(w / 2, h / 2 + 62, 260, 56) };
}

export function drawEnd(ctx, result) {
  const { w, h } = VIEW;
  ctx.save();
  panel(ctx, w / 2 - 430, 96, 860, 380);
  ctx.textAlign = 'center';
  if (result.escaped) {
    ctx.fillStyle = '#7dc24a';
    ctx.font = 'bold 66px "Trebuchet MS", sans-serif';
    ctx.fillText('🎉 ESCAPED!', w / 2, 190);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
    ctx.fillText('You made it to the forest. No Thanksgiving dinner this year!', w / 2, 240);
  } else {
    ctx.fillStyle = '#ff5a4e';
    ctx.font = 'bold 66px "Trebuchet MS", sans-serif';
    ctx.fillText('😱 CAUGHT!', w / 2, 190);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
    ctx.fillText('The farmer got you. Thanksgiving dinner is served…', w / 2, 240);
  }
  ctx.font = '24px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffd23e';
  ctx.fillText(
    `Score ${result.score}  ·  Distance ${Math.floor(result.distance)} m  ·  Corn ${result.corn}  ·  Level ${result.level}`,
    w / 2, 296,
  );
  ctx.fillStyle = '#f5e6c8';
  ctx.font = '20px "Trebuchet MS", sans-serif';
  ctx.fillText(`Best score: ${result.best}`, w / 2, 332);
  if (result.newBest) {
    ctx.fillStyle = '#7dc24a';
    ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
    ctx.fillText('★ NEW BEST SCORE! ★', w / 2, 366);
  }
  ctx.fillStyle = '#f5e6c8';
  ctx.font = '19px "Trebuchet MS", sans-serif';
  ctx.fillText(`The farmer was ${Math.round(result.farmerGap)} px behind you at the end.`, w / 2, 404);
  button(ctx, buttonRect(w / 2, 540, 300, 66), '↻  RUN AGAIN', 'or press R');
  ctx.restore();
  return { restart: buttonRect(w / 2, 540, 300, 66) };
}
