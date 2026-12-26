'use client';

import { lookDepth, transition } from '@/lib/transition';
import { OvalLink } from './OvalButton';

export function BackLink({ slug }: { slug: string }) {
  return (
    <OvalLink
      href="/#collection"
      wide
      onNavigate={(e) => {
        if (transition.busy) return e.preventDefault();
        const depth = lookDepth();
        if (!depth) {
          transition.cut = true;
          return;
        }
        e.preventDefault();
        const spot = { slug, place: 'look' } as const;
        const back = () => history.go(-depth);
        if (transition.canFly?.(spot)) transition.leave(spot, back);
        else back();
      }}
    >
      Back to collection
    </OvalLink>
  );
}
