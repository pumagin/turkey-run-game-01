// Gobble's Great Escape — everything drawn on top of the world: the HUD
// (score, distance, lives, stage, farmer-danger bar) and the three screens
// (title, caught, escaped), plus the stage-change banner.
import { GAME, stageFor } from './config.js';

export function drawHud(ctx, state) {
  const { width } = GAME;
  // Top bar.
  ctx.fillStyle = 'rgba(43, 26, 18, 0.72)';
  ctx.beginPath();
  ctx.roundRect(16, 14, width - 32, 64, 14);
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE  ${state.score}`, 34, 42);
  ctx.font = '20px Georgia, serif';
  ctx.fillText(`${Math.floor(state.distance)} m  ·  ${stageFor(state.distance).name}`, 34, 66);
  // Lives as hearts.
  for (let i = 0; i < GAME.startLives; i += 1) {
    drawHeart(ctx, width - 60 - i * 44, 46, i < state.lives ? '#e8452c' : 'rgba(255,255,255,0.25)');
  }
  // Farmer-danger bar: how close Bram is.
  const danger = 1 - state.farmerGap / 120;
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.roundRect(width / 2 - 130, 24, 260, 14, 7);
  ctx.fill();
  ctx.fillStyle = danger > 0.66 ? '#e8452c' : danger > 0.33 ? '#f2a541' : '#7fb069';
  ctx.beginPath();
  ctx.roundRect(width / 2 - 130, 24, 260 * danger, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('FARMER', width / 2, 58);
  ctx.textAlign = 'left';
  // Corn count.
  ctx.font = '20px Georgia, serif';
  ctx.fillText(`🌽 ${state.corn}`, width - 260, 66);
}

export function drawHeart(ctx, x, y, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.bezierCurveTo(-14, -4, -8, -14, 0, -6);
  ctx.bezierCurveTo(8, -14, 14, -4, 0, 8);
  ctx.fill();
  ctx.restore();
}

export function drawBanner(ctx, text, alpha) {
  if (!text) return;
  const { width } = GAME;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(43, 26, 18, 0.85)';
  ctx.beginPath();
  ctx.roundRect(width / 2 - 320, 120, 640, 56, 14);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, width / 2, 156);
  ctx.restore();
  ctx.textAlign = 'left';
}

function panel(ctx, title, lines, accent) {
  const { width, height } = GAME;
  ctx.fillStyle = 'rgba(30, 16, 10, 0.55)';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#fff7e6';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(width / 2 - 330, height / 2 - 210, 660, 420, 22);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#5d3a1e';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, width / 2, height / 2 - 138);
  ctx.font = '21px Georgia, serif';
  ctx.fillStyle = '#7a4a21';
  lines.forEach((line, i) => {
    ctx.fillText(line, width / 2, height / 2 - 88 + i * 34);
  });
  ctx.textAlign = 'left';
}

export function drawTitle(ctx) {
  const { width, height } = GAME;
  ctx.fillStyle = 'rgba(30, 16, 10, 0.45)';
  ctx.fillRect(0, 0, width, height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText("GOBBLE'S GREAT ESCAPE", width / 2, 150);
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillStyle = '#ffd98a';
  ctx.fillText('Thanksgiving is coming. Gobble the turkey is NOT on the menu.', width / 2, 196);
  ctx.fillStyle = '#fff7e6';
  ctx.beginPath();
  ctx.roundRect(width / 2 - 330, 240, 660, 210, 18);
  ctx.fill();
  ctx.fillStyle = '#5d3a1e';
  ctx.font = '22px Georgia, serif';
  ctx.fillText('Outrun Farmer Bram through the farmyard,', width / 2, 282);
  ctx.fillText('the old barn and the kitchen — 2000 m to freedom!', width / 2, 314);
  ctx.fillText('SPACE / ↑ / TAP — jump      ↓ / SWIPE DOWN — slide', width / 2, 362);
  ctx.fillText('Grab corn 🌽 for points. Dodge ovens, knives & pumpkins.', width / 2, 394);
  ctx.fillText('Three stumbles and the farmer catches you!', width / 2, 424);
  ctx.fillStyle = '#b3271e';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('▶  PRESS SPACE OR TAP TO RUN', width / 2, 520);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#ffe9b8';
  ctx.fillText('P pause · M mute · R restart', width / 2, 560);
  ctx.textAlign = 'left';
}

export function drawCaught(ctx, state) {
  panel(ctx, 'CAUGHT!', [
    'Farmer Bram grabbed Gobble by the tail feathers…',
    `You ran ${Math.floor(state.distance)} m and scored ${state.score}.`,
    `Best escape so far: ${state.best} points.`,
    '',
    '▶  PRESS R OR TAP TO RUN AGAIN',
  ], '#b3271e');
}

export function drawEscaped(ctx, state) {
  panel(ctx, 'ESCAPED! 🦃', [
    'Gobble slipped past the oven, out the kitchen door,',
    'and into the wild woods — free for another year!',
    `Final score: ${state.score}  ·  Corn eaten: ${state.corn}`,
    `Best escape so far: ${state.best} points.`,
    '▶  PRESS R OR TAP TO RUN AGAIN',
  ], '#5d8a3c');
}

export function drawPaused(ctx) {
  const { width, height } = GAME;
  ctx.fillStyle = 'rgba(30, 16, 10, 0.6)';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 48px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', width / 2, height / 2);
  ctx.font = '22px Georgia, serif';
  ctx.fillText('Press P or tap to keep running', width / 2, height / 2 + 44);
  ctx.textAlign = 'left';
}
