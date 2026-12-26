import type { ImageName } from '@/content/site';

/** Every effect number lives here. Distances are fractions of the photo's width or height. */
export const spring = {
  stiffness: 45,
  damping: 3.4,
  /** Fixed simulation step, in seconds, so motion is the same at any frame rate. */
  step: 1 / 120,
  maxDelta: 1 / 30,
};

/** Seconds over which cursor and scroll speeds are smoothed. */
export const input = { smoothing: 0.05 };

export const stage = {
  /** Camera distance in pixels. Smaller means stronger perspective. */
  distance: 1200,
  pixelRatio: { desktop: 1.75, touch: 1.5 },
  /** Extra canvas above and below the screen, as a fraction of its height, so quick scrolls show no gap. */
  overscan: { desktop: 0.1, touch: 0.25 },
  /** How far from the screen a photo starts loading, in screen heights. */
  preload: 0.75,
};

export const cloth = {
  segments: { desktop: 32, touch: 16 },
  /** The hem is slower and looser than the middle, which gives the S-curve. */
  mid: { stiffness: 90, damping: 11, gain: 0.16 },
  hem: { stiffness: 45, damping: 6.5, gain: 0.42 },
  /** Furthest the hem can trail, as fractions of the photo's height. */
  limit: { x: 0.28, y: 0.045 },
  /** Ripple height as a fraction of the photo's height, reached at `speed` pixels per second. */
  ripple: { height: 0.028, max: 16, speed: 2600, fade: 0.4 },
  light: 0.5,
  /** Unrolling from top to bottom, in seconds, starting once this much of the photo is on screen. */
  reveal: { duration: 1.2, at: 0.15 },
  /** Seconds for one photo to unroll over another in the same frame. */
  swap: 0.7,
  /** Push on a lively photo's hem per pixel per second of cursor speed. */
  touch: 1.1,
};

export const flight = { leave: 0.35, move: 0.9, arrive: 0.6, patience: 5 };

/** Depths are pixels towards the visitor. 0 is the front, where a look is at its designed size. */
export const runway = {
  /** How far back the first look starts: out of sight until the title begins to pass. */
  first: 2250,
  spacing: 900,
  /** Nothing comes closer than this. The CSS perspective is 1000px. */
  passed: 720,
  /** Each look's centre at the front, as fractions of the screen from the middle. */
  places: [
    { x: 0.21, y: -0.01 },
    { x: -0.23, y: 0.03 },
    { x: 0.22, y: 0 },
    { x: -0.2, y: 0.01 },
    { x: 0.23, y: 0.03 },
    { x: 0, y: 0 },
  ],
  narrow: 0.3,
  /** Fades, as pairs of depths: from nothing to full, or full to nothing. */
  arrive: [-2250, -1300],
  pass: [240, 580],
  /** Captions show near the front, and leave before a passing look carries them off the screen. */
  captionArrive: [-430, -230],
  captionPass: [20, 160],
  titleFade: [220, 640],
  /** The thread moves slower than the title, so it seems to hang further away. */
  loopSpeed: 0.55,
  /** Shares of the scroll spent waiting on the title and on the last look. */
  hold: { start: 0.03, end: 0.07 },
  /** Shares of the walk spent speeding up and slowing down. */
  ramp: { start: 0.08, end: 0.2 },
} satisfies {
  [key: string]: unknown;
  arrive: [number, number];
  pass: [number, number];
  captionArrive: [number, number];
  captionPass: [number, number];
  titleFade: [number, number];
};

/** The project photo sits beside the cursor: `gap` pixels from it, changing sides over `turn` pixels. */
export const projectPhoto = { follow: 0.16, gap: 28, turn: 60 };

export const toss = { stiffness: 34, damping: 4.6, maxSpeed: 3200 };

export const silk = {
  /** Canvas pixels per CSS pixel. The folds are too broad to need more. */
  resolution: 0.5,
  /** Fold size: how many cross the screen. */
  scale: { desktop: 1.5, touch: 1.1 },
  speed: 0.035,
  highlight: 0.3,
  shadow: 0.055,
  tint: 0.2,
  /** The cursor's dent, in pixels, and the seconds it takes to follow and fill back in. */
  dent: { radius: 230, depth: 0.3, follow: 0.35 },
  fadeIn: 1.2,
};

export const thread = { drift: 16, follow: 0.9 };

export const badge = { degreesPerPixel: 0.14 };

/** Speeds in font sizes per second. The marquee turns with the scroll direction. */
export const marquee = { speed: 1.1, scroll: 0.0045, turn: 0.4 };

export const railZoom = {
  /** Scroll distances, in screen heights: growing to full screen, then holding for play. */
  grow: 1.2,
  hold: 0.6,
  /** Pixels of sideways movement over the clothes that count as having found the effect. */
  found: 160,
};

export const hanging = {
  /** Largest swing, in degrees. */
  limit: 14,
  /** Push per pixel per second of cursor speed. */
  strength: 0.75,
  maxSpeed: 2400,
  /** Reach of the cursor, in font sizes. */
  radius: 0.5,
  /** Push per pixel per second of scrolling, on touch screens only. */
  scroll: 0.09,
};

export const sway = {
  springs: 48,
  /** How strongly each spring pulls on its neighbours. */
  coupling: 420,
  /** Furthest a hem can move sideways. */
  limit: 0.05,
  /** Seconds by which the hem trails the hanger. */
  lag: 0.2,
  /** Curve of the hang from hook to hem. Above 1, the top moves less. */
  hang: 1.1,
  cursor: { strength: 8, radius: 0.06, maxSpeed: 2.5 },
  scroll: { strength: 0.6, maxSpeed: 3 },
  breeze: 0.16,
  light: 0.7,
};

export interface SwayMask {
  /** Height of the hooks: nothing above this moves. */
  hook: number;
  /** Height at which the movement is greatest. */
  hem: number;
  /** Horizontal ranges that stay still and ignore the cursor, each with a soft edge outside it. */
  still: { from: number; to: number; soft: number }[];
  /** Movement fades out over this distance at the left and right edges of the photo. */
  edge: number;
  /** Garments from left to right: where each ends, and its weight. Heavier ones swing slower. */
  garments: { to: number; weight: number }[];
  /** Greyscale image, white where cloth can move, for photos with things standing in front of it. */
  paint?: string;
}

export const swayMasks: Partial<Record<ImageName, SwayMask>> = {
  rail: {
    hook: 0.36,
    hem: 1,
    still: [{ from: 0.45, to: 0.55, soft: 0.03 }],
    edge: 0.06,
    garments: [
      { to: 0.07, weight: 1.3 },
      { to: 0.17, weight: 1.1 },
      { to: 0.28, weight: 0.75 },
      { to: 0.5, weight: 1.2 },
      { to: 0.94, weight: 1 },
      { to: 1, weight: 0.8 },
    ],
    paint: '/masks/rail.png',
  },
  knits: {
    hook: 0.02,
    hem: 0.9,
    still: [{ from: 0, to: 0.352, soft: 0.085 }],
    edge: 0.1,
    garments: [
      { to: 0.46, weight: 0.7 },
      { to: 0.54, weight: 1 },
      { to: 0.615, weight: 0.8 },
      { to: 0.69, weight: 1.35 },
      { to: 0.785, weight: 1 },
      { to: 0.84, weight: 0.85 },
      { to: 1, weight: 1.6 },
    ],
  },
};

/** How a hanging swatch is made and moves. Lengths are fractions of its height, times are seconds. */
export interface Fabric {
  gravity: number;
  /** How quickly the air stops it. */
  drag: number;
  /** Resistance to being pushed: heavier cloth answers the same touch less. */
  weight: number;
  /** Resistance to bending, from 0 (limp) to 1 (board). */
  stiffness: number;
  /** Folds across the top, and how deep they are. */
  folds: number;
  depth: number;
  breeze: number;
  /** Shading of the folds, and shine on top of it. */
  shade: number;
  sheen: number;
  /** Opacity seen face on. Sheer cloth gets denser where it turns away. */
  opacity: number;
}

export const swatches: {
  grid: Record<'desktop' | 'touch', { columns: number; rows: number }>;
  passes: number;
  cursor: { radius: number; push: number; press: number; maxSpeed: number };
  scroll: number;
  reach: number;
  fabrics: Partial<Record<ImageName, Fabric>>;
} = {
  grid: { desktop: { columns: 20, rows: 22 }, touch: { columns: 14, rows: 16 } },
  /** Times a step the threads are pulled back to length. More is less stretchy. */
  passes: 7,
  /** Sideways push and push into the cloth, per unit of cursor speed. */
  cursor: { radius: 0.16, push: 9, press: 6, maxSpeed: 4 },
  /** Billow per screen height per second of scrolling. */
  scroll: 2,
  reach: 0.34,
  fabrics: {
    'fabric-silk': { gravity: 7, drag: 0.55, weight: 0.8, stiffness: 0.01, folds: 2.5, depth: 0.03, breeze: 0.5, shade: 0.55, sheen: 0.3, opacity: 1 },
    'fabric-wool': { gravity: 9, drag: 2.2, weight: 1.8, stiffness: 0.25, folds: 1, depth: 0.065, breeze: 0.15, shade: 0.7, sheen: 0, opacity: 1 },
    'fabric-tulle': { gravity: 3, drag: 3.2, weight: 0.4, stiffness: 0.06, folds: 3.5, depth: 0.025, breeze: 0.7, shade: 0.3, sheen: 0, opacity: 0.66 },
    'fabric-denim': { gravity: 11, drag: 1.3, weight: 1.9, stiffness: 0.95, folds: 0.5, depth: 0.018, breeze: 0.12, shade: 0.8, sheen: 0, opacity: 1 },
  },
};
