import { runway } from './motion';

export const depthOf = (index: number) => runway.first + index * runway.spacing;

const end = depthOf(runway.places.length - 1);

export function fadeBetween(value: number, from: number, to: number) {
  const t = Math.min(Math.max((value - from) / (to - from), 0), 1);
  return t * t * (3 - 2 * t);
}

/**
 * Camera depth for a scroll progress from 0 to 1. It waits on the title, gathers speed, walks at an
 * even pace, slows down, and stops with the last look exactly in place.
 */
export function cameraAt(progress: number) {
  const { hold, ramp } = runway;
  const t = Math.min(Math.max((progress - hold.start) / (1 - hold.start - hold.end), 0), 1);
  // Distance under a speed that rises over ramp.start, holds, and falls over ramp.end.
  const rise = Math.min(t, ramp.start);
  const steady = Math.min(Math.max(t - ramp.start, 0), 1 - ramp.start - ramp.end);
  const fall = Math.max(t - (1 - ramp.end), 0);
  const distance = (rise * rise) / (2 * ramp.start) + steady + fall - (fall * fall) / (2 * ramp.end);
  return (distance / (1 - (ramp.start + ramp.end) / 2)) * end;
}

export function progressFor(depth: number) {
  let low = 0;
  let high = 1;
  for (let i = 0; i < 30; i++) {
    const middle = (low + high) / 2;
    if (cameraAt(middle) < depth) low = middle;
    else high = middle;
  }
  return high;
}
