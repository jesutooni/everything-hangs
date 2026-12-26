import Image from 'next/image';
import { type ImageName, photo } from '@/content/site';

interface Props {
  name: ImageName;
  sizes: string;
  priority?: boolean;
}

export function Picture({ name, sizes, priority = false }: Props) {
  const { src, alt, position } = photo(name);
  return (
    <Image
      src={src}
      alt={alt}
      sizes={sizes}
      quality={85}
      preload={priority}
      style={{ objectPosition: position }}
    />
  );
}
