import { input as settings } from './motion';

/** Shared input, in CSS pixels and seconds. Every effect reads from this one object. */
export const input = {
  active: false,
  touch: false,
  x: 0,
  y: 0,
  /** Where the pointer was a frame ago, so that fast passes miss nothing. */
  lastX: 0,
  lastY: 0,
  velocityX: 0,
  velocityY: 0,
  scrollVelocity: 0,
};

let next: { x: number; y: number } | null = null;
let lastScroll = 0;

export function listenToInput(signal: AbortSignal) {
  const options = { signal, passive: true };
  const move = (e: PointerEvent) => {
    next = { x: e.clientX, y: e.clientY };
    input.touch = e.pointerType === 'touch';
  };
  const leave = () => {
    next = null;
  };
  addEventListener('pointerdown', move, options);
  addEventListener('pointermove', move, options);
  addEventListener('pointerup', (e) => e.pointerType === 'touch' && leave(), options);
  addEventListener('pointercancel', leave, options);
  document.documentElement.addEventListener('pointerleave', leave, options);
  input.touch = matchMedia('(pointer: coarse)').matches;
  lastScroll = scrollY;
}

export function updateInput(delta: number) {
  const ease = 1 - Math.exp(-delta / settings.smoothing);
  let speedX = 0;
  let speedY = 0;
  if (next) {
    input.lastX = input.active ? input.x : next.x;
    input.lastY = input.active ? input.y : next.y;
    input.x = next.x;
    input.y = next.y;
    speedX = (input.x - input.lastX) / delta;
    speedY = (input.y - input.lastY) / delta;
  }
  input.active = next !== null;
  input.velocityX += (speedX - input.velocityX) * ease;
  input.velocityY += (speedY - input.velocityY) * ease;
  input.scrollVelocity += ((scrollY - lastScroll) / delta - input.scrollVelocity) * ease;
  lastScroll = scrollY;
}

export function distanceToPointer(x: number, y: number) {
  const dx = input.x - input.lastX;
  const dy = input.y - input.lastY;
  const length = dx * dx + dy * dy;
  const t = length ? Math.min(Math.max(((x - input.lastX) * dx + (y - input.lastY) * dy) / length, 0), 1) : 1;
  return Math.hypot(x - input.lastX - dx * t, y - input.lastY - dy * t);
}
