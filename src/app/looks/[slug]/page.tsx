import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BackLink } from '@/components/BackLink';
import { ClothImage } from '@/components/ClothImage';
import { LookLink } from '@/components/LookLink';
import { Menu } from '@/components/Menu';
import { Throwable } from '@/components/Throwable';
import { designer, findLook, looks, nextLook } from '@/content/looks';
import { photo } from '@/content/site';
import { describe } from '@/lib/share';
import s from './page.module.css';

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export const generateStaticParams = () => looks.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const look = findLook((await params).slug);
  return look ? describe(`${look.name}: Everything Hangs`, look.sentence, look.slug) : {};
}

export default async function LookPage({ params }: Props) {
  const look = findLook((await params).slug);
  if (!look) notFound();
  const next = nextLook(look);
  const { width, height } = photo(look.image).src;
  const { width: nextWidth, height: nextHeight } = photo(next.image).src;

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Menu />
      <main id="main" className={s.page}>
        <article className={s.look}>
          <Throwable reach={70} className={s.photo} style={{ '--ratio': width / height }}>
            <ClothImage name={look.image} slug={look.slug} place="look" lively priority sizes="(min-width: 900px) 58vw, 100vw" />
          </Throwable>
          <div className={s.text} data-arrives="">
            <h1 className={s.name} tabIndex={-1}>{look.name}</h1>
            <p className={s.line}>{look.line}</p>
            <p className={s.designer}>{designer}</p>
            <p className={s.sentence}>{look.sentence}</p>
            <BackLink slug={look.slug} />
          </div>
        </article>
        <LookLink slug={next.slug} place="next" className={s.next}>
          <span className={s.nextText} data-arrives="">
            <span className={s.nextLabel}>Next look</span>
            <span className={s.nextName}>{next.name}</span>
          </span>
          <span className={s.nextPhoto} style={{ aspectRatio: Math.min(nextWidth / nextHeight, 0.9) }}>
            <ClothImage name={next.image} slug={next.slug} place="next" sizes="(min-width: 900px) 34vw, 62vw" />
          </span>
        </LookLink>
      </main>
    </>
  );
}
