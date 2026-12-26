import type { Metadata } from 'next';
import { OvalLink } from '@/components/OvalButton';
import s from './not-found.module.css';

export const metadata: Metadata = { title: 'Nothing on this hanger: Everything Hangs' };

export default function NotFound() {
  return (
    <main className={s.page}>
      <p className={s.code}>404</p>
      <h1 className={s.title}>Nothing on this hanger</h1>
      <p>This page doesn’t exist, or has been moved to another rail.</p>
      <OvalLink href="/">Back home</OvalLink>
    </main>
  );
}
