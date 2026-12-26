import { Badge } from '@/components/Badge';
import { ClothImage } from '@/components/ClothImage';
import { HangingText } from '@/components/HangingText';
import { Thread } from '@/components/Thread';
import { Throwable } from '@/components/Throwable';
import { hero } from '@/content/site';
import s from './Hero.module.css';

export function Hero() {
  return (
    <section className={s.hero} id="top">
      <Thread live="load" className={s.thread} />
      <h1 className={s.title}>
        <span className={`${s.line} ${s.individual}`}><HangingText intro={1}>Individual</HangingText></span>{' '}
        <span className={`${s.line} ${s.luxury}`}><HangingText intro={6}>luxury</HangingText></span>{' '}
        <span className={`${s.line} ${s.approach}`}><HangingText intro={0}>approach</HangingText></span>{' '}
        <span className={`${s.line} ${s.to}`}><HangingText whole intro={6}>to</HangingText></span>{' '}
        <span className={`${s.line} ${s.clients}`}><HangingText font="sans" intro={7}>clients</HangingText></span>
      </h1>
      <Throwable className={`${s.photo} ${s.olive}`}>
        <ClothImage name="model-olive" sizes="(min-width: 900px) 7vw, 9vw" priority front />
      </Throwable>
      <Throwable className={`${s.photo} ${s.floral}`}>
        <ClothImage name="model-floral" sizes="(min-width: 900px) 7vw, 9vw" priority front />
      </Throwable>
      <Badge href="#rail" />
      <div className={s.story}>
        <h2 className={s.label}>{hero.label}</h2>
        <p>{hero.text}</p>
      </div>
    </section>
  );
}
