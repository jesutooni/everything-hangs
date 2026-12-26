import { Cormorant_Garamond, Pinyon_Script, Urbanist } from 'next/font/google';

export const serif = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-serif',
  display: 'swap',
});

export const serifItalic = Cormorant_Garamond({
  subsets: ['latin'],
  weight: '400',
  style: 'italic',
  variable: '--font-serif-italic',
  display: 'swap',
  preload: false,
});

export const sans = Urbanist({
  subsets: ['latin'],
  weight: ['400', '500', '900'],
  variable: '--font-sans',
  display: 'swap',
});

export const script = Pinyon_Script({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-script',
  display: 'swap',
});
