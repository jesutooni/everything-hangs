'use client';

import { type ComponentProps, useEffect, useRef } from 'react';
import s from './Stitched.module.css';

/** A line drawing that is sewn once, stitch by stitch, when it comes into view. Its shapes need pathLength 1. */
export function Stitched({ className = '', ...svg }: ComponentProps<'svg'>) {
  const root = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      el.dataset.seen = '';
      seen.disconnect();
    }, { threshold: 1, rootMargin: '0px 0px -8% 0px' });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  return <svg ref={root} className={`${s.drawing} ${className}`} {...svg} />;
}
