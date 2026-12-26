import { ServiceIcon } from '@/components/ServiceIcon';
import { services } from '@/content/site';
import s from './Services.module.css';

export function Services() {
  return (
    <section className={s.services} id="services" aria-labelledby="services-title">
      <h2 id="services-title">{services.title}</h2>
      <ul className={s.grid}>
        {services.items.map(({ label, icon, text }) => (
          <li key={label} className={s.item}>
            <ServiceIcon name={icon} className={s.icon} />
            <p>{text}</p>
            <h3>{label}</h3>
          </li>
        ))}
      </ul>
    </section>
  );
}
