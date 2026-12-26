import { Arrow } from '@/components/Arrow';
import { HangingText } from '@/components/HangingText';
import { contact } from '@/content/site';
import s from './Contact.module.css';

export function Contact() {
  return (
    <section className={s.contact} id="contact" aria-labelledby="contact-title">
      <a className={s.link} href={`mailto:${contact.email}`}>
        <h2 id="contact-title"><HangingText>{contact.title}</HangingText></h2>
        <span className={s.track}>
          <span className={s.arrow}><Arrow length={15} strokeWidth={1.4} /></span>
        </span>
      </a>
    </section>
  );
}
