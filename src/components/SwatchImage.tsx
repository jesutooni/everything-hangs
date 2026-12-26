'use client';

import type { ComponentProps, PointerEvent } from 'react';
import { held } from '@/gl/registry';
import { motion } from '@/lib/frame';
import { Picture } from './Picture';
import { StageImage } from './StageImage';
import s from './SwatchImage.module.css';

const release = (e: PointerEvent<HTMLElement>) => {
  held.img = null;
  delete e.currentTarget.dataset.held;
};

export function SwatchImage(picture: ComponentProps<typeof Picture>) {
  return (
    <div
      className={s.swatch}
      onPointerDown={(e) => {
        if (!motion.running || e.button !== 0) return;
        held.img = e.currentTarget.querySelector('img');
        e.currentTarget.dataset.held = '';
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
    >
      <StageImage name={picture.name} kind="swatch" layer="back">
        <Picture {...picture} />
      </StageImage>
    </div>
  );
}
