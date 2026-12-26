import type { Place } from '@/gl/registry';
import { flight } from './motion';

export interface Spot {
  slug: string;
  place: Place;
}

type Phase = 'idle' | 'leaving' | 'flying';

/**
 * Carries a look's photo from one page to the next.
 * leaving: the photo lifts and the rest fades to ivory. The route then changes.
 * flying: the new page's photo has taken over the plane, which moves to its place.
 * Browser back and forward skip straight to flying, since the page has already changed.
 */
class Transition {
  phase: Phase = 'idle';
  lifted: Spot | null = null;
  origin: Spot | null = null;
  arrived = false;
  refocusing = false;
  cut = false;
  /** How many look pages deep the next one is, counted from the landing page. */
  depth: number | undefined;
  veil: HTMLElement | null = null;
  canFly: ((spot: Spot) => boolean) | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;

  get busy() {
    return this.phase !== 'idle';
  }

  leave(spot: Spot, go: () => void) {
    if (this.busy) return;
    this.set('leaving');
    this.lifted = spot;
    this.fade(1, flight.leave);
    this.timer = setTimeout(() => {
      go();
      this.timer = setTimeout(() => this.land(), flight.patience * 1000);
    }, flight.leave * 1000);
  }

  arrive() {
    clearTimeout(this.timer);
    this.arrived = true;
    if (!this.canFly) this.land();
  }

  fly() {
    this.arrived = false;
    this.lifted = null;
    this.set('flying');
    this.fade(0, flight.arrive, 1);
  }

  land() {
    clearTimeout(this.timer);
    this.arrived = this.cut = false;
    this.lifted = null;
    if (this.phase === 'leaving') this.fade(0, flight.arrive);
    this.set('idle');
  }

  private set(phase: Phase) {
    this.phase = phase;
    const { dataset } = document.documentElement;
    if (phase === 'idle') delete dataset.flight;
    else dataset.flight = phase;
  }

  private fade(to: number, seconds: number, from?: number) {
    const { veil } = this;
    if (!veil) return;
    const start = from ?? getComputedStyle(veil).opacity;
    for (const running of veil.getAnimations()) running.cancel();
    veil.style.opacity = String(to);
    veil.animate({ opacity: [start, to] }, { duration: seconds * 1000, easing: 'ease-out' });
  }
}

export const transition = new Transition();

export const lookDepth = (): number | undefined => window.history.state?.lookDepth;
