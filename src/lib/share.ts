import type { Metadata } from 'next';

export const siteName = 'Everything Hangs';

/** Title, description and share image for one route. Images are 1200 × 630 files in public/share. */
export function describe(title: string, description: string, image: string): Metadata {
  const images = [{ url: `/share/${image}.jpg`, width: 1200, height: 630 }];
  return {
    title,
    description,
    openGraph: { title, description, images, siteName, type: 'website' },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}
