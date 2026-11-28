// Gobble's Great Escape — the world Gobble runs through: a painted autumn
// sky, two parallax hill ridges with barns, trees and kitchen chimneys, and
// the dirt road. The palette follows the current stage, farmyard to kitchen.
import { GAME, stageFor } from './config.js';

export class World {
  constructor(rng) {
    this.rng = rng;
    this.scroll = 0;
    this.trees = [];
    for (let i = 0; i < 14; i += 1) {
      this.trees.push({ x: i * 260 + this.rng.range(0, 160), kind: this.rng.pick(['tree', 'barn', 'chimney', 'pumpkin-patch']) });
    }
  }

  update(dt, speed) {
    this.scroll += speed * dt;
  }

  draw(ctx, distance) {
    const stage = stageFor(distance);
    const { width, height, groundY } = GAME;
    // Sky.
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, stage.skyTop);
    sky.addColorStop(1, stage.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, groundY + 2);
    // Low autumn sun.
    ctx.fillStyle = 'rgba(255, 244, 200, 0.9)';
    ctx.beginPath();
    ctx.arc(1050, 120, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 244, 200, 0.35)';
    ctx.beginPath();
    ctx.arc(1050, 120, 78, 0, Math.PI * 2);
    ctx.fill();
    // Drifting clouds.
    ctx.fillStyle = 'rgba(255, 250, 235, 0.85)';
    for (let i = 0; i < 3; i += 1) {
      const cx = ((i * 480 - this.scroll * 0.08) % (width + 320) + width + 320) % (width + 320) - 160;
      const cy = 70 + i * 46;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 64, 18, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 44, cy + 6, 44, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Far hills.
    ctx.fillStyle = stage.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    for (let x = 0; x <= width; x += 80) {
      ctx.lineTo(x, groundY - 90 - Math.sin((x + this.scroll * 0.25) * 0.008) * 34);
    }
    ctx.lineTo(width, groundY);
    ctx.closePath();
    ctx.fill();
    // Near ridge with barns, trees and chimneys.
    ctx.fillStyle = stage.hillNear;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    for (let x = 0; x <= width; x += 80) {
      ctx.lineTo(x, groundY - 34 - Math.sin((x + this.scroll * 0.5) * 0.01) * 16);
    }
    ctx.lineTo(width, groundY);
    ctx.closePath();
    ctx.fill();
    for (const prop of this.trees) {
      const px = ((prop.x - this.scroll * 0.5) % (width + 400) + width + 400) % (width + 400) - 200;
      this.drawProp(ctx, prop.kind, px, groundY - 30);
    }
    // Ground.
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, groundY, width, height - groundY);
    ctx.fillStyle = stage.groundTop;
    ctx.fillRect(0, groundY, width, 10);
    // Road dashes rushing past.
    ctx.fillStyle = 'rgba(255, 235, 200, 0.5)';
    for (let i = 0; i < 8; i += 1) {
      const dx = ((i * 190 - this.scroll) % (width + 190) + width + 190) % (width + 190) - 95;
      ctx.fillRect(dx, groundY + 52, 62, 6);
    }
    // Falling leaves.
    ctx.fillStyle = 'rgba(217, 123, 41, 0.8)';
    for (let i = 0; i < 10; i += 1) {
      const lx = ((i * 173 + this.scroll * 0.35) % (width + 60) + width + 60) % (width + 60) - 30;
      const ly = (i * 97 + this.scroll * 0.12) % 420 + 40;
      ctx.beginPath();
      ctx.ellipse(lx, ly, 6, 3, Math.sin(ly * 0.05) * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawProp(ctx, kind, x, baseY) {
    if (kind === 'tree') {
      ctx.fillStyle = '#6e4520';
      ctx.fillRect(x - 4, baseY - 52, 8, 52);
      ctx.fillStyle = '#c96a1e';
      ctx.beginPath();
      ctx.arc(x, baseY - 66, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8a33d';
      ctx.beginPath();
      ctx.arc(x - 14, baseY - 54, 16, 0, Math.PI * 2);
      ctx.arc(x + 14, baseY - 54, 16, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'barn') {
      ctx.fillStyle = '#8a2f24';
      ctx.beginPath();
      ctx.moveTo(x - 52, baseY);
      ctx.lineTo(x - 52, baseY - 62);
      ctx.lineTo(x, baseY - 88);
      ctx.lineTo(x + 52, baseY - 62);
      ctx.lineTo(x + 52, baseY);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f2e6c9';
      ctx.fillRect(x - 14, baseY - 40, 28, 40);
      ctx.strokeStyle = '#8a2f24';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x - 14, baseY - 40); ctx.lineTo(x + 14, baseY);
      ctx.moveTo(x + 14, baseY - 40); ctx.lineTo(x - 14, baseY);
      ctx.stroke();
    } else if (kind === 'chimney') {
      ctx.fillStyle = '#5c2333';
      ctx.fillRect(x - 12, baseY - 74, 24, 74);
      ctx.fillStyle = 'rgba(240, 235, 220, 0.75)';
      ctx.beginPath();
      ctx.ellipse(x, baseY - 92, 12, 8, 0, 0, Math.PI * 2);
      ctx.ellipse(x + 6, baseY - 106, 9, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#e8722a';
      ctx.beginPath();
      ctx.ellipse(x - 14, baseY - 8, 12, 10, 0, 0, Math.PI * 2);
      ctx.ellipse(x + 12, baseY - 8, 12, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5d8a3c';
      ctx.beginPath();
      ctx.ellipse(x, baseY - 14, 22, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
