import { SwayImage } from '@/components/SwayImage';
import s from './KnitRail.module.css';

export function KnitRail() {
  return (
    <section className={s.knits} aria-label="Knitwear rail">
      <SwayImage name="knits" sizes="(min-width: 900px) 100vw, 220vw" />
    </section>
  );
}
