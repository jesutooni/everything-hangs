'use client';

import { useEffect, useRef } from 'react';
import { Arrow } from '@/components/Arrow';
import { marquee } from '@/content/site';
import { onFrame } from '@/lib/frame';
import { marquee as settings } from '@/lib/motion';
import { input } from '@/lib/pointer';
import s from './Marquee.module.css';

const COPIES = 6;

export function Marquee() {
  const track = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = track.current;
    const [first, second] = el?.children ?? [];
    if (!el || !(first instanceof HTMLElement) || !(second instanceof HTMLElement)) return;
    let offset = 0;
    let direction = 1;
    return onFrame({
      rest() {
        el.style.transform = '';
      },
      frame(delta) {
        const { top, bottom, height } = el.getBoundingClientRect();
        if (bottom < 0 || top > innerHeight) return;
        const { scrollVelocity } = input;
        const heading = Math.abs(scrollVelocity) > 40 ? Math.sign(scrollVelocity) : Math.sign(direction) || 1;
        direction += (heading - direction) * (1 - Math.exp(-delta / settings.turn));
        const speed = settings.speed * direction + settings.scroll * scrollVelocity;
        const length = second.offsetLeft - first.offsetLeft;
        offset = (((offset + (speed * height * delta) / 1.5) % length) + length) % length;
        el.style.transform = `translate3d(${-offset.toFixed(2)}px, 0, 0)`;
      },
    });
  }, []);

  return (
    <div className={s.marquee}>
      <p ref={track} className={s.track}>
        {Array.from({ length: COPIES }, (_, i) => (
          <span className={s.item} key={i} aria-hidden={i > 0}>
            {marquee}
            <Arrow className={s.arrow} length={47} strokeWidth={1.2} />
          </span>
        ))}
      </p>
    </div>
  );
}
