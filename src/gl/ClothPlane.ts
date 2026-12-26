import { Mesh, PlaneGeometry, ShaderMaterial, type Texture, Vector2, Vector4 } from 'three';
import { cloth } from '@/lib/motion';
import { input } from '@/lib/pointer';
import { clamp, Spring, soften } from '@/lib/spring';
import type { Plane } from './Plane';
import { clothFragment, clothVertex } from './shaders/cloth';

export class ClothPlane implements Plane {
  readonly mesh: Mesh<PlaneGeometry, ShaderMaterial>;
  private readonly mid = [this.spring('mid'), this.spring('mid')] as const;
  private readonly hem = [this.spring('hem'), this.spring('hem')] as const;
  private last: { x: number; y: number } | null = null;
  private speed = 0;
  /** Reveal progress, from 0 to 1. Null until enough of the photo is on screen. */
  private reveal: number | null;
  private duration = cloth.reveal.duration;

  constructor(photo: Texture, segments: number, unroll: boolean, private lively = false) {
    this.reveal = unroll ? null : 1;
    this.mesh = new Mesh(
      new PlaneGeometry(1, 1, segments, segments),
      new ShaderMaterial({
        vertexShader: clothVertex,
        fragmentShader: clothFragment,
        transparent: true,
        premultipliedAlpha: true,
        depthTest: false,
        uniforms: {
          uPhoto: { value: photo },
          uCrop: { value: new Vector4(0, 0, 1, 1) },
          uMid: { value: new Vector2() },
          uHem: { value: new Vector2() },
          uRipple: { value: 0 },
          uTime: { value: 0 },
          uHeight: { value: 1 },
          uReveal: { value: unroll ? 0 : 1 },
          uAlpha: { value: 1 },
          uLight: { value: cloth.light },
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

  setPhoto(photo: Texture) {
    this.uniform('uPhoto').value = photo;
  }

  setLively(lively: boolean) {
    this.lively = lively;
  }

  unrollAgain(duration: number) {
    this.reveal = 0;
    this.duration = duration;
    this.uniform('uReveal').value = 0;
  }

  update(delta: number, rect: DOMRect) {
    const { height } = rect;
    // Measured from the middle of the top edge, so that growing alone doesn't count as moving sideways.
    const x0 = rect.left + rect.width / 2;
    const dx = this.last ? x0 - this.last.x : 0;
    const dy = this.last ? rect.top - this.last.y : 0;
    this.last = { x: x0, y: rect.top };

    const inside = input.x > rect.left && input.x < rect.right && input.y > rect.top && input.y < rect.bottom;
    const push = this.lively && input.active && inside ? input.velocityX * cloth.touch : 0;

    const limit = [cloth.limit.x * height, cloth.limit.y * height] as const;
    for (const part of ['mid', 'hem'] as const) {
      const [x, y] = this[part];
      const share = part === 'mid' ? 0.4 : 1;
      this.drag(x, dx * cloth[part].gain, limit[0] * share, delta, push * share);
      this.drag(y, -dy * cloth[part].gain, limit[1] * share, delta);
      this.uniform(part === 'mid' ? 'uMid' : 'uHem').value.set(
        soften(x.x, limit[0] * share),
        soften(y.x, limit[1] * share),
      );
    }

    const speed = Math.min(Math.hypot(dx, dy) / delta / cloth.ripple.speed, 1);
    const ease = 1 - Math.exp(-delta / (speed > this.speed ? 0.08 : cloth.ripple.fade));
    this.speed += (speed - this.speed) * ease;
    this.uniform('uRipple').value = this.speed * Math.min(cloth.ripple.height * height, cloth.ripple.max);
    this.uniform('uTime').value += delta;
    this.uniform('uHeight').value = height;

    this.unroll(delta, rect);
  }

  pause() {
    this.last = null;
    this.speed = 0;
    for (const s of [...this.mid, ...this.hem]) s.x = s.v = 0;
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }

  private unroll(delta: number, { top, bottom, height }: DOMRect) {
    if (this.reveal === 1) return;
    if (this.reveal === null) {
      // Its top has already gone past, so unrolling would only leave a hole.
      if (top < 0) {
        this.reveal = this.uniform('uReveal').value = 1;
        return;
      }
      const seen = Math.min(bottom, innerHeight) - Math.max(top, 0);
      if (seen < Math.min(height, innerHeight) * cloth.reveal.at) return;
      this.reveal = 0;
    }
    const hurry = top < 0 ? 4 : 1;
    this.reveal = Math.min(this.reveal + (delta * hurry) / this.duration, 1);
    this.uniform('uReveal').value = 1 - (1 - this.reveal) ** 3;
  }

  private drag(spring: Spring, distance: number, limit: number, delta: number, push = 0) {
    spring.x = clamp(spring.x - distance, limit * 2);
    spring.update(delta, push);
  }

  private spring(part: 'mid' | 'hem') {
    return new Spring(cloth[part].stiffness, cloth[part].damping);
  }

  private uniform(name: string) {
    return this.mesh.material.uniforms[name]!;
  }
}
