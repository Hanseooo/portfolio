"use client";

import { motion, type Variants } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { useAnchorConsumer } from "@/components/observation";
import { DESTINATIONS, getDestinationHref } from "@/lib/destinations";
import type { HomepageIdentityProjection } from "@/lib/content/homepage-projections";

const staggerItem: Variants = {
  initial: { opacity: 0, y: 16 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] }
  }
};

/**
 * The only client-requiring part of scene 01 — the staggered proof cards.
 * Kept as an island so SceneIdentity itself stays a server component.
 */
export default function HeroProofCards({
  proof,
}: {
  proof: HomepageIdentityProjection["immediateProof"];
}) {
  const { navigateToSection } = useAnchorConsumer();

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 border-b border-[color:var(--cs-structural-line)]">
      {proof.map((item, idx) => {
        const className = `flex flex-col justify-start p-4 md:p-5 lg:p-6 min-h-[104px] border-zinc-800 ${
          idx < proof.length - 1 ? 'border-b md:border-b-0 md:border-r' : ''
        }`;
        const content = (
          <>
          <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-widest text-zinc-400 mb-2 flex items-center gap-1.5">
            {item.attribution}
            {item.link && <ArrowDown size={10} aria-hidden="true" />}
          </span>
          <span className="font-[family-name:var(--font-display)] text-lg md:text-xl font-bold tracking-tight text-white leading-tight">
            {item.value}
          </span>
          <span className="mt-2 text-xs text-zinc-400">
            {item.label}
          </span>
          </>
        );
        if (!item.link) {
          return (
            <motion.div key={idx} variants={staggerItem} className={className}>
              {content}
            </motion.div>
          );
        }
        const { destination, accessibleName } = item.link;
        // Before hydration the plain fragment href gives the native jump to the chapter.
        return (
          <motion.a
            key={idx}
            variants={staggerItem}
            href={getDestinationHref(DESTINATIONS[destination])}
            aria-label={accessibleName}
            onClick={(event) => {
              if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              navigateToSection(destination);
            }}
            className={`${className} transition-colors hover:bg-white/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[color:var(--cs-focus-ring)]`}
          >
            {content}
          </motion.a>
        );
      })}
    </div>
  );
}
