import { SwatchImage } from '@/components/SwatchImage';
import { swatches } from '@/content/site';
import s from './Swatches.module.css';

export function Swatches() {
  return (
    <section className={s.swatches} aria-labelledby="swatches-title">
      <h2 id="swatches-title">{swatches.title}</h2>
      <ul className={s.line}>
        {swatches.items.map(({ name, image, text }) => (
          <li key={name} className={s.item}>
            <div className={s.cloth}>
              <SwatchImage name={image} sizes="(min-width: 900px) 20vw, 42vw" />
            </div>
            <h3>{name}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
