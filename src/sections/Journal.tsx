import { ClothImage } from '@/components/ClothImage';
import { journal, journalMeta } from '@/content/site';
import s from './Journal.module.css';

export function Journal() {
  return (
    <section className={s.journal} id="journal" aria-label="Journal">
      {journal.map(({ title, image }) => (
        <article key={title}>
          <div className={s.photo}>
            <ClothImage name={image} sizes="(min-width: 900px) 30vw, 92vw" />
          </div>
          <p className={s.meta}>
            <time dateTime={journalMeta.date}>{journalMeta.dateText}</time> / {journalMeta.rest}
          </p>
          <h2>{title}</h2>
        </article>
      ))}
    </section>
  );
}
