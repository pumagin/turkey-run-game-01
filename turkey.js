// Gobble's Great Escape — Gobble the turkey: running, jumping and sliding.
// Physics live here; drawing is a hand-built vector turkey so the art is
// original and ships as code, not as image files.
import { GAME } from './config.js';

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = 210;
    this.y = GAME.groundY;
    this.vy = 0;
    this.width = 74;
    this.height = 62;
    this.onGround = true;
    this.sliding = false;
    this.slideLeft = 0;
    this.runCycle = 0;
    this.invulnerableLeft = 0;
    this.stumbleLeft = 0;
  }

  get feetY() { return this.y; }
  get topY() { return this.y - (this.sliding ? 34 : this.height); }

  jump() {
    if (!this.onGround) return false;
    this.vy = GAME.jumpVelocity;
    this.onGround = false;
    this.sliding = false;
    return true;
  }

  slide() {
    if (!this.onGround) return false;
    this.sliding = true;
    this.slideLeft = GAME.slideTime;
    return true;
  }

  update(dt) {
    this.runCycle += dt * 14;
    if (this.invulnerableLeft > 0) this.invulnerableLeft -= dt;
    if (this.stumbleLeft > 0) this.stumbleLeft -= dt;
    if (this.sliding) {
      this.slideLeft -= dt;
      if (this.slideLeft <= 0) this.sliding = false;
    }
    if (!this.onGround) {
      this.vy += GAME.gravity * dt;
      this.y += this.vy * dt;
      if (this.y >= GAME.groundY) {
        this.y = GAME.groundY;
        this.vy = 0;
        this.onGround = true;
      }
    }
  }

  stumble() {
    this.invulnerableLeft = 1.4;
    this.stumbleLeft = 0.45;
  }

  get bounds() {
    return {
      x: this.x - 26,
      y: this.topY + 6,
      width: 58,
      height: (this.sliding ? 34 : this.height) - 6,
    };
  }

  draw(ctx) {
    const bob = this.onGround && !this.sliding ? Math.sin(this.runCycle) * 3 : 0;
    const blink = this.invulnerableLeft > 0 && Math.floor(this.invulnerableLeft * 12) % 2 === 0;
    ctx.save();
    ctx.translate(this.x, this.y + bob);
    if (blink) ctx.globalAlpha = 0.35;
    if (this.stumbleLeft > 0) ctx.rotate(-0.25);

    if (this.sliding) {
      this.drawSlidingBody(ctx);
    } else {
      this.drawRunningBody(ctx, bob);
    }
    ctx.restore();
  }

  drawRunningBody(ctx, bob) {
    const legSwing = this.onGround ? Math.sin(this.runCycle) * 10 : 6;
    // Tail feathers: a fan of autumn browns.
    const tailColors = ['#b5541e', '#d97b29', '#e8a33d', '#8a3b12', '#c96a1e'];
    for (let i = 0; i < 5; i += 1) {
      const angle = -0.9 + i * 0.42;
      ctx.save();
      ctx.translate(-26, -46);
      ctx.rotate(angle);
      ctx.fillStyle = tailColors[i];
      ctx.beginPath();
      ctx.ellipse(0, -20, 9, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f2c14e';
      ctx.beginPath();
      ctx.ellipse(0, -38, 4, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Legs.
    ctx.strokeStyle = '#e8a33d';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, -14); ctx.lineTo(-4 + legSwing, 0);
    ctx.moveTo(8, -14); ctx.lineTo(8 - legSwing, 0);
    ctx.stroke();
    // Body.
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath();
    ctx.ellipse(0, -32, 30, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9c6234';
    ctx.beginPath();
    ctx.ellipse(2, -36, 22, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing.
    ctx.fillStyle = '#5d3517';
    ctx.beginPath();
    ctx.ellipse(-6, -30, 16, 10, -0.35 + Math.sin(this.runCycle) * 0.12, 0, Math.PI * 2);
    ctx.fill();
    // Neck and head.
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath();
    ctx.ellipse(26, -52, 9, 18, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c65a3c';
    ctx.beginPath();
    ctx.arc(31, -70, 11, 0, Math.PI * 2);
    ctx.fill();
    // Beak, wattle and eye.
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath();
    ctx.moveTo(40, -72); ctx.lineTo(52, -68); ctx.lineTo(40, -65);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d9381e';
    ctx.beginPath();
    ctx.ellipse(38, -62, 4, 7, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1d1d1d';
    ctx.beginPath();
    ctx.arc(34, -73, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(35, -74, 1, 0, Math.PI * 2);
    ctx.fill();
    void bob;
  }

  drawSlidingBody(ctx) {
    // Low skid: body stretched flat, tail up, feet forward.
    ctx.fillStyle = '#b5541e';
    ctx.beginPath();
    ctx.ellipse(-24, -26, 12, 20, -0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath();
    ctx.ellipse(0, -16, 34, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9c6234';
    ctx.beginPath();
    ctx.ellipse(4, -19, 26, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c65a3c';
    ctx.beginPath();
    ctx.arc(34, -24, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath();
    ctx.moveTo(42, -26); ctx.lineTo(53, -22); ctx.lineTo(42, -19);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1d1d1d';
    ctx.beginPath();
    ctx.arc(37, -27, 2.4, 0, Math.PI * 2);
    ctx.fill();
    // Dust puffs.
    ctx.fillStyle = 'rgba(210, 180, 140, 0.7)';
    ctx.beginPath();
    ctx.arc(-34, -4, 6, 0, Math.PI * 2);
    ctx.arc(-24, -2, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}
