import { ImageBitmapLoader, LinearMipmapLinearFilter, NoColorSpace, Texture, TextureLoader } from 'three';
import { onFrameEnd } from '@/lib/frame';
import { cloth, flight, stage, swatches, swayMasks } from '@/lib/motion';
import { transition } from '@/lib/transition';
import { ClothPlane } from './ClothPlane';
import { Layer } from './Layer';
import type { Plane } from './Plane';
import { registry, type StagePhoto } from './registry';
import { Silk } from './Silk';
import { SwatchPlane } from './SwatchPlane';
import { SwayPlane } from './SwayPlane';

type LayerName = StagePhoto['layer'];

interface Point {
  x: number;
  y: number;
}

interface Item {
  photo: StagePhoto;
  layer: Layer;
  plane?: Plane;
  texture?: Texture;
  paint?: Texture;
  /** A larger file, waiting for the photo to stop moving. */
  upgrade?: Texture;
  rect?: DOMRect;
  position: Point;
  width: number;
  height: number;
  flight?: { from: DOMRect; position: Point; time: number };
  /** Seconds a photo stays after being hidden, while its replacement unrolls over it. */
  linger: number;
  order: number;
  shown: boolean;
  gone: boolean;
}

const CARRIED = 1e6;

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

export class Stage {
  private readonly items = new Map<StagePhoto, Item>();
  private readonly layers: Partial<Record<LayerName, Layer>> = {};
  private readonly touch = matchMedia('(pointer: coarse)').matches;
  private readonly near: IntersectionObserver;
  private readonly stop: (() => void)[];
  private width = 0;
  private height = 0;
  private changed = true;
  /** Opacity of every photo except the one being carried. */
  private others = 1;
  private top = 0;
  private readonly seen = new Set<string>();

  constructor(private readonly parents: Record<LayerName, HTMLElement>, private readonly onLost: () => void) {
    this.near = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          const item = [...this.items.values()].find(({ photo }) => photo.img === target);
          if (isIntersecting && item) {
            this.near.unobserve(target);
            this.load(item).catch((error) => {
              if (!item.gone) console.warn(`Could not load the "${item.photo.name}" texture, keeping the photo.`, error);
            });
          }
        }
      },
      { rootMargin: `${stage.preload * 100}% 0px` },
    );
    // Creating it now surfaces a missing WebGL before any photo is touched.
    const back = this.layer('back');
    back.silk = new Silk(this.touch);
    back.scene.add(back.silk.mesh);
    this.stop = [
      registry.subscribe(() => {
        this.changed = true;
      }),
      onFrameEnd({ frame: (delta) => this.frame(delta) }),
    ];
    transition.canFly = ({ slug, place }) =>
      [...this.items.values()].some(
        ({ photo, plane }) => photo.slug === slug && photo.place === place && !photo.hidden && plane?.mesh.visible,
      );
  }

  dispose() {
    transition.canFly = null;
    if (transition.busy) transition.land();
    for (const stop of this.stop) stop();
    this.near.disconnect();
    for (const item of this.items.values()) this.remove(item);
    for (const layer of Object.values(this.layers)) layer.dispose();
  }

  /** Runs once a frame at most, so that a page's photos leaving and the next page's arriving are seen together. */
  private sync() {
    const leaving = [...this.items.values()].filter(({ photo }) => !registry.photos.has(photo));
    const arriving: Item[] = [];
    for (const photo of registry.photos) {
      if (this.items.has(photo)) continue;
      const same = leaving.findIndex((item) => item.photo.img === photo.img);
      if (same >= 0) {
        const [item] = leaving.splice(same, 1);
        this.items.delete(item!.photo);
        item!.photo = photo;
        this.items.set(photo, item!);
        continue;
      }
      const item: Item = {
        photo, layer: this.layer(photo.layer), position: { x: 50, y: 50 }, width: 0, height: 0, linger: 0, order: photo.order ?? 0, shown: !photo.hidden, gone: false,
      };
      this.items.set(photo, item);
      this.near.observe(photo.img);
      arriving.push(item);
    }

    if (transition.arrived) {
      const flew = !transition.cut && this.handOver(leaving, arriving);
      if (flew) {
        this.others = 0;
        transition.fly();
      } else transition.land();
    }
    for (const item of leaving) this.remove(item);
  }

  private handOver(leaving: Item[], arriving: Item[]) {
    const { lifted, origin } = transition;
    const matches = (item: Item, spot: typeof origin) => item.photo.slug === spot?.slug && item.photo.place === spot?.place;
    const rank = (item: Item) => (matches(item, lifted) ? 0 : item.photo.place === 'look' ? 1 : 2);
    const sources = leaving
      .filter(({ photo, plane }) => photo.slug && !photo.hidden && plane?.mesh.visible)
      .sort((a, b) => rank(a) - rank(b));

    for (const source of sources) {
      const targets = arriving.filter(({ photo }) => {
        if (photo.slug !== source.photo.slug || photo.hidden) return false;
        const { top, bottom } = photo.img.getBoundingClientRect();
        return bottom > -innerHeight / 2 && top < innerHeight * 1.5;
      });
      const target = targets.find((item) => matches(item, origin)) ?? targets[0];
      if (!target || !source.rect) continue;
      target.plane = source.plane;
      target.texture = source.texture;
      target.flight = { from: source.rect, position: source.position, time: 0 };
      if (target.plane instanceof ClothPlane) target.plane.setLively(target.photo.lively ?? false);
      source.plane = source.texture = undefined;
      source.flight = undefined;
      return true;
    }
    return false;
  }

  private remove(item: Item) {
    item.gone = true;
    this.near.unobserve(item.photo.img);
    this.items.delete(item.photo);
    item.photo.img.style.opacity = '';
    if (item.plane) item.layer.scene.remove(item.plane.mesh);
    item.plane?.dispose();
    item.texture?.dispose();
    item.paint?.dispose();
    item.upgrade?.dispose();
    if (item.flight) transition.land();
  }

  private layer(name: LayerName) {
    const existing = this.layers[name];
    if (existing) return existing;
    const layer = new Layer(this.parents[name], this.onLost);
    this.layers[name] = layer;
    this.width = 0; // Sizes the new layer on the next frame.
    return layer;
  }

  private async load(item: Item) {
    const { img, kind, name } = item.photo;
    img.loading = 'eager';
    if (!img.complete || !img.naturalWidth) {
      await new Promise((resolve, reject) => {
        img.addEventListener('load', resolve, { once: true });
        img.addEventListener('error', reject, { once: true });
      });
    }
    const loader = new ImageBitmapLoader().setOptions({ imageOrientation: 'flipY', premultiplyAlpha: 'none' });
    const bitmap = await loader.loadAsync(img.currentSrc);
    if (item.gone) return bitmap.close();

    const texture = new Texture(bitmap);
    texture.flipY = false;
    // The shaders pass the photo's own values through, so a plane at rest matches its <img>.
    texture.colorSpace = NoColorSpace;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.anisotropy = 4;
    texture.needsUpdate = true;
    texture.addEventListener('dispose', () => bitmap.close());
    if (item.plane) {
      item.upgrade = texture;
      return;
    }
    item.texture = texture;

    const mask = swayMasks[name];
    const fabric = swatches.fabrics[name];
    if (kind === 'sway' && mask) {
      if (mask.paint) item.paint = await new TextureLoader().loadAsync(mask.paint);
      if (item.gone) {
        texture.dispose();
        item.paint?.dispose();
        return;
      }
      item.plane = new SwayPlane(texture, mask, item.paint);
    } else if (kind === 'swatch' && fabric) {
      item.plane = new SwatchPlane(texture, fabric, img, swatches.grid[this.touch ? 'touch' : 'desktop']);
    } else {
      const { top, bottom } = img.getBoundingClientRect();
      const onScreen = bottom > 0 && top < innerHeight;
      const key = `${item.photo.place}:${name}`;
      // On the runway, photos fade in from the distance instead.
      const unroll = !onScreen && !item.photo.hidden && !this.seen.has(key) && item.photo.alpha === undefined;
      this.seen.add(key);
      item.plane = new ClothPlane(texture, cloth.segments[this.touch ? 'touch' : 'desktop'], unroll, item.photo.lively);
    }
    item.plane.mesh.visible = false;
    item.plane.mesh.frustumCulled = false;
    item.layer.scene.add(item.plane.mesh);
  }

  private frame(delta: number) {
    this.resize();
    if (this.changed || transition.arrived) {
      this.changed = false;
      this.sync();
    }
    const fading = transition.phase === 'leaving';
    const step = delta / (fading ? flight.leave : flight.arrive);
    this.others = Math.min(Math.max(this.others + (fading ? -step : step), 0), 1);

    const busy = new Set<Layer>();
    let covered = false;
    for (const item of this.items.values()) {
      const { plane, photo, layer } = item;
      if (!plane) continue;
      this.turn(item, delta);
      const live = photo.img.getBoundingClientRect();
      const rect = this.place(item, live, delta);
      const carried = item.flight !== undefined || (transition.lifted?.slug === photo.slug && transition.lifted?.place === photo.place);
      // A photo not yet handed over waits for the fade to finish, or it would blink.
      const waiting = !carried && this.others < 1 && photo.img.style.opacity !== '0';
      const alpha = carried ? 1 : this.others * (photo.alpha ?? 1);
      const visible = alpha > 0.002 && rect.width > 0 && layer.covers(rect) && !waiting && (!photo.hidden || item.linger > 0);
      if (!visible && plane.mesh.visible) plane.pause?.();
      plane.mesh.visible = visible;
      if (!visible) continue;
      busy.add(layer);
      item.rect = rect;
      this.crop(item, rect);
      const { x, y } = layer.toScene(rect);
      plane.mesh.position.set(x, y, 0);
      plane.mesh.scale.set(rect.width, rect.height, 1);
      plane.setAlpha(alpha);
      plane.mesh.renderOrder = carried ? CARRIED : item.order;
      plane.update(delta, rect);
      covered ||= layer === this.layers.back && rect.top <= 0 && rect.left <= 0 && rect.bottom >= innerHeight && rect.right >= this.width && this.others === 1;
    }
    this.layers.back?.silk?.update(delta, covered);
    for (const layer of Object.values(this.layers)) layer.render(busy.has(layer) || layer.silk !== undefined);
    // Only now is each plane on the canvas, so the <img> can hand over in the same frame.
    for (const { plane, photo } of this.items.values()) {
      if (plane?.mesh.visible && photo.img.style.opacity !== '0') photo.img.style.opacity = '0';
    }
  }

  private turn(item: Item, delta: number) {
    const { photo, plane } = item;
    item.linger -= delta;
    if (photo.hidden === item.shown) {
      item.shown = !photo.hidden;
      if (item.shown && plane instanceof ClothPlane) {
        plane.unrollAgain(cloth.swap);
        item.order = ++this.top;
      } else item.linger = cloth.swap;
    }
    if (item.upgrade && !item.flight && plane instanceof ClothPlane) {
      plane.setPhoto(item.upgrade);
      item.texture?.dispose();
      item.texture = item.upgrade;
      item.upgrade = undefined;
    }
  }

  private place(item: Item, live: DOMRect, delta: number) {
    if (live.width !== item.width || live.height !== item.height) {
      const [x = 50, y = 50] = getComputedStyle(item.photo.img).objectPosition.split(' ').map(Number.parseFloat);
      item.position = { x, y };
      item.width = live.width;
      item.height = live.height;
    }
    const { flight: trip } = item;
    if (!trip) return live;
    trip.time += delta / flight.move;
    if (trip.time >= 1) {
      item.flight = undefined;
      transition.land();
      return live;
    }
    const t = easeInOut(trip.time);
    const { from } = trip;
    return new DOMRect(
      mix(from.left, live.left, t),
      mix(from.top, live.top, t),
      mix(from.width, live.width, t),
      mix(from.height, live.height, t),
    );
  }

  private crop({ plane, texture, position, flight: trip }: Item, { width, height }: DOMRect) {
    const photo = texture?.image as ImageBitmap;
    const scale = Math.max(width / photo.width, height / photo.height);
    const w = width / (photo.width * scale);
    const h = height / (photo.height * scale);
    const t = trip ? easeInOut(trip.time) : 1;
    const x = mix(trip?.position.x ?? 0, position.x, t);
    const y = mix(trip?.position.y ?? 0, position.y, t);
    plane?.setCrop((1 - w) * (x / 100), (1 - h) * (y / 100), w, h);
  }

  private resize() {
    const width = document.documentElement.clientWidth;
    // On phones the browser bar changes the height while scrolling. Keep the tallest, to avoid flashes.
    const height = this.touch && width === this.width ? Math.max(innerHeight, this.height) : innerHeight;
    if (width === this.width && height === this.height) return;
    this.width = width;
    this.height = height;
    const device = this.touch ? 'touch' : 'desktop';
    const margin = Math.round(height * stage.overscan[device]);
    const pixelRatio = Math.min(devicePixelRatio, stage.pixelRatio[device]);
    for (const layer of Object.values(this.layers)) layer.resize(width, height, margin, pixelRatio);
  }
}
