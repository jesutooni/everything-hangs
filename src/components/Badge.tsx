'use client';

import { useEffect, useRef } from 'react';
import { hero } from '@/content/site';
import { onFrame } from '@/lib/frame';
import { badge } from '@/lib/motion';
import { Arrow } from './Arrow';
import s from './Badge.module.css';

const RADIUS = 80;
const LENGTH = Math.round(2 * Math.PI * RADIUS);
const REPEATS = 2;

export function Badge({ href }: { href: string }) {
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    return onFrame({
      rest: () => el.style.removeProperty('rotate'),
      frame() {
        if (scrollY < innerHeight * 2) el.style.rotate = `${(scrollY * badge.degreesPerPixel).toFixed(2)}deg`;
      },
    });
  }, []);

  const ring = Array(REPEATS).fill(`${hero.badge} · `).join('');
  return (
    <a className={s.badge} href={href} aria-label={hero.badge}>
      <svg ref={svg} className={s.ring} viewBox="0 0 178 178" aria-hidden="true">
        <defs>
          <path id="badge-ring" d={`M89 ${89 - RADIUS}a${RADIUS} ${RADIUS} 0 1 1 -0.01 0`} />
        </defs>
        {/* The length is set twice: Firefox reads only the first, Safari only the second. */}
        <text textLength={LENGTH} lengthAdjust="spacing">
          <textPath href="#badge-ring" textLength={LENGTH} lengthAdjust="spacing">
            {ring}
          </textPath>
        </text>
      </svg>
      <Arrow className={s.arrow} length={34} />
    </a>
  );
}
