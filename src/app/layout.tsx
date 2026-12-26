import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import 'lenis/dist/lenis.css';
import { RouteWatcher } from '@/components/RouteWatcher';
import { GLProvider } from '@/gl/GLProvider';
import '@/styles/tokens.css';
import '@/styles/base.css';
import { describe } from '@/lib/share';
import { sans, script, serif, serifItalic } from './fonts';

export const metadata: Metadata = {
  // For share images. Vercel's own address is used unless NEXT_PUBLIC_SITE_URL is set.
  metadataBase: process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : undefined,
  ...describe(
    'Everything Hangs: a fashion designer’s portfolio',
    'An individual, luxury approach to fashion design. Selected projects, the Anna Lymson collection, and design services from first sketch to sample.',
    'home',
  ),
};

export const viewport: Viewport = { themeColor: '#EEEAE7' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${serifItalic.variable} ${sans.variable} ${script.variable}`}>
      <body>
        {children}
        <GLProvider />
        <RouteWatcher />
      </body>
    </html>
  );
}
