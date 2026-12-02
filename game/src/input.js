// Keyboard + mouse input, in stage coordinates. The canvas is letterboxed, so
// mouse positions are mapped through the same scale the renderer uses.
// Edge-triggered keys (Enter, R, P, M) are consumed once per press.
export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.pressed = new Set();
    this.mouse = { x: 0, y: 0, down: false, movedAt: -1e9, active: false };
    this.scale = 1;
    this.offsetX = 0;
    this.offsetY = 0;

    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
      if (!e.repeat) this.pressed.add(e.code);
      this.keys.add(e.code);
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => {
      this.keys.clear();
      this.mouse.down = false;
    });

    canvas.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouse.x = (e.clientX - r.left - this.offsetX) / this.scale;
      this.mouse.y = (e.clientY - r.top - this.offsetY) / this.scale;
      this.mouse.movedAt = performance.now() / 1000;
      this.mouse.active = true;
    });
    canvas.addEventListener('pointerdown', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouse.x = (e.clientX - r.left - this.offsetX) / this.scale;
      this.mouse.y = (e.clientY - r.top - this.offsetY) / this.scale;
      this.mouse.down = true;
      this.mouse.movedAt = performance.now() / 1000;
      this.mouse.active = true;
    });
    window.addEventListener('pointerup', () => {
      this.mouse.down = false;
    });
  }

  // Called by the renderer each frame so mouse mapping matches the letterbox.
  setViewport(scale, offsetX, offsetY) {
    this.scale = scale;
    this.offsetX = offsetX;
    this.offsetY = offsetY;
  }

  wasPressed(code) {
    return this.pressed.has(code);
  }

  endFrame() {
    this.pressed.clear();
  }

  // -1 / 0 / 1 on each axis from arrows or WASD.
  axis() {
    const k = this.keys;
    const x = (k.has('ArrowRight') || k.has('KeyD') ? 1 : 0) - (k.has('ArrowLeft') || k.has('KeyA') ? 1 : 0);
    const y = (k.has('ArrowDown') || k.has('KeyS') ? 1 : 0) - (k.has('ArrowUp') || k.has('KeyW') ? 1 : 0);
    return { x, y };
  }

  get anyKey() {
    return this.keys.size > 0;
  }
}
