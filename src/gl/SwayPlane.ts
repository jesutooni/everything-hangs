import {
  ClampToEdgeWrapping,
  DataTexture,
  DataUtils,
  HalfFloatType,
  LinearFilter,
  Mesh,
  PlaneGeometry,
  RedFormat,
  ShaderMaterial,
  type Texture,
  Vector2,
  Vector3,
  Vector4,
} from 'three';
import { type SwayMask, spring, sway } from '@/lib/motion';
import { input } from '@/lib/pointer';
import { clamp, soften } from '@/lib/spring';
import type { Plane } from './Plane';
import { swayFragment, swayVertex } from './shaders/sway';

export class SwayPlane implements Plane {
  readonly mesh: Mesh<PlaneGeometry, ShaderMaterial>;
  private readonly x = new Float32Array(sway.springs);
  private readonly v = new Float32Array(sway.springs);
  private readonly pull = new Float32Array(sway.springs);
  private readonly weight = new Float32Array(sway.springs);
  /** Recent spring positions, newest row first. Lower cloth reads older rows. */
  private readonly history: Uint16Array<ArrayBuffer>;
  private readonly springs: DataTexture;
  private readonly touchable: (x: number) => number;
  private time = 0;
  private remainder = 0;
  private push = 0;
  private gust = 0;

  constructor(photo: Texture, private readonly mask: SwayMask, paint?: Texture) {
    const n = sway.springs;
    const lag = sway.lag / spring.step;
    const rows = Math.ceil(lag) + 2;

    this.history = new Uint16Array(n * rows);
    this.springs = new DataTexture(this.history, n, rows, RedFormat, HalfFloatType);
    this.springs.minFilter = this.springs.magFilter = LinearFilter;
    this.springs.wrapS = this.springs.wrapT = ClampToEdgeWrapping;
    this.springs.needsUpdate = true;

    for (let i = 0; i < n; i++) {
      const at = (i + 0.5) / n;
      this.weight[i] = mask.garments.find((g) => at <= g.to)?.weight ?? 1;
    }

    this.touchable = (x) =>
      mask.still.reduce((open, r) => {
        const outside = Math.max(r.from - x, x - r.to) / r.soft;
        return Math.min(open, Math.min(Math.max(outside * 2 - 0.5, 0), 1));
      }, 1);

    this.mesh = new Mesh(
      new PlaneGeometry(1, 1),
      new ShaderMaterial({
        // Solid, but drawn in page order with the see-through planes instead of before them.
        transparent: true,
        premultipliedAlpha: true,
        depthTest: false,
        vertexShader: swayVertex,
        fragmentShader: swayFragment,
        defines: { STILL: mask.still.length, ...(paint && { PAINT: 1 }) },
        uniforms: {
          uPhoto: { value: photo },
          uPaint: { value: paint },
          uSprings: { value: this.springs },
          uCrop: { value: new Vector4(0, 0, 1, 1) },
          uSize: { value: new Vector2(n, rows) },
          uHang: { value: new Vector2(mask.hook, mask.hem) },
          uStill: { value: mask.still.map((r) => new Vector3(r.from, r.to, r.soft)) },
          uEdge: { value: mask.edge },
          uCurve: { value: sway.hang },
          uLag: { value: lag },
          uFraction: { value: 0 },
          uLight: { value: sway.light },
          uAlpha: { value: 1 },
        },
      }),
    );
  }

  setCrop(x: number, y: number, width: number, height: number) {
    this.uniform('uCrop').value.set(x, y, width, height);
  }

  setAlpha(alpha: number) {
    this.uniform('uAlpha').value = alpha;
  }

  update(delta: number, rect: DOMRect) {
    const crop: Vector4 = this.uniform('uCrop').value;
    const inPhoto = (x: number) => crop.x + ((x - rect.left) / rect.width) * crop.z;
    const over = input.active && input.y >= rect.top && input.y <= rect.bottom;
    const x = inPhoto(input.x);
    const lastX = inPhoto(input.lastX);
    const speed = (input.velocityX / rect.width) * crop.z;
    const lower = crop.y + ((input.y - rect.top) / rect.height) * crop.w;
    const reach = over && lower > this.mask.hook ? (0.4 + 0.6 * lower) * Math.max(this.touchable(x), this.touchable(lastX)) : 0;

    this.push = clamp(speed, sway.cursor.maxSpeed) * sway.cursor.strength * reach;
    this.gust = clamp(input.scrollVelocity / innerHeight, sway.scroll.maxSpeed) * sway.scroll.strength;
    this.remainder += delta;
    while (this.remainder >= spring.step) {
      this.step(Math.min(x, lastX), Math.max(x, lastX));
      this.remainder -= spring.step;
    }
    this.uniform('uFraction').value = this.remainder / spring.step;
    this.springs.needsUpdate = true;
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    this.springs.dispose();
  }

  private uniform(name: string) {
    return this.mesh.material.uniforms[name]!;
  }

  private step(from: number, to: number) {
    const { x, v, pull, weight, history, push, gust } = this;
    const n = x.length;
    const dt = spring.step;
    this.time += dt;
    const t = this.time;

    for (let i = 0; i < n; i++) {
      const at = (i + 0.5) / n;
      let force = sway.breeze * (Math.sin(t * 0.9 - at * 7) + 0.6 * Math.sin(t * 1.7 - at * 13 + 2));
      force += gust * (0.7 + 0.5 * Math.sin(at * 23));
      if (push) {
        const away = Math.max(from - at, at - to, 0) / sway.cursor.radius;
        force += push * Math.exp(-away * away);
      }
      const left = x[Math.max(i - 1, 0)]!;
      const right = x[Math.min(i + 1, n - 1)]!;
      pull[i] = (force - spring.stiffness * x[i]! + sway.coupling * (left + right - 2 * x[i]!)) / weight[i]!;
    }
    for (let i = 0; i < n; i++) {
      v[i] = v[i]! + (pull[i]! - (spring.damping / weight[i]!) * v[i]!) * dt;
      x[i] = x[i]! + v[i]! * dt;
    }

    history.copyWithin(n, 0, history.length - n);
    for (let i = 0; i < n; i++) {
      history[i] = DataUtils.toHalfFloat(soften(x[i]!, sway.limit));
    }
  }
}
