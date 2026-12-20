import type { CSSProperties } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { HomepageSceneFrame } from "@/components/frames";
import HandoffLink from "@/components/shell/HandoffLink";
import BuildNightDrawEffect from "@/components/motion/BuildNightDrawEffect";
import { SECTION_IDS } from "@/lib/anchor-navigation";
import { axisFraction, axisPoint, tickReach, type AxisOrientation } from "@/lib/build-night";
import type { HomepageHackathonProjection } from "@/lib/content/homepage-projections";

interface SceneHackathonProps {
  data: HomepageHackathonProjection;
}

/** Axis length in viewBox units. The SVG stretches to its box; strokes stay 1px. */
const LENGTH = 1000;
/** Cross-axis width of the drawing, in px and viewBox units alike. */
const BAND = 40;

const STROKE = {
  stroke: "currentColor",
  strokeWidth: 1,
  vectorEffect: "non-scaling-stroke",
} as const;

/**
 * The build night as a dimension line: one tick per commit, longer marks for the
 * moments, the code freeze in signal red. Server-rendered complete; BuildNightDraw
 * only animates it in where motion is allowed.
 */
function BuildNightAxis({ data, orientation, className }: { data: HomepageHackathonProjection; orientation: AxisOrientation; className: string }) {
  const horizontal = orientation === "horizontal";
  const mid = BAND / 2;
  // A tick of half-length `reach` across the axis at time `at`.
  const cross = (at: string, reach: number) => {
    const { x, y } = axisPoint(at, data.start, data.end, orientation, LENGTH);
    return horizontal
      ? { x1: x, x2: x, y1: mid - reach, y2: mid + reach }
      : { x1: mid - reach, x2: mid + reach, y1: y, y2: y };
  };

  return (
    <svg
      aria-hidden="true"
      data-build-night={orientation}
      viewBox={horizontal ? `0 0 ${LENGTH} ${BAND}` : `0 0 ${BAND} ${LENGTH}`}
      preserveAspectRatio="none"
      className={`pointer-events-none absolute overflow-visible ${className}`}
    >
      <line
        data-build-axis=""
        pathLength={1}
        {...(horizontal ? { x1: 0, x2: LENGTH, y1: mid, y2: mid } : { x1: mid, x2: mid, y1: 0, y2: LENGTH })}
        // No non-scaling-stroke here: with pathLength, Chromium would apply the dash in
        // screen pixels and stop the drawn line short of a wider axis. The cross-axis
        // scale is 1 (BAND units in a BAND px box), so the stroke stays 1px anyway.
        stroke="currentColor"
        strokeWidth={1}
        className="text-[color:var(--cs-structural-line-strong)]"
      />
      <g className="text-[color:var(--cs-text-secondary)]">
        {data.ticks.map(({ at, lines }, index) => (
          <line
            key={`${at}-${index}`}
            data-build-tick=""
            data-at={axisFraction(at, data.start, data.end)}
            data-lines={lines}
            {...cross(at, tickReach(lines, data.maxLines))}
            {...STROKE}
          />
        ))}
      </g>
      {data.moments.map((moment) => (
        <line
          key={moment.at}
          data-build-moment=""
          data-at={axisFraction(moment.at, data.start, data.end)}
          data-build-freeze={moment.freeze ? "" : undefined}
          {...cross(moment.at, moment.freeze ? mid : 13)}
          {...STROKE}
          strokeWidth={moment.freeze ? 2 : 1}
          className={moment.freeze ? "text-[color:var(--cs-signal)]" : "text-[color:var(--cs-text-primary)]"}
        />
      ))}
    </svg>
  );
}

export default function SceneHackathon({ data }: SceneHackathonProps) {
  const { result } = data;

  return (
    <HomepageSceneFrame
      id={SECTION_IDS.hackathon}
      sceneNumber="05"
      heading="Hackathon"
      surface="foundation"
      ownsHeading
      className="relative isolate overflow-clip"
    >
      <div className="hp-grid">
        <header className="col-span-4 md:col-span-8 lg:col-span-8">
          <p className="font-[family-name:var(--font-mono)] text-xs uppercase tracking-widest text-[color:var(--cs-text-secondary)]">
            05 · Hackathon
          </p>
          <h2
            id={`${SECTION_IDS.hackathon}-heading`}
            className="mt-4 font-[family-name:var(--font-display)] text-[clamp(2.25rem,5vw,4rem)] font-black uppercase leading-none tracking-tighter text-[color:var(--cs-text-primary)]"
          >
            {data.heading}
          </h2>
          <p className="mt-6 max-w-[58ch] text-base leading-relaxed text-[color:var(--cs-text-secondary)]">
            {data.intro}
          </p>
        </header>

        {/* Vertical below md: time runs down a fixed-height axis tall enough that the
            closest moments (36 of 548 minutes apart) keep their labels apart.
            From md: horizontal, labels alternating above and below, the last ones
            allowed into the right margin the axis leaves free. */}
        <div data-build-drawing="" className="col-span-4 md:col-span-8 lg:col-span-12 mt-12 md:mt-0 md:py-36 md:mr-[9%]">
          <div className="relative h-[60rem] md:h-10">
            <BuildNightAxis data={data} orientation="vertical" className="left-0 top-0 h-full w-10 md:hidden" />
            <BuildNightAxis data={data} orientation="horizontal" className="inset-0 hidden h-full w-full md:block" />
            <ol className="absolute inset-y-0 left-14 right-0 md:inset-0">
              {data.moments.map((moment, index) => (
                <li
                  key={moment.at}
                  data-at={axisFraction(moment.at, data.start, data.end)}
                  style={{ "--at": axisFraction(moment.at, data.start, data.end) } as CSSProperties}
                  className={`absolute left-0 right-0 top-[calc(var(--at)*100%)] -translate-y-2 md:right-auto md:left-[calc(var(--at)*100%)] md:w-[13%] md:translate-y-0 ${
                    index % 2 === 0 ? "md:top-auto md:bottom-[calc(100%+1rem)]" : "md:top-[calc(100%+1rem)]"
                  }`}
                >
                  <time
                    dateTime={moment.at}
                    className={`block font-[family-name:var(--font-mono)] text-xs tracking-widest ${
                      moment.freeze ? "text-[color:var(--cs-signal-text)]" : "text-[color:var(--cs-text-primary)]"
                    }`}
                  >
                    {moment.time}
                  </time>
                  <span
                    className={`mt-1 block text-sm leading-snug ${
                      moment.freeze ? "font-medium text-[color:var(--cs-signal-text)]" : "text-[color:var(--cs-text-secondary)]"
                    }`}
                  >
                    {moment.label}
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <BuildNightDrawEffect containerSelector="#hackathon [data-build-drawing]" />
        </div>

        {/* The axis ends here: its line continues down the result block's edge. */}
        <div
          data-build-result=""
          className="col-span-4 md:col-span-8 lg:col-span-12 ml-5 mt-0 border-l border-[color:var(--cs-structural-line-strong)] pl-8 pt-10 md:mt-0 md:ml-auto md:mr-[9%] md:w-[min(28rem,100%)] md:border-l-0 md:border-r md:pl-0 md:pr-8 md:pt-0 md:text-right"
        >
          <Image
            src={result.photo.image}
            alt={result.photo.alt}
            sizes="(min-width: 768px) 28rem, 90vw"
            className="mb-6 h-auto w-full border border-[color:var(--cs-structural-line)]"
          />
          <h3 className="font-[family-name:var(--font-display)] text-3xl font-black uppercase leading-tight tracking-tight text-[color:var(--cs-text-primary)]">
            {result.value}
          </h3>
          <p className="mt-1 font-[family-name:var(--font-mono)] text-xs uppercase tracking-widest text-[color:var(--cs-text-secondary)]">
            of {result.field}
          </p>
          <p className="mt-3 text-base leading-relaxed text-[color:var(--cs-text-primary)]">
            {result.event} · {result.dates}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-[color:var(--cs-text-secondary)]">{result.organizedBy}</p>
          <p className="mt-4 text-sm leading-relaxed text-[color:var(--cs-text-secondary)]">
            Team {result.teamName}: {result.members.map(({ name, role }) => `${name}, ${role}`).join(" · ")}
          </p>
          <HandoffLink
            href={result.projectHref}
            className="mt-4 inline-flex min-h-11 items-center gap-2 font-[family-name:var(--font-mono)] text-xs uppercase tracking-widest text-[color:var(--cs-signal-text)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--cs-focus-ring)]"
          >
            {result.projectLinkLabel}
            <ArrowUpRight size={12} aria-hidden="true" />
          </HandoffLink>
        </div>
      </div>
    </HomepageSceneFrame>
  );
}
