import type { ComponentProps } from 'react';
import { Picture } from './Picture';
import { StageImage } from './StageImage';

export function SwayImage(picture: ComponentProps<typeof Picture>) {
  return (
    <StageImage name={picture.name} kind="sway" layer="back">
      <Picture {...picture} />
    </StageImage>
  );
}
