import { Arrow } from '@/components/Arrow';
import { contact, credit } from '@/content/site';
import s from './Footer.module.css';

export function Footer() {
  return (
    <footer className={s.footer}>
      <div className={s.hello}>
        <h2>We would love to hear from you</h2>
        <ul className={s.social}>
          {contact.social.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      </div>
      <address className={s.address}>
        <p>
          {contact.address[0]}
          <br />
          {contact.address[1]}
        </p>
        <p className={s.direct}>
          <a href={`tel:${contact.phone.replace(/\D/g, '')}`}>{contact.phone}</a>
          <a href={`mailto:${contact.email}`}>{contact.email}</a>
        </p>
      </address>
      <div className={s.legal}>
        <ul>
          {contact.legal.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
        <a className={s.credit} href={credit.href}>{credit.text}</a>
      </div>
      <a className={s.up} href="#top" aria-label="Back to top">
        <Arrow length={52} />
      </a>
    </footer>
  );
}
