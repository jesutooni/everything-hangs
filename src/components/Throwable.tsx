'use client';

import { type CSSProperties, type ReactNode, useEffect, useRef } from 'react';
import { motion, onFrame } from '@/lib/frame';
import { toss } from '@/lib/motion';
import { input } from '@/lib/pointer';
import { clamp, Spring, soften } from '@/lib/spring';
import s from './Throwable.module.css';

interface Props {
  className?: string;
  style?: Record<string, string | number>;
  reach?: number;
  children: ReactNode;
}

export function Throwable({ className, style, reach, children }: Props) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const x = new Spring(toss.stiffness, toss.damping);
    const y = new Spring(toss.stiffness, toss.damping);
    let grip: { id: number; dx: number; dy: number } | null = null;
    let at = { x: 0, y: 0 };
    const controller = new AbortController();
    const { signal } = controller;

    el.addEventListener('pointerdown', (e) => {
      if (!motion.running || e.button !== 0) return;
      grip = { id: e.pointerId, dx: e.clientX - x.x, dy: e.clientY - y.x };
      at = { x: e.clientX, y: e.clientY };
      el.setPointerCapture(e.pointerId);
      el.dataset.held = '';
    }, { signal });
    el.addEventListener('pointermove', (e) => {
      if (e.pointerId === grip?.id) at = { x: e.clientX, y: e.clientY };
    }, { signal });
    const release = (e: PointerEvent) => {
      if (e.pointerId !== grip?.id) return;
      grip = null;
      delete el.dataset.held;
      const fastest = reach ? reach * 4 : toss.maxSpeed;
      x.v = clamp(input.velocityX, fastest);
      y.v = clamp(input.velocityY, fastest);
    };
    el.addEventListener('pointerup', release, { signal });
    el.addEventListener('pointercancel', release, { signal });

    const rest = () => {
      grip = null;
      delete el.dataset.held;
      x.x = x.v = y.x = y.v = 0;
      el.style.transform = '';
    };
    const stop = onFrame({
      rest,
      frame(delta) {
        if (grip) {
          const pull = (value: number) => (reach ? soften(value, reach) : value);
          x.x = pull(at.x - grip.dx);
          y.x = pull(at.y - grip.dy);
        } else if (x.resting && y.resting) {
          if (x.x || y.x) rest();
          return;
        } else {
          x.update(delta);
          y.update(delta);
        }
        el.style.transform = `translate3d(${x.x.toFixed(2)}px, ${y.x.toFixed(2)}px, 0)`;
      },
    });
    return () => {
      controller.abort();
      stop();
      rest();
    };
  }, [reach]);

  return (
    <div ref={root} className={`${s.root} ${className ?? ''}`} style={style as CSSProperties}>
      {children}
    </div>
  );
}
