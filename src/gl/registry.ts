import type { ImageName } from '@/content/site';

export interface StagePhoto {
  img: HTMLImageElement;
  name: ImageName;
  kind: 'cloth' | 'sway' | 'swatch';
  layer: 'back' | 'front';
  /** The look this photo leads to or shows. Photos of one look hand over to each other between pages. */
  slug?: string;
  place?: Place;
  lively?: boolean;
  hidden?: boolean;
  order?: number;
  alpha?: number;
}

export type Place = 'projects' | 'collection' | 'look' | 'next';

export const held: { img: HTMLImageElement | null } = { img: null };

const pinned = new Set<string>();

/** Sections say while they are pinned. The canvas then holds still with them, instead of moving with the page. */
export const pin = {
  hold(section: string, on: boolean) {
    if (on) pinned.add(section);
    else pinned.delete(section);
  },
  get active() {
    return pinned.size > 0;
  },
};

type Listener = () => void;

const photos = new Set<StagePhoto>();
const listeners = new Set<Listener>();
const announce = () => {
  for (const listener of listeners) listener();
};

export const registry = {
  photos: photos as ReadonlySet<StagePhoto>,
  add(photo: StagePhoto) {
    photos.add(photo);
    announce();
    return () => {
      photos.delete(photo);
      announce();
    };
  },
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
