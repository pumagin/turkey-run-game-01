// Gobble's Great Escape — Farmer Bram, the chaser. He never leaves the
// screen: his gap behind Gobble shrinks after every stumble and grows back
// while Gobble runs clean. If the gap closes, the run is over.
export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.gap = 110; // pixels behind Gobble's x; 0 means caught.
    this.runCycle = 0;
    this.shoutLeft = 0;
  }

  get x() { return 210 - this.gap - 30; }

  update(dt, speed, cleanRun) {
    this.runCycle += dt * 11;
    if (cleanRun) this.gap = Math.min(120, this.gap + dt * 26);
    else this.gap = Math.max(0, this.gap - dt * 8);
    if (this.shoutLeft > 0) this.shoutLeft -= dt;
  }

  closeIn(amount) {
    this.gap = Math.max(0, this.gap - amount);
    this.shoutLeft = 0.9;
  }

  get caught() { return this.gap <= 0; }

  draw(ctx, groundY) {
    const x = this.x;
    if (x < -90) return;
    const swing = Math.sin(this.runCycle) * 9;
    ctx.save();
    ctx.translate(x, groundY);
    // Legs: blue overalls, running hard.
    ctx.strokeStyle = '#2e4a7a';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -46); ctx.lineTo(-8 + swing, 0);
    ctx.moveTo(0, -46); ctx.lineTo(10 - swing, 0);
    ctx.stroke();
    // Body: red plaid shirt.
    ctx.fillStyle = '#b3271e';
    ctx.beginPath();
    ctx.roundRect(-16, -92, 34, 50, 8);
    ctx.fill();
    ctx.strokeStyle = '#7d1a12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-16, -76); ctx.lineTo(18, -76);
    ctx.moveTo(-16, -60); ctx.lineTo(18, -60);
    ctx.moveTo(0, -92); ctx.lineTo(0, -42);
    ctx.stroke();
    // Arms pumping, one hand reaching forward.
    ctx.strokeStyle = '#b3271e';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(12, -84); ctx.lineTo(30 - swing, -66);
    ctx.moveTo(-12, -84); ctx.lineTo(-26 + swing, -64);
    ctx.stroke();
    // Head and straw hat.
    ctx.fillStyle = '#e8b98a';
    ctx.beginPath();
    ctx.arc(2, -104, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.ellipse(2, -114, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(2, -116, 11, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    // Angry moustache and brows.
    ctx.fillStyle = '#5d3a1e';
    ctx.beginPath();
    ctx.ellipse(2, -98, 9, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5d3a1e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-4, -110); ctx.lineTo(2, -108);
    ctx.moveTo(10, -110); ctx.lineTo(4, -108);
    ctx.stroke();
    if (this.shoutLeft > 0) {
      ctx.fillStyle = '#fff7e6';
      ctx.strokeStyle = '#5d3a1e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(18, -152, 92, 30, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#5d3a1e';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText('Come back!', 26, -132);
    }
    ctx.restore();
  }
}
