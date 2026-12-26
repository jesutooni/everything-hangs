import type { ReactNode } from 'react';
import { Stitched } from './Stitched';

const C = 32;
const f = (n: number) => n.toFixed(2);
const at = (angle: number, radius: number) =>
  `${f(C + radius * Math.cos(angle))} ${f(C + radius * Math.sin(angle))}`;
const turn = (count: number) => Array.from({ length: count }, (_, i) => (i / count) * Math.PI * 2);

const starburst = turn(13).map((a) => (
  <path pathLength={1} key={a} d={`M${at(a - 0.2, 11)}L${at(a - 0.06, 29)}L${at(a + 0.3, 17)}Z`} />
));

const circles = turn(10).map((a) => {
  const ring = 19.5;
  const r = 10;
  const step = (Math.PI * 2) / 10;
  const half = ring * Math.sin(step / 2);
  const reach = Math.sqrt(r * r - half * half);
  const mid = ring * Math.cos(step / 2);
  const next = a + step / 2;
  return <path pathLength={1} key={a} d={`M${at(next, mid + reach)}A${r} ${r} 0 1 0 ${at(next, mid - reach)}`} />;
});

const twist = turn(5).map((a) => (
  <path pathLength={1}
    key={a}
    d={`M${at(a, 19)}A18 18 0 0 1 ${at(a + 1.6, 27.5)}A25 25 0 0 0 ${at(a, 19)}Z`}
  />
));

const icons = {
  starburst,
  circles,
  twist,
  weave: (
    <>
      <path pathLength={1} d="M8 6H3V24H45V15H36V52H40M44 52H57V40H9V52H24V6H14" />
      <rect pathLength={1} x="45" y="2" width="7" height="7" rx="1" />
      <path pathLength={1} d="M52 24H57M3 58H10" />
    </>
  ),
  strokes: (
    <>
      <circle pathLength={1} cx="8" cy="9" r="3" />
      <circle pathLength={1} cx="50" cy="13" r="7.5" />
      <path pathLength={1} d="M53 20C56 25 53 27 50 30L41 39C37 43 41 47 45 43C50 38 55 43 51 47L39 59C35 62 32 59 34 56C36 52 32 49 28 52C20 58 13 49 20 42L28 34C32 29 27 26 24 29C18 34 10 27 16 20L26 9C34 1 44 9 37 16L33 20C30 24 34 28 38 24L43 18" />
      <path pathLength={1} d="M3 45L14 34C17 31 20 34 17 37L6 48C3 51 0 48 3 45Z" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export function ServiceIcon({ name, className }: { name: keyof typeof icons; className?: string }) {
  return (
    <Stitched
      className={className}
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      {icons[name]}
    </Stitched>
  );
}
