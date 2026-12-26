import type { ComponentProps } from 'react';
import type { StagePhoto } from '@/gl/registry';
import { Picture } from './Picture';
import { StageImage } from './StageImage';

type Props = ComponentProps<typeof Picture> &
  Pick<StagePhoto, 'slug' | 'place' | 'lively' | 'hidden' | 'order'> & { front?: boolean };

export function ClothImage({ front = false, slug, place, lively, hidden, order, ...picture }: Props) {
  return (
    <StageImage
      name={picture.name}
      kind="cloth"
      layer={front ? 'front' : 'back'}
      slug={slug}
      place={place}
      lively={lively}
      hidden={hidden}
      order={order}
    >
      <Picture {...picture} />
    </StageImage>
  );
}
