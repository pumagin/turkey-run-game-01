// Gobble's Great Escape — everything Gobble must dodge or grab: hay bales,
// fences, ovens, swinging carving knives, rolling pumpkins, corn cobs and
// the rare golden feather. Spawning scales with distance so the run gets
// harder from the farmyard to the kitchen.
import { GAME, OBSTACLE_KINDS } from './config.js';

const SPAWN_TABLE = [
  { kind: 'hay', weight: 3 },
  { kind: 'fence', weight: 2 },
  { kind: 'pumpkin', weight: 2 },
  { kind: 'knife', weight: 2 },
  { kind: 'oven', weight: 1 },
];

export class ObstacleField {
  constructor(rng) {
    this.rng = rng;
    this.items = [];
    this.nextSpawnX = 900;
    this.swingTime = 0;
  }

  reset() {
    this.items = [];
    this.nextSpawnX = 950;
    this.swingTime = 0;
  }

  pickKind(distance) {
    const table = SPAWN_TABLE.filter((row) => row.kind !== 'oven' || distance > 900);
    let total = 0;
    for (const row of table) total += row.weight;
    let roll = this.rng.next() * total;
    for (const row of table) {
      roll -= row.weight;
      if (roll <= 0) return row.kind;
    }
    return 'hay';
  }

  update(dt, speed, distance) {
    this.swingTime += dt;
    const gapMin = Math.max(300, 560 - distance * 0.08);
    const gapMax = gapMin + 420;
    for (const item of this.items) item.x -= speed * dt;
    this.items = this.items.filter((item) => item.x > -160);
    this.nextSpawnX -= speed * dt;
    if (this.nextSpawnX <= 0) {
      const kind = this.pickKind(distance);
      const def = OBSTACLE_KINDS[kind];
      this.items.push({
        type: 'obstacle', kind,
        x: 1280 + this.rng.range(40, 180),
        width: def.width, height: def.height,
        passed: false, hit: false,
      });
      // Corn trails reward clean jumping: a little arc over low obstacles.
      if (kind === 'hay' || kind === 'fence') {
        const baseX = 1280 + this.rng.range(60, 160);
        for (let i = 0; i < 3; i += 1) {
          this.items.push({
            type: 'corn', kind: 'corn',
            x: baseX + i * 44, width: 30, height: 34,
            y: GAME.groundY - 96 - Math.abs(i - 1) * 34,
            taken: false,
          });
        }
      } else if (this.rng.next() < 0.3) {
        this.items.push({
          type: 'corn', kind: 'corn',
          x: 1280 + this.rng.range(80, 220), width: 30, height: 34,
          y: GAME.groundY - 60, taken: false,
        });
      }
      if (this.rng.next() < 0.08) {
        this.items.push({
          type: 'feather', kind: 'feather',
          x: 1280 + this.rng.range(100, 260), width: 30, height: 30,
          y: GAME.groundY - 190, taken: false,
        });
      }
      this.nextSpawnX = this.rng.range(gapMin, gapMax);
    }
    for (const item of this.items) {
      if (item.type === 'obstacle' && item.kind === 'pumpkin') {
        item.roll = (item.roll ?? 0) + dt * speed * 0.05;
      }
    }
  }

  hitTest(turkeyBounds) {
    for (const item of this.items) {
      if (item.type !== 'obstacle' || item.hit) continue;
      const top = item.kind === 'knife'
        ? GAME.groundY - 190
        : GAME.groundY - item.height;
      const box = { x: item.x - item.width / 2, y: top, width: item.width, height: item.height };
      if (item.kind === 'knife') {
        // The blade hangs from above and ends well over a running or
        // sliding turkey's head: jumping into it is what gets you cut.
        box.y = GAME.groundY - 170;
        box.height = 76;
      }
      const overlap = turkeyBounds.x < box.x + box.width
        && turkeyBounds.x + turkeyBounds.width > box.x
        && turkeyBounds.y < box.y + box.height
        && turkeyBounds.y + turkeyBounds.height > box.y;
      if (overlap) { item.hit = true; return item; }
    }
    return null;
  }

  collectTest(turkeyBounds) {
    const got = [];
    for (const item of this.items) {
      if (item.type === 'obstacle' || item.taken) continue;
      const box = { x: item.x - 15, y: item.y - 17, width: 30, height: 34 };
      const overlap = turkeyBounds.x < box.x + box.width
        && turkeyBounds.x + turkeyBounds.width > box.x
        && turkeyBounds.y < box.y + box.height
        && turkeyBounds.y + turkeyBounds.height > box.y;
      if (overlap) { item.taken = true; got.push(item); }
    }
    this.items = this.items.filter((item) => !item.taken);
    return got;
  }

  draw(ctx) {
    for (const item of this.items) {
      if (item.type === 'corn') this.drawCorn(ctx, item);
      else if (item.type === 'feather') this.drawFeather(ctx, item);
      else this.drawObstacle(ctx, item);
    }
  }

  drawCorn(ctx, item) {
    const bob = Math.sin(this.swingTime * 4 + item.x * 0.02) * 3;
    ctx.save();
    ctx.translate(item.x, item.y + bob);
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d99a26';
    for (let r = -1; r <= 1; r += 1) {
      ctx.beginPath();
      ctx.ellipse(r * 5, 0, 2, 11, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#7fb069';
    ctx.beginPath();
    ctx.ellipse(-8, 10, 7, 4, -0.5, 0, Math.PI * 2);
    ctx.ellipse(8, 10, 7, 4, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawFeather(ctx, item) {
    const bob = Math.sin(this.swingTime * 5 + item.x * 0.03) * 4;
    ctx.save();
    ctx.translate(item.x, item.y + bob);
    ctx.rotate(Math.sin(this.swingTime * 2) * 0.2);
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 14, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.ellipse(0, -2, 4, 9, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawObstacle(ctx, item) {
    const x = item.x;
    const ground = GAME.groundY;
    if (item.kind === 'hay') {
      ctx.fillStyle = '#d9a441';
      ctx.beginPath();
      ctx.ellipse(x, ground - 30, 34, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#a87c1e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(x, ground - 30, 22, 19, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - 28, ground - 42); ctx.lineTo(x - 12, ground - 18);
      ctx.moveTo(x + 8, ground - 48); ctx.lineTo(x + 26, ground - 22);
      ctx.stroke();
    } else if (item.kind === 'fence') {
      ctx.fillStyle = '#8a5a2b';
      ctx.fillRect(x - 22, ground - 84, 10, 84);
      ctx.fillRect(x + 12, ground - 84, 10, 84);
      ctx.fillRect(x - 26, ground - 78, 52, 9);
      ctx.fillRect(x - 26, ground - 46, 52, 9);
      ctx.fillStyle = '#6e4520';
      ctx.fillRect(x - 26, ground - 78, 52, 3);
    } else if (item.kind === 'oven') {
      ctx.fillStyle = '#3d3d3d';
      ctx.beginPath();
      ctx.roundRect(x - 48, ground - 128, 96, 128, 8);
      ctx.fill();
      ctx.fillStyle = '#e8e0d0';
      ctx.beginPath();
      ctx.roundRect(x - 38, ground - 112, 76, 56, 6);
      ctx.fill();
      ctx.fillStyle = '#ff9d2e';
      ctx.beginPath();
      ctx.roundRect(x - 30, ground - 104, 60, 40, 4);
      ctx.fill();
      ctx.fillStyle = '#7a2e00';
      ctx.beginPath();
      ctx.arc(x, ground - 84, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3d3d3d';
      ctx.beginPath();
      ctx.roundRect(x - 38, ground - 44, 76, 26, 4);
      ctx.fill();
      ctx.fillStyle = '#f2c14e';
      ctx.beginPath();
      ctx.arc(x - 24, ground - 31, 4, 0, Math.PI * 2);
      ctx.arc(x, ground - 31, 4, 0, Math.PI * 2);
      ctx.arc(x + 24, ground - 31, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (item.kind === 'knife') {
      const swing = Math.sin(this.swingTime * 2.4 + item.x * 0.01) * 0.35;
      ctx.save();
      ctx.translate(x, ground - 190);
      ctx.rotate(swing);
      ctx.strokeStyle = '#5d3a1e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, -60); ctx.lineTo(0, 0);
      ctx.stroke();
      ctx.fillStyle = '#8a5a2b';
      ctx.beginPath();
      ctx.roundRect(-7, -6, 14, 26, 4);
      ctx.fill();
      ctx.fillStyle = '#cfd6dd';
      ctx.beginPath();
      ctx.moveTo(-9, 20);
      ctx.lineTo(9, 20);
      ctx.lineTo(2, 96);
      ctx.lineTo(-2, 96);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#9aa5ad';
      ctx.beginPath();
      ctx.moveTo(-9, 20); ctx.lineTo(9, 20); ctx.lineTo(2, 60); ctx.lineTo(-2, 60);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else if (item.kind === 'pumpkin') {
      ctx.save();
      ctx.translate(x, ground - 26);
      ctx.rotate(item.roll ?? 0);
      ctx.fillStyle = '#e8722a';
      ctx.beginPath();
      ctx.ellipse(0, 0, 29, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b5541e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, 15, 26, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#5d8a3c';
      ctx.fillRect(-4, -32, 8, 10);
      ctx.restore();
    }
  }
}
