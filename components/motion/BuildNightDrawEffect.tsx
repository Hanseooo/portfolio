"use client";

import { useEffect, useRef } from "react";
import { useCapability } from "@/components/providers/CapabilityProvider";
import type { GSAPEffectCleanup } from "@/lib/gsap-effects";

/**
 * Scroll-linked draw for the chapter 05 build night. Tiers without structured
 * reveal (reduced motion, webviews) keep the finished server drawing.
 */
export default function BuildNightDrawEffect({ containerSelector }: { containerSelector: string }) {
  const { structuredReveal } = useCapability();
  const cleanupRef = useRef<GSAPEffectCleanup | null>(null);

  useEffect(() => {
    if (!structuredReveal) return;
    const containerEl = document.querySelector<HTMLElement>(containerSelector);
    if (!containerEl) return;

    let cancelled = false;
    // GSAP loads on demand, so tiers without the draw never download it.
    import("@/lib/gsap-effects").then(({ createBuildNightDraw }) => {
      if (cancelled) return;
      cleanupRef.current = createBuildNightDraw({ containerEl });
    });

    return () => {
      cancelled = true;
      cleanupRef.current?.destroy();
      cleanupRef.current = null;
    };
  }, [containerSelector, structuredReveal]);

  return null;
}
