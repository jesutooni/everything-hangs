'use client';

import { type ReactNode, useLayoutEffect, useRef } from 'react';
import type { StagePhoto } from '@/gl/registry';
import { registry } from '@/gl/registry';
import s from './StageImage.module.css';

type Props = Omit<StagePhoto, 'img'> & { children: ReactNode };

export function StageImage({ children, hidden = false, ...photo }: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const entry = useRef<StagePhoto>(null);
  const { name, kind, layer, slug, place, lively, order } = photo;

  // Before paint, so that when one page replaces another, its photos take over within the same frame.
  useLayoutEffect(() => {
    const img = frame.current?.querySelector('img');
    if (!img) return;
    entry.current = { img, name, kind, layer, slug, place, lively, order, hidden: false };
    return registry.add(entry.current);
  }, [name, kind, layer, slug, place, lively, order]);

  useLayoutEffect(() => {
    if (entry.current) entry.current.hidden = hidden;
  });

  return (
    <div ref={frame} className={`${s.frame} ${kind !== 'cloth' ? s.sway : ''} ${hidden ? s.hidden : ''}`}>
      {children}
    </div>
  );
}
