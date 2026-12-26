import type { StaticImageData } from 'next/image';
import bag from '../../public/images/bag.webp';
import fabricDenim from '../../public/images/fabric-denim.webp';
import fabricSilk from '../../public/images/fabric-silk.webp';
import fabricTulle from '../../public/images/fabric-tulle.webp';
import fabricWool from '../../public/images/fabric-wool.webp';
import graffiti from '../../public/images/graffiti.webp';
import knits from '../../public/images/knits.webp';
import look01 from '../../public/images/look-01.webp';
import look02 from '../../public/images/look-02.webp';
import look03 from '../../public/images/look-03.webp';
import look04 from '../../public/images/look-04.webp';
import look05 from '../../public/images/look-05.webp';
import look06 from '../../public/images/look-06.webp';
import mannequin from '../../public/images/mannequin.webp';
import modelFloral from '../../public/images/model-floral.webp';
import modelOlive from '../../public/images/model-olive.webp';
import rail from '../../public/images/rail.webp';
import suit from '../../public/images/suit.webp';

export interface Photo {
  src: StaticImageData;
  alt: string;
  position?: string;
}

/**
 * Every photo on the site, by role. Replace a file, or its import, to swap a photo.
 */
export const images = {
  'model-olive': { src: modelOlive, alt: 'Smiling woman in a dark green top with one hand over her face' },
  'model-floral': { src: modelFloral, alt: 'Cream wrap dress printed with red flowers' },
  rail: { src: rail, alt: 'Cream and red knitwear and cream trousers hanging on two rails behind a rubber plant' },
  mannequin: { src: mannequin, alt: 'Flower-covered bodice and tulle skirt on a dress form by a tall window' },
  knits: { src: knits, alt: 'Knitwear in cream, sand and rust hanging from a rail beside pampas grass' },
  suit: { src: suit, alt: 'Cream suit jacket with a red flower at the lapel' },
  bag: { src: bag, alt: 'Belted beige trench coat, one cuff raised to the collar' },
  graffiti: { src: graffiti, alt: 'White top and tied white trousers against a wall of black line drawings' },
  'look-01': { src: look01, alt: 'Black tiered gown with a high front hem and a long train' },
  'look-02': { src: look02, alt: 'Short gold dress in a tall, ornate doorway' },
  'look-03': { src: look03, alt: 'Sheer black gown scattered with small flowers, its skirt lifted to one side' },
  'look-04': { src: look04, alt: 'Fitted burgundy gown with a long train, worn with a crown of red flowers' },
  'look-05': { src: look05, alt: 'Blush satin gown and long veil seen from behind, under lanterns' },
  'look-06': { src: look06, alt: 'Close view of beaded strands looped across embroidered lace' },
  'fabric-silk': { src: fabricSilk, alt: 'Ivory silk with soft, shining folds' },
  'fabric-wool': { src: fabricWool, alt: 'Rust wool in a thick, open weave' },
  'fabric-tulle': { src: fabricTulle, alt: 'Layers of sheer white tulle' },
  'fabric-denim': { src: fabricDenim, alt: 'Blue denim with a slanting weave' },
} satisfies Record<string, Photo>;

export type ImageName = keyof typeof images;

export const photo = (name: ImageName): Photo => images[name];

export const menu = [
  { label: 'Projects', id: 'projects' },
  { label: 'Collection', id: 'collection' },
  { label: 'Services', id: 'services' },
  { label: 'Journal', id: 'journal' },
  { label: 'Contact', id: 'contact' },
];

export const hero = {
  label: 'Our story',
  text: 'A fashion store, also known as a clothing store or boutique, is a retail establishment that specializes in selling clothing, footwear, and fashion accessories to customers.',
  badge: 'Scroll to explore',
};

export const marquee = 'Fashion design';

export const railHint = { cursor: 'Run your cursor along the rail', touch: 'Swipe across the rail' };

export const projects: { title: string; image: ImageName; slug: string }[] = [
  { title: 'Simple figure', image: 'mannequin', slug: 'simple-figure' },
  { title: 'Graphics', image: 'graffiti', slug: 'graphics' },
  { title: 'Black & white', image: 'look-03', slug: 'night-garden' },
  { title: 'Colors', image: 'look-04', slug: 'burgundy' },
  { title: 'New design', image: 'look-02', slug: 'the-doorway' },
];

export const collection = {
  part: 'Part II',
  label: 'Collection',
  intro: 'From elegant evening gowns to casual chic, our collection caters to every style and occasion',
  text: 'Captivate the room in this stunning fashion dress. Crafted with exquisite attention to detail, it effortlessly blends modern trends with timeless elegance.',
};

export const services = {
  title: 'Our fashion design services include:',
  items: [
    {
      label: 'Sketches',
      icon: 'starburst',
      text: 'We bring your concepts to life through detailed sketches and illustrations, ensuring that you have a clear visual representation of the final design.',
    },
    {
      label: 'Direction',
      icon: 'weave',
      text: 'Our designers will work closely with you to understand your ideas, inspirations, and preferences. We’ll help you develop a clear vision for your fashion project.',
    },
    {
      label: 'Fabrics',
      icon: 'circles',
      text: 'We carefully choose fabrics and materials that align with your design concept, considering factors like texture, color, and functionality.',
    },
    {
      label: 'Patterns',
      icon: 'twist',
      text: 'Our expert pattern makers create precise templates to ensure the perfect fit and construction of your garments or accessories.',
    },
    {
      label: 'Samples',
      icon: 'strokes',
      text: 'We create prototypes and samples to refine your designs, making adjustments as needed to achieve the desired look and feel.',
    },
  ],
} as const;

export const swatches: { title: string; items: { name: string; image: ImageName; text: string }[] } = {
  title: 'Four ways to fall',
  items: [
    { name: 'Silk', image: 'fabric-silk', text: 'The first to move and the last to settle.' },
    { name: 'Wool', image: 'fabric-wool', text: 'Slow to start. Falls in one deep fold.' },
    { name: 'Tulle', image: 'fabric-tulle', text: 'Mostly air. It drifts more than it drops.' },
    { name: 'Denim', image: 'fabric-denim', text: 'Stiff at first. Swings in one piece.' },
  ],
};

export const journal: { title: string; image: ImageName }[] = [
  { title: 'Join us on a journey of creativity and style', image: 'suit' },
  { title: 'What a trench coat teaches about structure', image: 'bag' },
  { title: 'Wearing white against a loud wall', image: 'graffiti' },
];

export const journalMeta = { date: '2023-03-10', dateText: 'March 10, 2023', rest: 'Creative / by Jane Cooper' };

export const contact = {
  title: 'Get in touch',
  email: 'hello@example.com',
  phone: '(252) 555-0126',
  address: ['2972 Westheimer Rd. Santa', 'Ana, Illinois 85486'],
  social: ['Telegram', 'Instagram', 'Facebook'],
  legal: ['Privacy Policy', 'Terms & Conditions'],
};

export const credit = {
  text: 'Concept project. Original layout from the Figma Community.',
  href: 'https://www.figma.com/design/zCAEozejWJiGSdSAPofs8i/Fashion-designer---website--Community-',
};
