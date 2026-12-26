import type { ImageName } from './site';

export interface Look {
  slug: string;
  name: string;
  image: ImageName;
  line: string;
  sentence: string;
}

export const designer = 'Designer Anna Lymson';

/** The six runway looks come first, in order, then the two project-only looks. */
export const looks: Look[] = [
  {
    slug: 'black-tiers',
    name: 'Black tiers',
    image: 'look-01',
    line: 'Evening couture fashion show / 2023',
    sentence: 'Tier over tier of black ruffles, cut high at the front and left to pool behind.',
  },
  {
    slug: 'the-doorway',
    name: 'The doorway',
    image: 'look-02',
    line: 'Magnolia collection / 2023',
    sentence: 'A short gold dress that holds its own against a very large door.',
  },
  {
    slug: 'night-garden',
    name: 'Night garden',
    image: 'look-03',
    line: 'Annual collection / 2023',
    sentence: 'Small dark flowers scattered over a sheer skirt that moves before you do.',
  },
  {
    slug: 'burgundy',
    name: 'Burgundy',
    image: 'look-04',
    line: 'Annual collection / 2023',
    sentence: 'One deep red from crown to hem, close to the body until it reaches the floor.',
  },
  {
    slug: 'lantern-light',
    name: 'Lantern light',
    image: 'look-05',
    line: 'Casual collection / 2023',
    sentence: 'Blush satin and a long veil, made to be seen from behind.',
  },
  {
    slug: 'beadwork',
    name: 'Beadwork',
    image: 'look-06',
    line: 'Casual collection / 2023',
    sentence: 'Strands of fine beading looped over lace, each one free to swing.',
  },
  {
    slug: 'simple-figure',
    name: 'Simple figure',
    image: 'mannequin',
    line: 'Selected project',
    sentence: 'A flower-covered bodice and loose tulle, still on the dress form.',
  },
  {
    slug: 'graphics',
    name: 'Graphics',
    image: 'graffiti',
    line: 'Selected project',
    sentence: 'Plain white, so the wall can do the talking.',
  },
];

export const runwayLooks = looks.slice(0, 6);

export const findLook = (slug: string) => looks.find((look) => look.slug === slug);

export const nextLook = (look: Look) => looks[(looks.indexOf(look) + 1) % looks.length]!;
