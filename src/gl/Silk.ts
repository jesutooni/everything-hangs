import {
  Color,
  HalfFloatType,
  LinearFilter,
  Mesh,
  NoBlending,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderTarget,
  type WebGLRenderer,
} from 'three';
import { silk } from '@/lib/motion';
import { input } from '@/lib/pointer';
import { copyFragment, screenVertex, silkFragment } from './shaders/silk';

export class Silk {
  readonly mesh: Mesh<PlaneGeometry, ShaderMaterial>;
  private readonly target = new WebGLRenderTarget(1, 1, {
    type: HalfFloatType,
    minFilter: LinearFilter,
    magFilter: LinearFilter,
    depthBuffer: false,
  });
  private readonly folds: Mesh<PlaneGeometry, ShaderMaterial>;
  private readonly scene = new Scene();
  private readonly camera = new OrthographicCamera();
  private readonly dent = { x: 0, y: 0, depth: 0 };
  private covered = false;

  constructor(touch: boolean) {
    const css = getComputedStyle(document.documentElement);
    const rgb = (name: string) => {
      const { r, g, b } = new Color(css.getPropertyValue(name)).getRGB({ r: 0, g: 0, b: 0 }, SRGBColorSpace);
      return new Vector3(r, g, b);
    };
    const quad = new PlaneGeometry(1, 1);
    this.folds = new Mesh(
      quad,
      new ShaderMaterial({
        vertexShader: screenVertex,
        fragmentShader: silkFragment,
        blending: NoBlending,
        depthTest: false,
        defines: touch ? {} : { WARP: 1 },
        uniforms: {
          uSize: { value: new Vector2(1, 1) },
          uTop: { value: 0 },
          uScale: { value: silk.scale[touch ? 'touch' : 'desktop'] },
          uTime: { value: 0 },
          uDent: { value: new Vector4(0, 0, silk.dent.radius, 0) },
          uLook: { value: new Vector3(silk.highlight, silk.shadow, silk.tint) },
          uYellow: { value: rgb('--haze-yellow') },
          uPink: { value: rgb('--haze-pink') },
        },
      }),
    );
    this.mesh = new Mesh(
      quad,
      new ShaderMaterial({
        vertexShader: screenVertex,
        fragmentShader: copyFragment,
        transparent: true,
        premultipliedAlpha: true,
        depthTest: false,
        uniforms: { uSilk: { value: this.target.texture }, uFade: { value: 0 } },
      }),
    );
    this.mesh.renderOrder = -1;
    this.mesh.frustumCulled = this.folds.frustumCulled = false;
    this.scene.add(this.folds);
  }

  resize(width: number, height: number) {
    this.target.setSize(Math.ceil(width * silk.resolution), Math.ceil(height * silk.resolution));
    this.folds.material.uniforms.uSize!.value.set(width, height);
  }

  update(delta: number, covered: boolean) {
    this.covered = covered;
    this.mesh.visible = !covered;
    const { dent } = this;
    const ease = 1 - Math.exp(-delta / silk.dent.follow);
    const pressing = input.active && !input.touch;
    if (pressing && dent.depth < 0.01) {
      dent.x = input.x;
      dent.y = input.y + scrollY;
    } else if (pressing) {
      dent.x += (input.x - dent.x) * ease;
      dent.y += (input.y + scrollY - dent.y) * ease;
    }
    dent.depth += ((pressing ? silk.dent.depth : 0) - dent.depth) * ease;

    const { uTime, uDent } = this.folds.material.uniforms;
    uTime!.value += delta * silk.speed;
    uDent!.value.set(dent.x, dent.y, silk.dent.radius, dent.depth);
    const fade = this.mesh.material.uniforms.uFade!;
    fade.value = Math.min(fade.value + delta / silk.fadeIn, 1);
  }

  render(renderer: WebGLRenderer, margin: number) {
    if (this.covered) return;
    this.folds.material.uniforms.uTop!.value = scrollY - margin;
    renderer.setRenderTarget(this.target);
    renderer.render(this.scene, this.camera);
    renderer.setRenderTarget(null);
  }

  dispose() {
    this.target.dispose();
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    this.folds.material.dispose();
  }
}
