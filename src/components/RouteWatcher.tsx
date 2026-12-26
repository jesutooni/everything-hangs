'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { transition } from '@/lib/transition';

const slugOf = (path: string) => /^\/looks\/([^/]+)/.exec(path)?.[1];

export function RouteWatcher() {
  const path = usePathname();
  const shown = useRef(path);
  const previous = useRef<string>(null);

  useLayoutEffect(() => {
    if (shown.current === path) return;
    previous.current = shown.current;
    shown.current = path;
    if (slugOf(path) && transition.depth !== undefined) {
      history.replaceState({ ...history.state, lookDepth: transition.depth }, '');
    }
    transition.depth = undefined;
    transition.arrive();
  }, [path]);

  useEffect(() => {
    if (previous.current === null) return;
    const left = slugOf(previous.current);
    previous.current = null;
    if (slugOf(path)) {
      document.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });
    } else if (left) {
      const { origin } = transition;
      const places = [origin?.slug === left ? origin.place : 'collection', 'collection', 'projects'];
      const link = places.map((place) => document.querySelector<HTMLElement>(`[data-look="${place}:${left}"]`)).find(Boolean);
      transition.refocusing = true;
      link?.focus({ preventScroll: true });
      transition.refocusing = false;
    }
  }, [path]);

  return null;
}
