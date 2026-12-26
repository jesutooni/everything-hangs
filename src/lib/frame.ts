/** Something that moves. Kept apart from the loop so that first load needs no animation library. */
export interface Mover {
  /** Runs once a frame, after scrolling. Delta is in seconds. */
  frame(delta: number): void;
  rest?(): void;
}

export const motion: {
  running: boolean;
  scrollTo?: (y: number) => void;
  lock?: (on: boolean) => void;
} = { running: false };

const movers = new Set<Mover>();
let last: Mover | null = null;

export function onFrame(mover: Mover) {
  movers.add(mover);
  return () => {
    movers.delete(mover);
  };
}

/** For the stage, which draws photos where everything else has just put them. */
export function onFrameEnd(mover: Mover) {
  last = mover;
  return () => {
    if (last === mover) last = null;
  };
}

export function runFrame(delta: number) {
  motion.running = true;
  for (const mover of movers) mover.frame(delta);
  last?.frame(delta);
}

export function restAll() {
  motion.running = false;
  for (const mover of movers) mover.rest?.();
}
