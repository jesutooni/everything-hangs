'use client';

import { type CSSProperties, useEffect, useRef } from 'react';
import { SwayImage } from '@/components/SwayImage';
import { railHint } from '@/content/site';
import { pin } from '@/gl/registry';
import { onFrame } from '@/lib/frame';
import { railZoom } from '@/lib/motion';
import { input } from '@/lib/pointer';
import s from './RailZoom.module.css';

export function RailZoom() {
  const root = useRef<HTMLElement>(null);
  const hint = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const section = root.current;
    const label = hint.current;
    const img = section?.querySelector('img');
    if (!section || !label || !img) return;
    let shown = 0;
    let travelled = 0;
    let found = false;

    const rest = () => {
      section.style.removeProperty('--grow');
      delete label.dataset.shown;
      pin.hold('rail', false);
    };
    const stop = onFrame({
      rest,
      frame() {
        const { top, bottom } = section.getBoundingClientRect();
        const screen = section.firstElementChild!.clientHeight;
        const pinned = top <= 0 && bottom >= screen;
        pin.hold('rail', pinned);
        const progress = Math.min(Math.max(-top / (railZoom.grow * screen), 0), 1);
        const grow = progress * progress * (3 - 2 * progress);
        if (grow !== shown) section.style.setProperty('--grow', grow.toFixed(4));
        shown = grow;

        const swaying = img.style.opacity === '0';
        const playing = pinned && progress > 0.85;
        if (playing && swaying && input.active) travelled += Math.abs(input.x - input.lastX);
        found ||= travelled > railZoom.found;
        label.toggleAttribute('data-shown', playing && swaying && !found);
      },
    });
    return () => {
      stop();
      rest();
    };
  }, []);

  const length = { '--length': 1 + railZoom.grow + railZoom.hold } as CSSProperties;
  return (
    <section ref={root} className={s.rail} style={length} id="rail" aria-label="The rail">
      <div className={s.stage}>
        <div className={s.frame}>
          <SwayImage name="rail" sizes="(min-width: 900px) 100vw, 235vw" />
        </div>
        <p ref={hint} className={s.hint} aria-hidden="true">
          <span className={s.cursor}>{railHint.cursor}</span>
          <span className={s.swipe}>{railHint.touch}</span>
        </p>
      </div>
    </section>
  );
}
