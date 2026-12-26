import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { motion, restAll, runFrame } from './frame';
import { spring } from './motion';
import { listenToInput, updateInput } from './pointer';

export function startLoop(signal: AbortSignal) {
  gsap.registerPlugin(ScrollTrigger);
  const lenis = new Lenis({ autoRaf: false, anchors: true, stopInertiaOnNavigate: true });
  lenis.on('scroll', ScrollTrigger.update);
  listenToInput(signal);

  // Back and forward restore an old scroll position. Leftover momentum must not carry on from it.
  addEventListener('popstate', () => {
    lenis.stop();
    lenis.start();
  }, { signal });

  const tick = (time: number, elapsed: number) => {
    if (document.hidden) return;
    const delta = Math.min(Math.max(elapsed / 1000, 0.001), spring.maxDelta);
    lenis.raf(time * 1000);
    updateInput(delta);
    runFrame(delta);
  };
  motion.scrollTo = (y) => lenis.scrollTo(y, { duration: 1 });
  motion.lock = (on) => (on ? lenis.stop() : lenis.start());
  gsap.ticker.lagSmoothing(0);
  gsap.ticker.add(tick);

  signal.addEventListener('abort', () => {
    gsap.ticker.remove(tick);
    motion.scrollTo = motion.lock = undefined;
    lenis.destroy();
    restAll();
  });
}
