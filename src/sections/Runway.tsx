'use client';

import { useLayoutEffect, useRef } from 'react';
import { ClothImage } from '@/components/ClothImage';
import { HangingText } from '@/components/HangingText';
import { LookLink } from '@/components/LookLink';
import { Thread } from '@/components/Thread';
import { designer, runwayLooks } from '@/content/looks';
import { collection } from '@/content/site';
import { pin, registry } from '@/gl/registry';
import { motion, onFrame } from '@/lib/frame';
import { runway } from '@/lib/motion';
import { cameraAt, depthOf, fadeBetween, progressFor } from '@/lib/runway';
import { isNarrow } from '@/lib/screen';
import { transition } from '@/lib/transition';
import s from './Runway.module.css';

/** Must match the media query that lays the section out as a runway. */
const RUNWAY = '(prefers-reduced-motion: no-preference) and (scripting: enabled)';

export function Runway() {
  const root = useRef<HTMLElement>(null);

  // Before paint, so that coming back from a look page never shows the looks out of place.
  useLayoutEffect(() => {
    const section = root.current;
    const stage = section?.querySelector<HTMLElement>('[data-stage]');
    if (!section || !stage || !matchMedia(RUNWAY).matches) return;
    const find = (name: string) => stage.querySelector<HTMLElement>(`[data-part="${name}"]`)!;
    const intro = find('intro');
    const loops = find('loops');
    const looks = [...stage.querySelectorAll<HTMLElement>('[data-part="look"]')].map((el) => ({
      el,
      photo: el.querySelector<HTMLElement>('[data-part="photo"]')!,
      captions: [...el.querySelectorAll<HTMLElement>('[data-part="caption"]')],
      img: el.querySelector('img')!,
    }));
    const travel = () => section.offsetHeight - stage.offsetHeight;

    const place = () => {
      const { top, bottom } = section.getBoundingClientRect();
      const { clientWidth: width, clientHeight: height } = stage;
      if (top > height || bottom < 0) {
        pin.hold('runway', false);
        return;
      }
      pin.hold('runway', top <= 0 && bottom >= height);
      const camera = cameraAt(Math.min(Math.max(-top / travel(), 0), 1));
      const narrow = isNarrow();

      const titled = 1 - fadeBetween(camera, ...runway.titleFade);
      intro.style.transform = `translateZ(${Math.min(camera, runway.passed)}px)`;
      loops.style.transform = `translateZ(${Math.min(camera * runway.loopSpeed, runway.passed)}px)`;
      for (const part of [intro, loops]) {
        part.style.opacity = String(titled);
        part.style.visibility = titled ? '' : 'hidden';
      }

      looks.forEach(({ el, photo, captions, img }, i) => {
        // Behind the camera, perspective would turn a photo inside out, so it stops just short.
        const z = Math.min(camera - depthOf(i), runway.passed);
        const { x, y } = runway.places[i]!;
        const across = x * width * (narrow ? runway.narrow : 1);
        el.style.transform = `translate(-50%, -50%) translate3d(${across.toFixed(1)}px, ${(y * height).toFixed(1)}px, ${z.toFixed(1)}px)`;
        const alpha = fadeBetween(z, ...runway.arrive) * (1 - fadeBetween(z, ...runway.pass));
        const near = fadeBetween(z, ...runway.captionArrive) * (1 - fadeBetween(z, ...runway.captionPass));
        photo.style.opacity = String(alpha);
        for (const caption of captions) caption.style.opacity = String(near);
        el.style.pointerEvents = alpha > 0.4 ? '' : 'none';
        for (const entry of registry.photos) if (entry.img === img) entry.alpha = alpha;
      });
    };
    const rest = () => {
      pin.hold('runway', false);
      for (const el of [intro, loops, ...looks.flatMap(({ el, photo, captions }) => [el, photo, ...captions])]) el.removeAttribute('style');
      for (const { img } of looks) for (const entry of registry.photos) if (entry.img === img) entry.alpha = undefined;
    };

    place();
    const stop = onFrame({ frame: place, rest });

    const focus = (e: FocusEvent) => {
      if (!(e.target instanceof HTMLElement) || transition.refocusing || !e.target.matches(':focus-visible')) return;
      const i = looks.findIndex(({ el }) => el.contains(e.target as Node));
      if (i < 0) return;
      const y = section.getBoundingClientRect().top + scrollY + progressFor(depthOf(i)) * travel();
      requestAnimationFrame(() => motion.scrollTo?.(y));
    };
    section.addEventListener('focusin', focus);
    return () => {
      section.removeEventListener('focusin', focus);
      stop();
      rest();
    };
  }, []);

  return (
    <section ref={root} className={s.collection} id="collection" aria-labelledby="collection-title">
      <div className={s.stage} data-stage="">
        <div className={s.loops} data-part="loops">
          <Thread mirrored live="view" className={s.thread} />
        </div>
        <div className={s.intro} data-part="intro">
          <p className={s.part}>{collection.part}</p>
          <p className={s.name}>{collection.label}</p>
          <p className={s.lead}>{collection.intro}</p>
          <h2 id="collection-title">
            <span className={`${s.line} ${s.casual}`}><HangingText>Casual</HangingText></span>{' '}
            <span className={`${s.line} ${s.and}`}><HangingText whole>&amp;</HangingText></span>{' '}
            <span className={`${s.line} ${s.haute}`}><HangingText>haute</HangingText></span>{' '}
            <span className={`${s.line} ${s.couture}`}><HangingText>couture</HangingText></span>{' '}
            <span className={`${s.line} ${s.fashion}`}><HangingText font="sans">fashion</HangingText></span>
          </h2>
          <p className={s.text}>{collection.text}</p>
        </div>
        <ol className={s.looks}>
          {runwayLooks.map(({ slug, name, image, line }, i) => (
            <li key={slug} className={s.look} data-part="look">
              <LookLink slug={slug} place="collection" label={`${name} / ${String(i + 1).padStart(2, '0')} ${line} ${designer}`}>
                <span className={s.number} data-part="caption">/ {String(i + 1).padStart(2, '0')}</span>{' '}
                <span className={s.photo} data-part="photo">
                  <ClothImage
                    name={image}
                    slug={slug}
                    place="collection"
                    order={runwayLooks.length - i}
                    sizes={i === 5 ? '96vw' : '(min-width: 900px) 48vw, 92vw'}
                  />
                </span>
                <span className={s.caption} data-part="caption">
                  <span className={s.meta}>{line}</span>{' '}
                  <span className={s.designer}>{designer}</span>
                </span>
              </LookLink>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
