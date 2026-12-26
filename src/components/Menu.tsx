'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { type KeyboardEvent, type MouseEvent, useRef } from 'react';
import { menu } from '@/content/site';
import { motion } from '@/lib/frame';
import { transition } from '@/lib/transition';
import s from './Menu.module.css';

export function Menu() {
  const dialog = useRef<HTMLDialogElement>(null);
  const home = usePathname() === '/';

  const open = () => {
    if (transition.busy) return;
    dialog.current?.showModal();
    motion.lock?.(true);
  };
  const close = () => {
    // Unlocked first: on this page the link's own scroll follows straight after.
    motion.lock?.(false);
    dialog.current?.close();
  };
  const go = (e: MouseEvent, id: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    close();
    const section = document.getElementById(id);
    if (!section) return;
    section.tabIndex = -1;
    section.focus({ preventScroll: true });
  };

  // The browser would let Tab out to its own toolbar after the last link. Go round instead.
  const keepInside = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key !== 'Tab') return;
    const stops = [...e.currentTarget.querySelectorAll<HTMLElement>('button, a')];
    const at = stops.indexOf(document.activeElement as HTMLElement);
    e.preventDefault();
    stops[(at + (e.shiftKey ? -1 : 1) + stops.length) % stops.length]?.focus();
  };

  return (
    <>
      <button type="button" className={s.button} aria-label="Menu" aria-haspopup="dialog" onClick={open}>
        <span className={s.lines} />
      </button>
      <dialog ref={dialog} className={s.menu} aria-label="Menu" onClose={() => motion.lock?.(false)} onKeyDown={keepInside}>
        <button type="button" className={`${s.button} ${s.close}`} aria-label="Close menu" onClick={close}>
          <span className={s.lines} />
        </button>
        <nav aria-label="Sections">
          <ul className={s.links}>
            {menu.map(({ label, id }) => (
              <li key={id}>
                {home ? (
                  <a href={`#${id}`} onClick={(e) => go(e, id)}>{label}</a>
                ) : (
                  <Link
                    href={`/#${id}`}
                    onNavigate={() => {
                      transition.cut = true;
                      close();
                    }}
                  >
                    {label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </dialog>
    </>
  );
}
