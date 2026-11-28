// Gobble's Great Escape — keyboard and touch controls, normalised into one
// small queue of actions the game loop consumes: jump, slide, pause, restart.
export class InputQueue {
  constructor(canvas) {
    this.actions = [];
    this.onFirstGesture = null;
    this.touchStartY = null;
    this.touchStartX = null;

    window.addEventListener('keydown', (event) => {
      if (event.repeat) return;
      const key = event.key;
      if (key === ' ' || key === 'ArrowUp' || key === 'w' || key === 'W') {
        event.preventDefault();
        this.push('jump');
      } else if (key === 'ArrowDown' || key === 's' || key === 'S') {
        event.preventDefault();
        this.push('slide');
      } else if (key === 'p' || key === 'P' || key === 'Escape') {
        this.push('pause');
      } else if (key === 'r' || key === 'R' || key === 'Enter') {
        this.push('restart');
      } else if (key === 'm' || key === 'M') {
        this.push('mute');
      }
    });

    canvas.addEventListener('pointerdown', (event) => {
      this.touchStartX = event.clientX;
      this.touchStartY = event.clientY;
      this.noteGesture();
    });
    canvas.addEventListener('pointerup', (event) => {
      if (this.touchStartY === null) return;
      const dy = event.clientY - this.touchStartY;
      const dx = event.clientX - this.touchStartX;
      this.touchStartX = null;
      this.touchStartY = null;
      if (dy > 40 && Math.abs(dy) > Math.abs(dx)) this.push('slide');
      else if (dy < -40) this.push('jump');
      else this.push('tap');
    });
  }

  noteGesture() {
    if (this.onFirstGesture) this.onFirstGesture();
  }

  push(action) {
    this.actions.push(action);
    this.noteGesture();
  }

  drain() {
    const out = this.actions;
    this.actions = [];
    return out;
  }
}
