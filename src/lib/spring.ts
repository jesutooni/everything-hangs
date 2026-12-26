import { spring } from './motion';

export class Spring {
  x = 0;
  v = 0;

  constructor(
    private readonly stiffness = spring.stiffness,
    private readonly damping = spring.damping,
  ) {}

  update(delta: number, force = 0) {
    const steps = Math.ceil(delta / spring.step);
    const dt = delta / steps;
    for (let i = 0; i < steps; i++) {
      this.v += (-this.stiffness * this.x - this.damping * this.v + force) * dt;
      this.x += this.v * dt;
    }
  }

  get resting() {
    return Math.abs(this.x) < 0.01 && Math.abs(this.v) < 0.01;
  }
}

export const soften = (value: number, limit: number) => (limit ? limit * Math.tanh(value / limit) : 0);

export const clamp = (value: number, limit: number) => Math.min(Math.max(value, -limit), limit);
