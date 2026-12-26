'use client';

import { useEffect, useRef, useState } from 'react';
import { ClothImage } from '@/components/ClothImage';
import { LookLink } from '@/components/LookLink';
import { OvalButton } from '@/components/OvalButton';
import { projects } from '@/content/site';
import { onFrame } from '@/lib/frame';
import { projectPhoto } from '@/lib/motion';
import { input } from '@/lib/pointer';
import { isNarrow } from '@/lib/screen';
import { transition } from '@/lib/transition';
import s from './Projects.module.css';

const firstActive = () => {
  const { origin } = transition;
  return origin?.place === 'projects' ? Math.max(projects.findIndex(({ slug }) => slug === origin.slug), 0) : 0;
};

export function Projects() {
  const photo = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(firstActive);
  const [engaged, setEngaged] = useState(false);
  const hovering = useRef(false);

  // The photo must not change under a visitor who has just chosen it.
  const choose = (index: number, on: boolean) => {
    if (transition.phase === 'leaving') return;
    setActive(index);
    setEngaged(on);
  };

  useEffect(() => {
    const el = photo.current;
    const titles = list.current;
    if (!el || !titles) return;
    const at = { x: 0, y: 0 };
    let nearest = -1;

    const rest = () => {
      at.x = at.y = 0;
      el.style.transform = '';
    };
    const stop = onFrame({
      rest() {
        rest();
        nearest = -1;
        setEngaged(false);
      },
      frame(delta) {
        const area = titles.getBoundingClientRect();
        if (area.bottom < 0 || area.top > innerHeight || transition.phase === 'leaving') return;
        const home = el.offsetParent?.getBoundingClientRect();
        if (!home) return;
        let x = 0;
        let y = 0;

        if (input.touch || isNarrow()) {
          const rows = [...titles.children].map((row) => row.getBoundingClientRect());
          const distance = (row: DOMRect) => Math.abs(row.top + row.height / 2 - innerHeight / 2);
          const closest = rows.reduce((best, row, i) => (distance(row) < distance(rows[best]!) ? i : best), 0);
          if (closest !== nearest) {
            // On the way back from a look page, its title keeps its place until the visitor scrolls.
            if (nearest !== -1 || !transition.busy) {
              setActive(closest);
              setEngaged(true);
            }
            nearest = closest;
          }
          const row = rows[closest]!;
          const top = Math.min(row.top + row.height / 2 - el.offsetHeight / 2, area.bottom - el.offsetHeight);
          y = top - home.top - el.offsetTop;
        } else if (hovering.current && input.active && !input.touch) {
          const side = Math.tanh((input.x - innerWidth / 2) / projectPhoto.turn);
          const lean = side * (el.offsetWidth / 2 + projectPhoto.gap);
          x = input.x + lean - home.left - el.offsetLeft - el.offsetWidth / 2;
          y = input.y - home.top - el.offsetTop - el.offsetHeight / 2;
        }
        const ease = 1 - Math.exp(-delta / projectPhoto.follow);
        at.x += (x - at.x) * ease;
        at.y += (y - at.y) * ease;
        el.style.transform = `translate3d(${at.x.toFixed(2)}px, ${at.y.toFixed(2)}px, 0)`;
      },
    });
    return () => {
      stop();
      rest();
    };
  }, []);

  return (
    <section className={s.projects} id="projects" aria-labelledby="projects-title">
      <h2 className={s.label} id="projects-title">Selected projects</h2>
      <div ref={photo} className={s.photo}>
        {projects.map(({ slug, image }, i) => (
          <div key={slug} className={s.sheet}>
            <ClothImage name={image} slug={slug} place="projects" hidden={i !== active} sizes="(min-width: 900px) 14vw, 38vw" />
          </div>
        ))}
      </div>
      <ul
        ref={list}
        className={s.titles}
        data-engaged={engaged || undefined}
        onPointerLeave={(e) => {
          if (e.pointerType === 'touch') return;
          hovering.current = false;
          choose(0, false);
        }}
      >
        {projects.map(({ title, slug }, i) => (
          <li key={slug} data-active={i === active || undefined}>
            <h3>
              <LookLink
                slug={slug}
                place="projects"
                onFocus={() => choose(i, true)}
                onBlur={() => choose(i, false)}
                onPointerEnter={(e) => {
                  if (e.pointerType === 'touch') return;
                  hovering.current = true;
                  choose(i, true);
                }}
              >
                {title}
              </LookLink>
            </h3>
          </li>
        ))}
      </ul>
      <OvalButton href="#collection">View more</OvalButton>
    </section>
  );
}
