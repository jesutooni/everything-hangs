import { MathUtils, PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import { stage } from '@/lib/motion';
import { pin } from './registry';
import type { Silk } from './Silk';

/**
 * One canvas the size of the screen, plus a margin above and below. It sits in the page and is moved
 * to the scroll position each frame, so when the browser scrolls between frames (touch, scrollbar),
 * its photos travel with the text instead of lagging behind.
 */
export class Layer {
  readonly scene = new Scene();
  readonly canvas = document.createElement('canvas');
  private readonly renderer: WebGLRenderer;
  private readonly camera = new PerspectiveCamera();
  private width = 0;
  private height = 0;
  private margin = 0;
  private shown = true;
  private fixed = false;
  silk?: Silk;

  constructor(parent: HTMLElement, onLost: () => void) {
    this.renderer = new WebGLRenderer({ canvas: this.canvas, alpha: true, antialias: true });
    this.canvas.addEventListener('webglcontextlost', onLost);
    parent.append(this.canvas);
  }

  resize(width: number, height: number, margin: number, pixelRatio: number) {
    this.width = width;
    this.height = height + margin * 2;
    this.margin = margin;
    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(this.width, this.height);
    this.silk?.resize(this.width, this.height);
    // At z = 0, one unit is one CSS pixel.
    this.camera.fov = MathUtils.radToDeg(2 * Math.atan(this.height / 2 / stage.distance));
    this.camera.aspect = this.width / this.height;
    this.camera.near = stage.distance / 10;
    this.camera.far = stage.distance * 4;
    this.camera.position.z = stage.distance;
    this.camera.updateProjectionMatrix();
  }

  toScene(rect: DOMRect) {
    return {
      x: rect.left + rect.width / 2 - this.width / 2,
      y: this.height / 2 - this.margin - rect.top - rect.height / 2,
    };
  }

  covers(rect: DOMRect) {
    return rect.bottom > -this.margin && rect.top < this.height - this.margin && rect.right > 0 && rect.left < this.width;
  }

  render(visible: boolean) {
    if (visible !== this.shown) this.canvas.style.visibility = visible ? '' : 'hidden';
    this.shown = visible;
    if (!visible) return;
    // A pinned section stays put while the page scrolls under it, so its canvas has to as well.
    if (pin.active !== this.fixed) this.canvas.style.position = pin.active ? 'fixed' : '';
    this.fixed = pin.active;
    this.canvas.style.transform = `translate3d(0, ${(this.fixed ? 0 : scrollY) - this.margin}px, 0)`;
    this.silk?.render(this.renderer, this.margin);
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.canvas.remove();
    this.silk?.dispose();
    this.renderer.dispose();
    if (!this.renderer.getContext().isContextLost()) this.renderer.forceContextLoss();
  }
}
