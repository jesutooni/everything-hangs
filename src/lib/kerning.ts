/**
 * The fonts' own kerning, in em, for the pairs that occur in hanging headlines. Letters that move
 * separately lose it, so it is added back by hand. All other pairs, AP, LU and XU included, have none.
 */
export const kerning = {
  serif: { UA: -0.037, RY: -0.058, RO: -0.047, OA: -0.012, AC: -0.012, AU: -0.035, TO: -0.013 },
  sans: { CL: -0.02, FA: -0.07, AS: -0.06, ON: -0.015 },
} satisfies Record<string, Record<string, number>>;

export type KernedFont = keyof typeof kerning;

export function kern(font: KernedFont, before: string | undefined, letter: string) {
  const pairs: Record<string, number> = kerning[font];
  return before ? (pairs[(before + letter).toUpperCase()] ?? 0) : 0;
}
