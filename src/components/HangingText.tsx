'use client';

import { type CSSProperties, useEffect, useRef } from 'react';
import { onFrame } from '@/lib/frame';
import { type KernedFont, kern } from '@/lib/kerning';
import { hanging } from '@/lib/motion';
import { distanceToPointer, input } from '@/lib/pointer';
import { clamp, Spring, soften } from '@/lib/spring';
import s from './HangingText.module.css';

interface Props {
  children: string;
  font?: KernedFont;
  whole?: boolean;
  /** Swings to rest when the page opens. The number is this text's place in the order, from the left. */
  intro?: number;
}

export function HangingText({ children: text, font = 'serif', whole = false, intro }: Props) {
  const root = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const letters = [...el.querySelectorAll<HTMLElement>('[data-letter]')].map((node, i) => ({
      node,
      spring: new Spring(),
      x: 0,
      y: 0,
      sway: Math.sin(i * 2.4 + 1),
    }));
    let width = 0;
    let size = 0;

    const measure = (box: DOMRect) => {
      width = box.width;
      size = Number.parseFloat(getComputedStyle(el).fontSize);
      for (const letter of letters) {
        letter.x = letter.node.offsetLeft + letter.node.offsetWidth / 2;
        letter.y = letter.node.offsetTop + letter.node.offsetHeight / 2;
      }
    };
    const rest = () => {
      for (const { node, spring } of letters) {
        spring.x = spring.v = 0;
        node.style.transform = '';
      }
    };

    const stop = onFrame({
      rest,
      frame(delta) {
        const box = el.getBoundingClientRect();
        if (box.bottom < 0 || box.top > innerHeight) return;
        if (box.width !== width) measure(box);
        const push = input.active ? clamp(input.velocityX, hanging.maxSpeed) * hanging.strength : 0;
        const gust = input.touch ? clamp(input.scrollVelocity, hanging.maxSpeed) * hanging.scroll : 0;
        for (const { node, spring, x, y, sway } of letters) {
          let force = gust * sway;
          if (push) {
            const away = distanceToPointer(box.left + x, box.top + y) / (hanging.radius * size);
            if (away < 3) force += push * Math.exp(-away * away);
          }
          if (spring.resting && Math.abs(force) < 1) {
            if (spring.x) node.style.transform = '';
            spring.x = spring.v = 0;
            continue;
          }
          spring.update(delta, force);
          // Pushed to the right, a hanging letter's foot goes right: anticlockwise.
          node.style.transform = `rotate(${(-soften(spring.x, hanging.limit)).toFixed(2)}deg)`;
        }
      },
    });
    return () => {
      stop();
      rest();
    };
  }, [text]);

  let index = 0;
  const letter = (content: string, space = 0) => (
    <span
      key={index}
      data-letter=""
      className={s.letter}
      style={{ marginLeft: space ? `${space}em` : undefined, '--i': (intro ?? 0) + index++ } as CSSProperties}
    >
      {content}
    </span>
  );

  return (
    <>
      <span className="visually-hidden">{text}</span>
      <span ref={root} aria-hidden="true" className={`${s.text} ${intro === undefined ? '' : s.intro}`}>
        {whole
          ? letter(text)
          : text.split(' ').map((word, w) => (
              <span key={word}>
                {w > 0 && ' '}
                <span className={s.word}>{[...word].map((c, i) => letter(c, kern(font, word[i - 1], c)))}</span>
              </span>
            ))}
      </span>
    </>
  );
}
