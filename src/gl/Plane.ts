import type { Mesh } from 'three';

export interface Plane {
  readonly mesh: Mesh;
  setCrop(x: number, y: number, width: number, height: number): void;
  update(delta: number, rect: DOMRect): void;
  setAlpha(alpha: number): void;
  pause?(): void;
  dispose(): void;
}
