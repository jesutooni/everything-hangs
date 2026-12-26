import { BufferAttribute, DoubleSide, Mesh, PlaneGeometry, ShaderMaterial, type Texture, Vector4 } from 'three';
import { type Fabric, spring, swatches } from '@/lib/motion';
import { distanceToPointer, input } from '@/lib/pointer';
import { clamp, soften } from '@/lib/spring';
import type { Plane } from './Plane';
import { held } from './registry';
import { swatchFragment, swatchVertex } from './shaders/swatch';

interface Thread {
  a: number;
  b: number;
  length: number;
  stiffness: number;
}

/**
 * A piece of cloth hanging from its top edge: a net of points joined by threads.
 * Lengths are fractions of its height, with y up and z towards the visitor.
 */
export class SwatchPlane implements Plane {
  readonly mesh: Mesh<PlaneGeometry, ShaderMaterial>;
  private readonly columns: number;
  private readonly rows: number;
  private readonly now: Float32Array;
  private readonly before: Float32Array;
  private threads: Thread[] = [];
  private aspect = 0;
  private time = Math.random() * 100;
  private remainder = 0;
  private grip: { point: number; x: number; y: number } | null = null;

  constructor(
    photo: Texture,
    private readonly fabric: Fabric,
    private readonly img: HTMLImageElement,
    { columns, rows }: { columns: number; rows: number },
  ) {
    this.columns = columns;
    this.rows = rows;
    this.now = new Float32Array(columns * rows * 3);
    this.before = new Float32Array(columns * rows * 3);
    this.mesh = new Mesh(
      new PlaneGeometry(1, 1, columns - 1, rows - 1),
      new ShaderMaterial({
        vertexShader: swatchVertex,
        fragmentShader: swatchFragment,
        side: DoubleSide,
        transparent: true,
        premultipliedAlpha: true,
        // Lets thick cloth cover itself where it folds over. Sheer cloth shows both layers.
        depthTest: fabric.opacity === 1,
        depthWrite: fabric.opacity === 1,
        uniforms: {
          uPhoto: { value: photo },
          uCrop: { value: new Vector4(0, 0, 1, 1) },
          uAlpha: { value: 1 },
          uShade: { value: fabric.shade },
          uSheen: { value: fabric.sheen },
          uOpacity: { value: fabric.opacity },
        },
      }),
    );
  }

  setCrop(x: number, y: number, width: number, height: number) {
    this.mesh.material.uniforms.uCrop!.value.set(x, y, width, height);
  }

  setAlpha(alpha: number) {
    this.mesh.material.uniforms.uAlpha!.value = alpha;
  }

  update(delta: number, rect: DOMRect) {
    const aspect = rect.width / rect.height;
    if (Math.abs(aspect - this.aspect) > 0.001) this.hang(aspect);
    this.hold(rect);
    this.remainder += delta;
    while (this.remainder >= spring.step) {
      this.step(rect);
      this.remainder -= spring.step;
    }
    this.draw(rect);
  }

  pause() {
    this.before.set(this.now);
    this.grip = null;
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }

  private hang(aspect: number) {
    const { columns, rows, now, before } = this;
    const { folds, depth, stiffness } = this.fabric;
    this.aspect = aspect;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < columns; c++) {
        const i = (r * columns + c) * 3;
        const across = c / (columns - 1);
        now[i] = (across - 0.5) * aspect;
        now[i + 1] = 0.5 - r / (rows - 1);
        now[i + 2] = depth * Math.sin(across * folds * Math.PI * 2);
      }
    }
    before.set(now);

    this.threads = [];
    const join = (a: number, b: number, strength: number) => {
      const [i, j] = [a * 3, b * 3];
      const length = Math.hypot(now[i]! - now[j]!, now[i + 1]! - now[j + 1]!, now[i + 2]! - now[j + 2]!);
      this.threads.push({ a, b, length, stiffness: strength });
    };
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < columns; c++) {
        const p = r * columns + c;
        const right = c + 1 < columns;
        const below = r + 1 < rows;
        if (below) join(p, p + columns, 1);
        if (right) join(p, p + 1, 1);
        if (right && below) {
          join(p, p + columns + 1, 0.3);
          join(p + 1, p + columns, 0.3);
        }
        // Reaching past a neighbour is what resists bending.
        if (c + 3 < columns) join(p, p + 3, stiffness);
        if (r + 3 < rows) join(p, p + columns * 3, stiffness);
      }
    }
  }

  private hold(rect: DOMRect) {
    if (held.img !== this.img || !input.active) {
      this.grip = null;
      return;
    }
    const x = (input.x - rect.left - rect.width / 2) / rect.height;
    const y = (rect.top + rect.height / 2 - input.y) / rect.height;
    if (!this.grip) {
      let nearest = Infinity;
      let point = this.columns;
      for (let p = this.columns; p < this.columns * this.rows; p++) {
        const away = Math.hypot(this.now[p * 3]! - x, this.now[p * 3 + 1]! - y);
        if (away < nearest) [nearest, point] = [away, p];
      }
      this.grip = { point, x, y };
    }
    const { grip } = this;
    const dx = x - grip.x;
    const dy = y - grip.y;
    const far = Math.hypot(dx, dy);
    const eased = far ? soften(far, swatches.reach) / far : 0;
    const i = grip.point * 3;
    const target = [grip.x + dx * eased, grip.y + dy * eased, 0.05];
    for (let k = 0; k < 3; k++) {
      this.before[i + k] = this.now[i + k]!;
      this.now[i + k] = this.now[i + k]! + (target[k]! - this.now[i + k]!) * 0.35;
    }
  }

  private step(rect: DOMRect) {
    const { now, before, columns, rows, fabric, threads } = this;
    const { cursor } = swatches;
    const dt = spring.step;
    this.time += dt;
    const keep = Math.exp(-fabric.drag * dt);
    const near = input.active && !this.grip && input.x > rect.left - rect.width && input.x < rect.right + rect.width
      && input.y > rect.top - rect.height * 0.3 && input.y < rect.bottom + rect.height * 0.3;
    const speedX = near ? clamp(input.velocityX / rect.height, cursor.maxSpeed) : 0;
    const speedY = near ? clamp(input.velocityY / rect.height, cursor.maxSpeed) : 0;
    const speed = Math.hypot(speedX, speedY);
    const gust = (clamp(input.scrollVelocity / innerHeight, 3) * swatches.scroll) / fabric.weight;
    const held = this.grip?.point;

    for (let p = columns; p < columns * rows; p++) {
      if (p === held) continue;
      const i = p * 3;
      const x = now[i]!;
      const y = now[i + 1]!;
      const z = now[i + 2]!;
      const low = 0.5 - y;
      let ax = fabric.breeze * 0.25 * Math.sin(this.time * 0.8 + y * 3) * low;
      let ay = -fabric.gravity;
      let az = fabric.breeze * (Math.sin(this.time * 1.1 + x * 5 + y * 4) + 0.5 * Math.sin(this.time * 2.3 - x * 9)) * low;
      az += gust * (1 + Math.sin(x * 11 + y * 3)) * low;
      ax += gust * 0.35 * Math.sin(y * 5 + 1) * low;
      if (speed > 0.02) {
        const away = distanceToPointer(rect.left + rect.width / 2 + x * rect.height, rect.top + low * rect.height) / rect.height / cursor.radius;
        if (away < 2.5) {
          const force = Math.exp(-away * away) / fabric.weight;
          ax += speedX * cursor.push * force;
          ay -= speedY * cursor.push * 0.4 * force;
          az -= speed * cursor.press * force;
        }
      }
      now[i] = x + (x - before[i]!) * keep + ax * dt * dt;
      now[i + 1] = y + (y - before[i + 1]!) * keep + ay * dt * dt;
      now[i + 2] = z + (z - before[i + 2]!) * keep + az * dt * dt;
      before[i] = x;
      before[i + 1] = y;
      before[i + 2] = z;
    }

    const fixed = (p: number) => p < columns || p === held;
    for (let pass = 0; pass < swatches.passes; pass++) {
      for (const { a, b, length, stiffness } of threads) {
        const still = fixed(a);
        const stillB = fixed(b);
        if (still && stillB) continue;
        const i = a * 3;
        const j = b * 3;
        const dx = now[j]! - now[i]!;
        const dy = now[j + 1]! - now[i + 1]!;
        const dz = now[j + 2]! - now[i + 2]!;
        const far = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
        const pull = ((far - length) / far) * stiffness;
        const shareA = still ? 0 : stillB ? 1 : 0.5;
        const shareB = stillB ? 0 : still ? 1 : 0.5;
        now[i] = now[i]! + dx * pull * shareA;
        now[i + 1] = now[i + 1]! + dy * pull * shareA;
        now[i + 2] = now[i + 2]! + dz * pull * shareA;
        now[j] = now[j]! - dx * pull * shareB;
        now[j + 1] = now[j + 1]! - dy * pull * shareB;
        now[j + 2] = now[j + 2]! - dz * pull * shareB;
      }
    }
  }

  private draw(rect: DOMRect) {
    const { now, columns, rows, aspect } = this;
    const position = this.mesh.geometry.getAttribute('position') as BufferAttribute;
    const normal = this.mesh.geometry.getAttribute('normal') as BufferAttribute;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < columns; c++) {
        const p = r * columns + c;
        const i = p * 3;
        // The stage scales the mesh to the photo's size, but leaves depth in pixels.
        position.setXYZ(p, now[i]! / aspect, now[i + 1]!, now[i + 2]! * rect.height);
        const left = (c ? p - 1 : p) * 3;
        const right = (c + 1 < columns ? p + 1 : p) * 3;
        const above = (r ? p - columns : p) * 3;
        const below = (r + 1 < rows ? p + columns : p) * 3;
        const ux = now[right]! - now[left]!;
        const uy = now[right + 1]! - now[left + 1]!;
        const uz = now[right + 2]! - now[left + 2]!;
        const vx = now[above]! - now[below]!;
        const vy = now[above + 1]! - now[below + 1]!;
        const vz = now[above + 2]! - now[below + 2]!;
        const nx = uy * vz - uz * vy;
        const ny = uz * vx - ux * vz;
        const nz = ux * vy - uy * vx;
        const length = Math.hypot(nx, ny, nz) || 1;
        normal.setXYZ(p, nx / length, ny / length, nz / length);
      }
    }
    position.needsUpdate = normal.needsUpdate = true;
  }
}
