// The hackathon win, as every surface states it: hero card, homepage chapter 05,
// About, Person JSON-LD and the PlanTrace record all read these fields.

export const HACKATHON = {
  event: "Davao Student Startup Summit 4: Hackathon Edition",
  organizer: "DICE (Davao Interschool Computer Enthusiasts)",
  occasion: "Davao Startup Week 2026",
  dates: "November 14–15, 2026",
  teamName: "On the Spot",
  members: [
    { name: "Hans Amoguis", role: "development" },
    { name: "Catherine Arnado", role: "pitch and slides" },
    { name: "Aaron Seth Nagtalon", role: "demo video" },
  ],
  result: "Overall Champion",
  /** As Hans gave it on 2026-12-19. */
  field: "7 entries (6 teams, 1 solo)",
  projectSlug: "plantrace",
  descriptor: "a plan consistency checker for city LGUs",
} as const;

export const HACKATHON_AWARD = `${HACKATHON.result}, ${HACKATHON.event} (November 2026)`;

/** Labelled moments of the build night. Each points at the commit that closed
 *  the step, so its time is read from the snapshot and cannot drift from its tick. */
export const BUILD_NIGHT_MOMENTS: readonly { sha: string; label: string }[] = [
  { sha: "6a01da9", label: "Spec written" },
  { sha: "6289e2c", label: "Skeleton deployed" },
  { sha: "03b9f1a", label: "Demo city seeded" },
  { sha: "422e29d", label: "AI upload and extraction" },
  { sha: "2ac07e6", label: "Planner review table" },
  { sha: "7710b1a", label: "Duplicate, orphan and zone checks" },
  { sha: "7c9e3b0", label: "CCC matrix" },
];

/** Not a commit: the freeze time documented in PlanTrace's PRD §1. */
export const CODE_FREEZE = { at: "2026-11-15T06:29:00+08:00", label: "Code freeze" } as const;
