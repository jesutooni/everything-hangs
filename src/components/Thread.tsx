'use client';

import { useEffect, useRef } from 'react';
import { onFrame } from '@/lib/frame';
import { thread } from '@/lib/motion';
import { input } from '@/lib/pointer';
import s from './Thread.module.css';

interface Props {
  mirrored?: boolean;
  live?: 'load' | 'view';
  className?: string;
}

export function Thread({ mirrored = false, live, className }: Props) {
  const svg = useRef<SVGSVGElement>(null);
  const sign = mirrored ? 1 : -1;
  const [y1, y2] = mirrored ? [613, 532] : [563, 485];

  useEffect(() => {
    const el = svg.current;
    if (!el || !live) return;
    const loops = [...el.querySelectorAll('g')];
    let x = 0;
    let y = 0;
    let visible = false;
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false;
      if (visible) el.dataset.seen = '';
    }, { threshold: 0.2 });
    seen.observe(el);
    const stop = onFrame({
      rest() {
        for (const loop of loops) loop.removeAttribute('transform');
      },
      frame(delta) {
        if (!visible) return;
        const following = input.active && !input.touch;
        const toX = following ? (input.x / innerWidth - 0.5) * 2 : 0;
        const toY = following ? (input.y / innerHeight - 0.5) * 2 : 0;
        if (Math.abs(toX - x) + Math.abs(toY - y) < 0.002) return;
        const ease = 1 - Math.exp(-delta / thread.follow);
        x += (toX - x) * ease;
        y += (toY - y) * ease;
        loops.forEach((loop, i) => {
          const pull = thread.drift * (i ? -0.6 : 1);
          loop.setAttribute('transform', `translate(${(x * pull).toFixed(2)} ${(y * pull).toFixed(2)})`);
        });
      },
    });
    return () => {
      seen.disconnect();
      stop();
    };
  }, [live]);

  return (
    <svg
      ref={svg}
      className={`${s.thread} ${live ? s[live] : ''} ${className ?? ''}`}
      viewBox="0 0 1800 1200"
      fill="none"
      stroke="var(--thread)"
      aria-hidden="true"
    >
      <g>
        <ellipse cx="900" cy={y1} rx="652" ry="289" pathLength={1} transform={`rotate(${sign * 31} 900 ${y1})`} />
      </g>
      <g>
        <ellipse cx="900" cy={y2} rx="658" ry="283" pathLength={1} transform={`rotate(${sign * 56} 900 ${y2})`} />
      </g>
    </svg>
  );
}
