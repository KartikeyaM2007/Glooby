export class SmoothCommandQueue {
  constructor({ send, now = () => Date.now(), holds = {} }) {
    this.send = send;
    this.now = now;
    this.holds = {
      idle: 0,
      talking: 300,
      scream: 1100,
      smug: 800,
      confused: 900,
      magnify: 1800,
      chart: 1600,
      notepad: 1400,
      book: 1400,
      star: 1700,
      sleep: 1200,
      santa_hat: 1800,
      wave: 1200,
      ...holds
    };
    this.queue = [];
    this.busyUntil = 0;
    this.active = 'idle';
  }

  enqueue(animation, options = {}) {
    if (!animation) return;
    const normalized = animation === 'excited' ? 'scream' : animation;
    if (options.immediate || normalized === 'talking' || this.now() >= this.busyUntil) {
      this.queue.length = 0;
      this.apply(normalized);
      return;
    }
    const last = this.queue[this.queue.length - 1];
    if (last !== normalized && this.active !== normalized) {
      this.queue.push(normalized);
    }
  }

  tick() {
    if (this.queue.length && this.now() >= this.busyUntil) {
      this.apply(this.queue.shift());
    }
  }

  apply(animation) {
    this.active = animation;
    this.busyUntil = this.now() + (this.holds[animation] ?? 700);
    this.send(animation);
  }
}
