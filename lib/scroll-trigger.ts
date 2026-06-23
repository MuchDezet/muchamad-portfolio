import type { ScrollTrigger as ScrollTriggerType } from "gsap/ScrollTrigger";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Refresh ScrollTrigger positions and complete animations for elements
 * already in the viewport. Needed for layout-persistent sections (CTA/Footer)
 * during client-side route changes in Next.js.
 */
export function refreshScopedScrollTriggers(
  root: HTMLElement | null,
  options?: { delay?: number }
) {
  const run = () => {
    ScrollTrigger.refresh();

    requestAnimationFrame(() => {
      ScrollTrigger.getAll().forEach((trigger: ScrollTriggerType) => {
        const anim = trigger.animation;
        if (!anim || trigger.progress > 0) return;

        const triggerEl = trigger.trigger;
        if (!(triggerEl instanceof Element) || !root?.contains(triggerEl)) return;

        const rect = triggerEl.getBoundingClientRect();
        const inView = rect.top < window.innerHeight * 0.95 && rect.bottom > 0;
        if (inView) {
          anim.progress(1);
        }
      });
    });
  };

  const delay = options?.delay ?? 0;
  if (delay > 0) {
    return window.setTimeout(run, delay);
  }

  run();
  return undefined;
}
