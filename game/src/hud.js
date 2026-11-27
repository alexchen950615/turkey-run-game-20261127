// The HUD: score, distance to the forest gate, lives as hearts, speed, level,
// the farmer-gap bar, and the pause / mute hints. Drawn over the game every
// frame while a run is in play.

import { ESCAPE_DISTANCE, VIEW } from './config.js';

export function drawHUD(ctx, s) {
  const { w } = VIEW;
  ctx.save();
  ctx.textBaseline = 'alphabetic';

  // Top bar.
  ctx.fillStyle = 'rgba(29,19,11,0.55)';
  roundRect(ctx, 16, 14, w - 32, 64, 12);
  ctx.fill();

  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${s.score}`, 34, 56);

  // Distance to freedom.
  const left = Math.max(0, ESCAPE_DISTANCE - Math.floor(s.distance));
  ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffd23e';
  ctx.fillText(`🡒 ${left}m to forest`, 300, 54);

  // Level + speed.
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`LEVEL ${s.level} · ${Math.round(s.speedKmh)} km/h`, 780, 54);

  // Lives as hearts.
  ctx.textAlign = 'right';
  ctx.font = '28px "Trebuchet MS", sans-serif';
  let hearts = '';
  for (let i = 0; i < 3; i++) hearts += i < s.lives ? '❤' : '♡';
  ctx.fillStyle = '#ff5a4e';
  ctx.fillText(hearts, w - 34, 56);

  // Farmer-gap bar: how close the farmer is behind the turkey.
  const barX = 34;
  const barY = 92;
  const barW = 300;
  const barH = 14;
  ctx.fillStyle = 'rgba(29,19,11,0.55)';
  roundRect(ctx, barX - 6, barY - 6, barW + 12, barH + 26, 8);
  ctx.fill();
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(barX, barY, barW, barH);
  const frac = Math.max(0, Math.min(1, s.farmerGap / 420));
  ctx.fillStyle = frac > 0.5 ? '#7dc24a' : frac > 0.25 ? '#f2c14e' : '#d23b2e';
  ctx.fillRect(barX, barY, barW * frac, barH);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('FARMER', barX, barY + barH + 15);
  ctx.textAlign = 'right';
  ctx.fillText(s.farmerGap <= 90 ? 'HE IS RIGHT BEHIND YOU!' : 'keep running!', barX + barW, barY + barH + 15);

  // Corn counter.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
  ctx.fillText(`🌽 ${s.corn}`, w - 34, 122);
  if (s.shield) {
    ctx.fillStyle = '#7dc24a';
    ctx.fillText('🪶 SHIELD', w - 34, 152);
  }

  // Bottom hints.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '15px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Space jump ×2 · ↓ slide · Shift sprint · P pause', 20, 706);

  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
