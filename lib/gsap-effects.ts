// lib/gsap-effects.ts

/**
 * GSAP/ScrollTrigger effect modules — scoped scroll-linked depth.
 * S5 §10, S6 §8.3
 *
 * INVARIANTS:
 * - Only compositor-friendly transforms (translateY)
 * - No layout changes, no document reflow
 * - No pin spacers, no scroll locking
 * - Scoped trigger creation with explicit container boundary
 * - Teardown returns targets to valid state
 * - Never starts while Framer entrance is in-progress on same node
 * - Max 3 simultaneous scroll-linked compositions per frame
 */

import { gsap, ScrollTrigger } from "./gsap";
import { DISTANCE_BUDGET, type MotionTier } from "./motion-budget";

export interface GSAPEffectCleanup {
  /** Kill all timelines, triggers, and restore targets */
  destroy: () => void;
}

export interface HeroParallaxTargets {
  /** Container/section element for trigger boundary and layer lookup */
  containerEl: HTMLElement;
  /** Active motion tier — selects the distance budget */
  tier: MotionTier;
}

/** Layers opt in via `data-parallax-speed`, a multiple of the 18px budget. */
const PARALLAX_LAYER_SELECTOR = "[data-parallax-speed]";

/**
 * Hero parallax: each marked layer moves at a restrained relative speed
 * as the user scrolls through the identity scene.
 *
 * Negative speeds move UP (nearer planes), positive move DOWN (farther
 * planes). Text-bearing layers stay within ±1.0; decorative layers may
 * reach ±1.7 since nothing is read off them.
 *
 * - Bounded to container height — clean release at boundary
 * - Base distance: DISTANCE_BUDGET.heroParallax[tier] (72px desktop, 60px short)
 *
 * S5 §10.1: "Portrait, oversized professional name... may move at
 * restrained relative speeds."
 */
export function createHeroParallax(targets: HeroParallaxTargets): GSAPEffectCleanup {
  const { containerEl, tier } = targets;
  const distance = DISTANCE_BUDGET.heroParallax[tier];
  if (!distance) return { destroy: () => {} };

  const layers = Array.from(
    containerEl.querySelectorAll<HTMLElement>(PARALLAX_LAYER_SELECTOR),
  );

  // One ScrollTrigger for the whole scene: every layer shares the same
  // trigger/start/end, so N triggers would mean N identical measurement and
  // scrub passes per frame. Layers ride a single timeline at position 0.
  const timeline = gsap.timeline({
    scrollTrigger: {
      trigger: containerEl,
      start: "top top",
      end: "bottom top",
      scrub: 0.8,
    },
  });

  layers.forEach((el) => {
    const speed = Number(el.dataset.parallaxSpeed) || 0;
    timeline.to(el, { y: distance * speed, ease: "none" }, 0);
  });

  return {
    destroy: () => {
      timeline.scrollTrigger?.kill();
      timeline.kill();
      if (layers.length) gsap.set(layers, { y: 0 });
    },
  };
}

export interface EvidenceDepthTargets {
  /** The image/frame element to apply depth to */
  targetEl: HTMLElement;
  /** Container element for trigger boundary */
  containerEl: HTMLElement;
  /** Direction: positive = moves down relative to content, negative = up */
  direction?: 1 | -1;
}

/**
 * Evidence depth: a selected screenshot or portrait frame moves at a
 * restrained bounded speed relative to its text companion.
 *
 * S5 §10.2: "Smaller depth relationships may appear in one or more
 * flagship screenshot/frame relationships; the personal-scene portrait."
 */
export function createEvidenceDepth(targets: EvidenceDepthTargets): GSAPEffectCleanup {
  const { targetEl, containerEl, direction = -1 } = targets;
  const distance = DISTANCE_BUDGET.parallax["full-desktop"] * 0.7; // ~12.6px — subtle

  const tween = gsap.to(targetEl, {
    y: distance * direction,
    ease: "none",
    scrollTrigger: {
      trigger: containerEl,
      start: "top 80%",
      end: "bottom 20%",
      scrub: 1,
    },
  });

  return {
    destroy: () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      gsap.set(targetEl, { y: 0 });
    },
  };
}

export interface BuildNightDrawTargets {
  /** The drawing wrapper: holds both axis SVGs (only one displays) and drives the trigger. */
  containerEl: HTMLElement;
}

/**
 * Chapter 05 build night: the axis draws along, and each commit tick and moment
 * label appears where its `data-at` (fraction of the night) puts it on the
 * timeline, so the draw replays the night at its real pace. Scrubbed, so it
 * reverses on the way back. Only stroke-dashoffset, opacity and a few px of y
 * change, never layout. One timeline per layout: only the displayed axis animates.
 *
 * From md the drawing is a single line, so a jump to the chapter (hero card, nav)
 * lands with it in view but only partly scrubbed. On that arrival the rest of the
 * night plays once; scrubbing takes over again when the visitor scrolls past
 * either end of the range, where the drawing is already finished or undrawn.
 */
export function createBuildNightDraw({ containerEl }: BuildNightDrawTargets): GSAPEffectCleanup {
  const labels = [...containerEl.querySelectorAll<HTMLElement>("ol > li[data-at]")];
  const mm = gsap.matchMedia();
  const at = (el: Element) => Number((el as HTMLElement | SVGElement).dataset.at) * 0.99;

  const range = { trigger: containerEl, start: "top 85%", end: "bottom 60%" };

  const build = (orientation: "horizontal" | "vertical") => () => {
    const svg = containerEl.querySelector<SVGElement>(`svg[data-build-night="${orientation}"]`);
    if (!svg) return;
    const tl = gsap.timeline({ scrollTrigger: { ...range, scrub: 1 } });
    tl.fromTo(svg.querySelector("[data-build-axis]"), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1, ease: "none", autoRound: false }, 0);
    for (const mark of svg.querySelectorAll("[data-build-tick], [data-build-moment]")) {
      tl.fromTo(mark, { opacity: 0 }, { opacity: 1, duration: 0.01, ease: "none" }, at(mark));
    }
    for (const label of labels) {
      tl.fromTo(label, { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.03, ease: "none" }, Math.min(at(label), 0.97));
    }
    if (orientation === "horizontal") return finishOnArrival(tl);
  };

  const finishOnArrival = (tl: gsap.core.Timeline) => {
    const scrub = tl.scrollTrigger;
    const section = containerEl.closest<HTMLElement>("section");
    if (!scrub || !section) return;
    let armed = false;
    let fallback = 0;
    // Made after the matchMedia handler ran, so its revert does not see them.
    let finish: gsap.core.Tween | undefined;
    let resume: ScrollTrigger | undefined;
    const disarm = () => {
      armed = false;
      clearTimeout(fallback);
      ScrollTrigger.removeEventListener("scrollEnd", play);
    };
    const play = () => {
      // A scrollEnd from before the smooth scroll began reports progress 0: wait on.
      if (!armed || scrub.progress <= 0) return;
      disarm();
      if (scrub.progress >= 1) return;
      scrub.disable(false);
      finish = gsap.to(tl, { progress: 1, duration: 1.4 * (1 - tl.progress()), ease: "power1.inOut" });
      const handBack = () => {
        resume?.kill();
        scrub.enable();
      };
      resume = ScrollTrigger.create({ ...range, onLeave: handBack, onLeaveBack: handBack });
    };
    const onFocus = (event: FocusEvent) => {
      if (event.target !== section) return;
      armed = true;
      // The smooth scroll that precedes the focus is usually still running.
      ScrollTrigger.addEventListener("scrollEnd", play);
      fallback = window.setTimeout(disarm, 2000);
    };
    section.addEventListener("focus", onFocus);
    return () => {
      section.removeEventListener("focus", onFocus);
      ScrollTrigger.removeEventListener("scrollEnd", play);
      clearTimeout(fallback);
      finish?.kill();
      resume?.kill();
    };
  };

  // Matches the md breakpoint where the axis turns horizontal.
  mm.add("(min-width: 768px)", build("horizontal"));
  mm.add("(max-width: 767.98px)", build("vertical"));

  return { destroy: () => mm.revert() };
}

/**
 * Refresh all ScrollTrigger instances — call after route change or
 * layout shift. Debounced internally by ScrollTrigger.
 */
export function refreshScrollTriggers(): void {
  ScrollTrigger.refresh();
}

/**
 * Kill all active ScrollTrigger instances — call on route unmount.
 */
export function killAllScrollTriggers(): void {
  ScrollTrigger.getAll().forEach((t) => t.kill());
}
