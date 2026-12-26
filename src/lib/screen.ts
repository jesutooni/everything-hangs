let wide: MediaQueryList | undefined;

/** Whether the phone layout is showing. The same query as in the CSS: phones on their side get the wide one. */
export function isNarrow() {
  wide ??= matchMedia('(min-width: 900px) or ((min-width: 560px) and (orientation: landscape))');
  return !wide.matches;
}
