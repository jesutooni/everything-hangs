'use client';

import { useEffect, useRef } from 'react';
import { transition } from '@/lib/transition';
import s from './GLProvider.module.css';

/** Runs the frame loop and the WebGL canvases. Sits in the root layout, so changing page never restarts it. */
export function GLProvider() {
  const back = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const parents = { back: back.current!, front: front.current! };
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let run: AbortController | undefined;
    transition.veil = veil.current;

    const start = async (signal: AbortSignal) => {
      const { startLoop } = await import('@/lib/scroll');
      if (signal.aborted) return;
      startLoop(signal);

      const { Stage } = await import('./Stage');
      if (signal.aborted) return;
      const lost = new AbortController();
      const stage = new Stage(parents, () => lost.abort());
      const end = () => {
        lost.signal.removeEventListener('abort', end);
        signal.removeEventListener('abort', end);
        stage.dispose();
      };
      lost.signal.addEventListener('abort', end);
      signal.addEventListener('abort', end);
    };

    const sync = () => {
      run?.abort();
      if (reduced.matches) return;
      run = new AbortController();
      start(run.signal).catch((error) => console.warn('Motion unavailable, showing the static page.', error));
    };
    sync();
    reduced.addEventListener('change', sync);
    return () => {
      reduced.removeEventListener('change', sync);
      run?.abort();
    };
  }, []);

  return (
    <>
      <div ref={back} className={`${s.layer} ${s.back}`} aria-hidden="true" />
      <div ref={veil} className={s.veil} aria-hidden="true" />
      <div ref={front} className={`${s.layer} ${s.front}`} aria-hidden="true" />
    </>
  );
}
