'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { ComponentProps, ReactNode } from 'react';
import type { Place } from '@/gl/registry';
import { lookDepth, transition } from '@/lib/transition';

interface Props extends Pick<ComponentProps<typeof Link>, 'onFocus' | 'onBlur' | 'onPointerEnter'> {
  slug: string;
  place: Place;
  className?: string;
  label?: string;
  children: ReactNode;
}

export function LookLink({ slug, place, label, children, ...rest }: Props) {
  const router = useRouter();
  const href = `/looks/${slug}`;

  return (
    <Link
      {...rest}
      href={href}
      aria-label={label}
      data-look={`${place}:${slug}`}
      // Runs only for navigation within this tab, so new tabs and downloads are left alone.
      onNavigate={(e) => {
        if (transition.busy) return e.preventDefault();
        const spot = { slug, place };
        const depth = lookDepth();
        // From a look page opened directly, there is no landing page behind to count from.
        transition.depth = place !== 'next' ? 1 : depth && depth + 1;
        if (place !== 'next') transition.origin = spot;
        if (!transition.canFly?.(spot)) return;
        e.preventDefault();
        transition.leave(spot, () => router.push(href));
      }}
    >
      {children}
    </Link>
  );
}
