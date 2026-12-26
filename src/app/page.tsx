import { Menu } from '@/components/Menu';
import { Contact } from '@/sections/Contact';
import { Footer } from '@/sections/Footer';
import { Hero } from '@/sections/Hero';
import { Journal } from '@/sections/Journal';
import { KnitRail } from '@/sections/KnitRail';
import { Marquee } from '@/sections/Marquee';
import { Projects } from '@/sections/Projects';
import { RailZoom } from '@/sections/RailZoom';
import { Runway } from '@/sections/Runway';
import { Services } from '@/sections/Services';
import { Swatches } from '@/sections/Swatches';

export default function Home() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Menu />
      <main id="main">
        <Hero />
        <Marquee />
        <RailZoom />
        <Projects />
        <Runway />
        <KnitRail />
        <Services />
        <Swatches />
        <Journal />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
