import Link from 'next/link';
import type { ComponentProps } from 'react';
import s from './OvalButton.module.css';

export function OvalButton({ href, children }: { href: string; children: string }) {
  return (
    <a className={s.oval} href={href}>
      {children}
    </a>
  );
}

export function OvalLink({ wide = false, ...link }: ComponentProps<typeof Link> & { wide?: boolean }) {
  return <Link {...link} className={wide ? `${s.oval} ${s.wide}` : s.oval} />;
}
