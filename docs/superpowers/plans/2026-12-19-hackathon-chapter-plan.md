# Plan: hackathon win (hero proof, chapter 05 evidence drawing, PlanTrace record)

2026-12-19 · Spec: `docs/superpowers/specs/2026-12-19-hackathon-chapter-design.md` (all sections; acceptance IDs AC-01 to AC-20) · Docket: `docs/dockets/portfolio-refresh-docket.md`, amendment 2026-12-19

## Goal

Show Hans's Overall Champion win on hanseo.tech in four places that all read one record: the hero's middle proof card (US-01), a new homepage chapter 05 "Hackathon" that draws the build night from real PlanTrace commit times (US-02), a PlanTrace project page (US-03), and Person/project JSON-LD, the sitemap and one About sentence (US-04).

**Out of scope** (spec): the resume PDF, naming Chantal Pino, a write-up page, `llms.txt`, a new share image, any change to the three homepage flagships.

## Execution note

Follow the tasks in order. The spec governs acceptance. Where the checkout disproves a step, verify the discrepancy, make the smallest correction that keeps the agreed behavior, note it in the task, and continue. A change to agreed behavior or scope needs Hans's decision: stop that task, name what it blocks, and carry on with the others. Tick a box only after observing its check. Planned checks below are not evidence until run.

Commands (from `AGENTS.md`, checked against `package.json`): `pnpm test` (= `vitest run`), `pnpm lint`, `pnpm build`, `pnpm dev`. Browser checks run as `playwright-cli run-code --filename=.playwright-cli/<name>.cjs` against `pnpm dev` on `http://localhost:3000` (`playwright-cli` is installed globally). Pre-merge: `pnpm test && pnpm lint && pnpm build`.

Work on a branch `feat/hackathon-chapter` off `main`. The uncommitted `CONTEXT.md`, docket amendment and `docs/superpowers/` belong to this change: commit them on the branch.

## Blockers

| ID | What is missing | Blocks | How it clears |
|---|---|---|---|
| OD-1 | Hans approves Appendix B copy | Final values of the hero card text, chapter heading and intro line, result block, About sentence. Build with the Appendix B literals now; if Hans changes them, change the literals in `lib/hackathon.ts` / the projection and the matching test literals | Hans's answer |
| B-1 (resolved 2026-12-19: images supplied) | `app/assets/projects/plantrace/` does not exist (checked 2026-12-19) | Task 8 (record needs `heroImage`, `gallery`, `ogImageSrc`) and therefore the merge, since the chapter links to `/projects/plantrace` | Hans adds the images |
| OD-7 (resolved: certificate photo left out, see Task 8) | The spec wants the certificate photo "captioned with what the certificate says". `Project.gallery` is `StaticImageData[]` and the page builds alt text as "`<title>` — screenshot N" (`components/routes/ProjectEvidenceBody.tsx:28-31`). There is no caption or per-image alt anywhere | The certificate image in Task 8 only. Screenshots ship without it | Hans picks: (a) add optional per-image alt/caption to `Project.gallery` entries (interface change across `lib/projects.ts`, `lib/content/detail-projections.ts`, `ProjectEvidenceBody`); (b) leave the certificate photo out of the gallery. Recommended: (a), since the caption is the agreed requirement and alt text helps every gallery |

OD-4 (team photo) was first resolved as "ship without it", then reversed on 2026-12-19: consent given, `team-group.webp` ships (Task 8 notes).

## Corrections to the spec found in the checkout

1. **Focus target.** The spec says focus lands on the chapter heading. Existing anchor navigation focuses the element whose id is the fragment, the `<section id="…">`, which is `aria-labelledby` its heading (`lib/anchor-navigation.ts:132-139`, `components/observation/useAnchorConsumer.ts:46-53`; `confirmed-defects-check.cjs:51` asserts `activeElement.id === location.hash.slice(1)`). SH-06 says "as with existing chapters", so the new chapter does the same: focus lands on `section#hackathon`, whose accessible name is its heading.
2. **Browser checks that assert six chapters:** only `homepage-restructure-check.cjs:36-37` and `confirmed-defects-check.cjs:45-46`. `navigation-touch-check.cjs` asserts "03 Capabilities" only and needs no change.
3. **Stale check, not touched:** `r1-content-check.cjs` asserts the old "5 · live products" proof (line 26) but already fails on `supporting-record-*` selectors that no component renders. Leave it; mention it in the final report.
4. **Required `Project` fields the spec does not list:** `subtitle`, `ogImageSrc`, `technicalDecisions`. Use `subtitle: "A plan consistency checker for city LGUs"` (SH-04 descriptor; it also feeds the meta description and JSON-LD `description`), `technicalDecisions: []` (the Decisions section and its nav entry hide when empty, `app/projects/[slug]/page.tsx:26`), and `ogImageSrc` pointing at the hero file.
5. **Award on the project page (AC-13)** has no slot: `Project` has no award field. Task 8 adds an optional `award` field. This is the mechanism for an agreed AC, not new scope.
6. **Snapshot facts checked 2026-12-19** with `gh api` at head `d70a91e`: 101 commits, 67 non-merge, first `2026-11-14T21:56:39+08:00`, last `2026-11-15T07:04:08+08:00`, hourly counts exactly as the spec table. Use the **committer** date (3 commits differ from author date; neither choice changes the hourly counts). Two pairs of commits share a second (03:36:47 and 04:07:34, +08:00): their ticks coincide; the DOM still holds 101 ticks.

## Shared interfaces (named here so tasks agree)

| Name | File | Produced by | Consumed by |
|---|---|---|---|
| `PLANTRACE_COMMITS: readonly { sha: string; at: string }[]` (oldest first, `at` ISO with `+08:00`) | `lib/plantrace-commits.ts` (new) | Task 1 | Task 2 |
| `HACKATHON`, `HACKATHON_AWARD`, `BUILD_NIGHT_MOMENTS`, `CODE_FREEZE` | `lib/hackathon.ts` (new) | Task 1 | Tasks 2, 6, 7, 8 |
| `getHomepageHackathon(): HomepageHackathonProjection` | `lib/content/homepage-projections.ts` | Task 2 | Task 4 |
| `axisFraction(at, start, end)`, `axisPoint(at, start, end, orientation, length)` | `lib/build-night.ts` (new) | Task 3 | Tasks 4, 5 |
| `"scene-hackathon"` destination, `SECTION_IDS.hackathon = "hackathon"` | `lib/destinations.ts`, `lib/anchor-navigation.ts` | Task 4 | Tasks 6, 7, 8 |
| `createBuildNightDraw()` | `lib/gsap-effects.ts` | Task 5 | `BuildNightDrawEffect` |
| `ProofFigure.link?: { destination: DestinationId; accessibleName: string }` | `lib/content/types.ts` | Task 6 | `HeroProofCards` |
| `Project.award?: { text: string; href: string }` | `lib/projects.ts` | Task 8 | project page |

Times shown as `HH:MM` are sliced from the ISO string (`at.slice(11, 16)`). Never format with `Date` getters: the server runs in UTC and the client in the visitor's zone, which would shift labels and cause a hydration mismatch. Positions use `Date.parse(at)`, which honors the offset.

---

## Task 1 · Event record and commit snapshot

> **Done 2026-12-19** (`ca1a44e`). 101 entries, first/last and all 11 hourly counts match; all 7 moment SHAs present. Lint exit 0 (26 warnings, all pre-existing, none in new files).

Outcome: one record holds the SH-01 facts, and the commit snapshot is committed. No UI change.

- [x] Generate the snapshot, pinned to head `d70a91e9c0e8c78ac44df0d52e6f8a23e381d14c` so later pushes to `main` cannot change it. Write the raw list to a scratch directory outside the repo (`$SCRATCH` below):
  ```bash
  gh api --paginate "repos/Hanseooo/PlanTrace/commits?sha=d70a91e9c0e8c78ac44df0d52e6f8a23e381d14c&per_page=100" \
    --jq '.[] | [.sha[0:7], .commit.committer.date] | @tsv' > "$SCRATCH/pt.tsv"
  ```
  Convert each UTC time to `+08:00` and write `lib/plantrace-commits.ts`, oldest first, with a header comment naming the repo, head SHA, capture date, "committer dates", and the command above.
- [x] Verify the file before using it: 101 entries; first `{ sha: "6a01da9", at: "2026-11-14T21:56:39+08:00" }`; last `{ sha: "d70a91e", at: "2026-11-15T07:04:08+08:00" }`; counts per hour `21:1 22:2 23:22 00:3 01:5 02:8 03:18 04:25 05:11 06:4 07:2`. Any mismatch: stop and report, do not edit the data.
- [x] Create `lib/hackathon.ts` beside `lib/experience.ts`:
  - `HACKATHON` with the SH-01 literals: event `"Davao Student Startup Summit 4: Hackathon Edition"`, organizer `"DICE (Davao Interschool Computer Enthusiasts)"`, occasion `"Davao Startup Week 2026"`, dates `"November 14–15, 2026"`, team name `"On the Spot"`, members `["Hans Amoguis", "Catherine Arnado", "Aaron Seth Nagtalon"]`, result `"Overall Champion"`, project slug `"plantrace"`, descriptor `"a plan consistency checker for city LGUs"`.
  - `HACKATHON_AWARD = "Overall Champion, Davao Student Startup Summit 4: Hackathon Edition (November 2026)"`, built from `HACKATHON` fields.
  - `BUILD_NIGHT_MOMENTS`, each a commit SHA and label (SH-02: a moment points at a commit, so its time cannot drift from its tick):

    | sha | label |
    |---|---|
    | `6a01da9` | Spec written |
    | `6289e2c` | Skeleton deployed |
    | `03b9f1a` | Demo city seeded |
    | `422e29d` | AI upload and extraction |
    | `2ac07e6` | Planner review table |
    | `7710b1a` | Duplicate, orphan and zone checks |
    | `7c9e3b0` | CCC matrix |

  - `CODE_FREEZE = { at: "2026-11-15T06:29:00+08:00", label: "Code freeze" }` with a comment citing PlanTrace PRD §1 (not a commit).
- [x] `pnpm lint` exits 0.

## Task 2 · Chapter projection (Vitest, seam 1)

> **Done** (`ca1a44e`). Red: `TypeError: getHomepageHackathon is not a function`. Green 2/2. Broken on purpose (04:23 → 04:24 in the snapshot): red on the moment times.

Outcome: `getHomepageHackathon()` returns the drawing's data, proven against spec literals.

- [x] Red: add to `lib/content/homepage-projections.test.ts` a `describe("build night")` that calls `getHomepageHackathon()` and expects:
  - `ticks.length === 101`, `ticks[0] === "2026-11-14T21:56:39+08:00"`, `ticks[100] === "2026-11-15T07:04:08+08:00"`, `start`/`end` equal to those two, `commitCount === 101`;
  - `moments.map(m => [m.time, m.label])` equal to, in order: `["21:56","Spec written"]`, `["00:17","Skeleton deployed"]`, `["01:30","Demo city seeded"]`, `["03:07","AI upload and extraction"]`, `["04:23","Planner review table"]`, `["04:59","Duplicate, orphan and zone checks"]`, `["05:38","CCC matrix"]`, `["06:29","Code freeze"]`, and only the last has `freeze: true`.
  Run `pnpm test lib/content/homepage-projections.test.ts`. Expected red: `getHomepageHackathon` is not exported.
- [x] Implement `getHomepageHackathon()` in `homepage-projections.ts` under a new `// ─── Scene 05: Hackathon` banner, following `requireProject`'s pattern: a moment whose SHA is missing from `PLANTRACE_COMMITS` throws. Shape:
  ```ts
  interface HomepageHackathonProjection {
    heading: string;          // Appendix B: "One night. One build."
    intro: string;            // Appendix B line under the heading
    start: string; end: string;
    ticks: string[];          // every commit `at`, oldest first
    commitCount: number;
    moments: { at: string; time: string; label: string; freeze?: true }[];
    result: { value: string; event: string; dates: string; organizedBy: string;
              teamName: string; members: readonly string[]; projectHref: string; projectLinkLabel: string };
  }
  ```
  Result strings come from `HACKATHON` (Appendix B: "Organized by DICE, opening Davao Startup Week 2026", "See PlanTrace", `projectHref: "/projects/plantrace"`). Update the file's header comment from "six homepage scenes" to "seven".
- [x] Rerun the command: green. Existing hero test still green.

## Task 3 · Axis geometry (Vitest, seam 2)

> **Done** (`ca1a44e`). Red: `Cannot find module './build-night'`. Green 2/2. Broken on purpose (x/y swapped): 2 failed.

Outcome: one pure function places a time on the axis for both orientations.

- [x] Red: create `lib/build-night.test.ts` (style of `lib/construction-site.test.ts`), with `start = "2026-11-14T21:56:39+08:00"`, `end = "2026-11-15T07:04:08+08:00"`, length 1000:
  - `axisPoint(start, …, "horizontal", 1000)` → `{ x: 0, y: 0 }`; `axisPoint(end, …, "horizontal", 1000)` → `{ x: 1000, y: 0 }`; `axisPoint(end, …, "vertical", 1000)` → `{ x: 0, y: 1000 }`.
  - Freeze `"2026-11-15T06:29:00+08:00"`: `axisFraction` ≈ `0.93583` (`toBeCloseTo(…, 4)`; hand-worked: 30 741 s of a 32 849 s span), and it lies between `05:38:40` (≈ `0.84389`) and `07:04:08` (1) in both orientations.
  Run `pnpm test lib/build-night.test.ts`. Expected red: module not found.
- [x] Implement `lib/build-night.ts`: `axisFraction` = `(Date.parse(at) - Date.parse(start)) / (Date.parse(end) - Date.parse(start))`; `axisPoint` puts `fraction * length` on x (horizontal) or y (vertical). Nothing else.
- [x] Rerun: green.

## Task 4 · Chapter 05 static drawing and seven-chapter navigation

> **Done** (`59bc692`). Red: `#hackathon` not found; restructure "Wrong section order"; defects "must contain all seven chapters". Green: `hackathon-check` static pass at 1440/768/375/320 × light/dark.
> - **OD-5: `md`.** At 768 all eight labels render horizontally with no overlap, clipping or truncation (measured). The 04:23 and 05:38 labels come within a few px and "Duplicate, orphan and zone checks" wraps to four lines; switching to `lg` is one prefix change if Hans finds it cramped.
> - **Drift:** there is no "03 · TECH STACK" eyebrow (removed in `e7366f4`). Kept the "05 · Hackathon" mono eyebrow anyway as the chapter's number; drop it if Hans prefers.
> - **Pre-existing failures, not caused here** (same errors with this work stashed): `homepage-restructure-check.cjs` fails at "Last Selected Work link" (the GitHub panel now comes last) and points at port 3123; `confirmed-defects-check.cjs` times out waiting for `.hm-grid` (heatmap does not render in local dev). With only the stale link assertion skipped in a scratch copy, the restructure check passes in full (7 rail entries, active state, order, reveals, clean console). The defects check passes its seven-chapter loop, including `activeElement.id === "hackathon"`, before the heatmap step.
> - `innerText` applies `uppercase`, so the result-block assertion reads `textContent`.

Outcome: the server renders the finished drawing as chapter 05; nav and mobile menu list seven chapters. Covers AC-05, AC-06, AC-07, AC-09, AC-10, AC-11 (static parts).

Files: `lib/destinations.ts`, `lib/anchor-navigation.ts`, `components/homepage/HomepageChapterNav.tsx`, `components/homepage/ScenePresence.tsx` (`sceneNumber="06"`), `components/homepage/SceneContact.tsx` (`sceneNumber="07"`), `components/homepage/index.ts`, `app/page.tsx`, new `components/homepage/SceneHackathon.tsx`, `.playwright-cli/homepage-restructure-check.cjs`, `.playwright-cli/confirmed-defects-check.cjs`, new `.playwright-cli/hackathon-check.cjs`.

- [x] Red (existing checks, updated, never loosened): in both existing checks change the list to `["01 Identity", "02 Selected Work", "03 Capabilities", "04 Experience", "05 Hackathon", "06 Presence", "07 Contact"]` and the count to 7 (fix the "six" messages too). Run both against `pnpm dev`; expected red: rail has 6 entries / no "Go to section 05 Hackathon" button. The rail only shows from 1680px (`app/globals.css:262`); keep the viewport those checks already use.
- [x] Red (new check, static part): write `.playwright-cli/hackathon-check.cjs` in the house style (`pipeline-check.cjs`: function expression, `assert`, console and pageerror collected, clean console asserted at the end). With `page.emulateMedia({ reducedMotion: "reduce" })` so the static drawing is what is measured, for widths 1440, 768, 375, 320 and both themes (set the theme the way `theme-transition-check.cjs` does):
  - `#hackathon` exists and is labelled by its heading.
  - The visible drawing has exactly 101 `[data-build-tick]` elements, all inside `aria-hidden` markup. At 1440 the axis is horizontal: the first tick's left edge equals the axis start and the last tick's right edge the axis end (±1px); the freeze marker's x lies between the 05:38 and 07:04 markers. At 375 and 320 the axis is vertical (tick y increases with time) and no horizontal scroll (`scrollWidth <= innerWidth`).
  - `#hackathon ol` has 8 items whose text, in order, contains the US-02 times and labels; the chapter text contains "101 commits".
  - No two moment labels' bounding rects intersect, at any width; none is clipped by the viewport.
  - At 768: record whether the layout is horizontal or vertical (OD-5 decides by this measurement, see below).
  - The freeze marker's computed color equals `--cs-signal` (light `#E10600`, dark `#00E5FF`); no other element in the chapter uses a color outside the `--cs-*` tokens (check stroke/fill/color of the drawing's elements against the token values).
  - The chapter's text has no `/\bS[0-6]\b/` match and no "slice".
  - The result block has "Overall Champion", the full event name, "November 14–15, 2026", "On the Spot" and the three names, and a link to `/projects/plantrace`; no `<img>` in the result block (OD-4).
  Run it; expected red: `#hackathon` not found.
- [x] Register the chapter: add `"scene-hackathon"` to `DestinationId` and `DESTINATIONS` (`fragment: "hackathon"`, label `"05 Hackathon"`, accessibleName `"Go to section 05 Hackathon"`); renumber Presence to `"06 Presence"` / "Go to section 06 Presence" and Contact to `"07 Contact"` / "Go to section 07 Contact"; insert it after `scene-experience` in `HOMEPAGE_CHAPTER_SEQUENCE`. Add `hackathon: "hackathon"` to `SECTION_IDS`. In `HomepageChapterNav.tsx` add `SECTION_IDS.hackathon` after experience in `OBSERVED_IDS` and extend `CHAPTER_NUMBERS` to `"07"`. `MobileMenu` maps `HOMEPAGE_CHAPTER_SEQUENCE`, so it follows.
- [x] Build `SceneHackathon` as a **server component** (the drawing must be complete in server HTML, SH-03), rendered in `app/page.tsx` between `SceneExperience` and `ScenePresence` with `data={getHomepageHackathon()}`:
  - `HomepageSceneFrame` with `id={SECTION_IDS.hackathon}`, `sceneNumber="05"`, `heading="Hackathon"`, `ownsHeading`, and a visible `h2 id="hackathon-heading"` with the Appendix B heading, preceded by a mono "05 · Hackathon" eyebrow as Tech Stack shows "03 · TECH STACK". Intro line under it. Surface `foundation`; settle the field in the visual pass (at most one dominant field, docket R3).
  - **Ticks and axis:** inline SVGs drawn from `axisPoint` over `data.ticks`, in the dimension-line vocabulary of `components/geometry` (`STROKE`-style hairlines, `vector-effect: non-scaling-stroke`, `currentColor`), `aria-hidden="true"`. Two SVGs, one per orientation, toggled by a breakpoint class (`hidden md:block` / `md:hidden` or the `lg` pair, per OD-5). Server markup cannot know the viewport, so the orientation switch must be CSS. Each tick is a `<line data-build-tick>`; the axis is `<line data-build-axis pathLength="1">` (Task 5 animates it). Moment markers (`data-build-moment`) are longer ticks; the freeze marker uses `text-[color:var(--cs-signal)]`.
  - **Labels = the text equivalent (SH-06):** one HTML `<ol>` of the 8 moments, each `<li>` with `<time dateTime={at}>{time}</time>` and the label, positioned with a `--at` custom property set to `axisFraction(...)`: `left: calc(var(--at) * 100%)` in the horizontal layout, `top: calc(var(--at) * 100%)` in the vertical one, beside the axis at full width. Horizontal: alternate labels above and below the axis, give them a max width so same-side neighbours cannot overlap (the closest moments are 36 min apart, about 85px at 1300px), left-align the first and right-align the last so neither overflows. Vertical: give the axis a fixed height so the smallest gap (04:23 → 04:59, 36 of 548 minutes) is taller than one wrapped label block, i.e. height ≥ about 15.2 × label block height.
  - "101 commits" appears as visible text from `data.commitCount` (e.g. in the intro or an axis caption).
  - **Result block** at the axis end: the Appendix B lines from `data.result`, and a `HandoffLink` "See PlanTrace" to `data.result.projectHref` with the site's focus ring class. No photo.
  - No layout values that depend on JS: everything above is final in server HTML.
- [x] **OD-5:** run the check at 768. If horizontal labels fit without overlap or truncation, switch at `md`; otherwise switch at `lg`. Record which in this task.
- [x] Rerun all three checks: green. Expected: 7 rail entries with correct active state and focus on `#hackathon`; the new static assertions pass at all widths and both themes.

## Task 5 · Scroll-linked draw (GSAP)

> **Done** (`cd498fd`). Red: "Drawing must start undrawn: {dash:0, hidden:0}". Green at 1440 and 375: dashoffset 1 → 0.50 → 0 → 1 on the way back, hidden ticks 101 → 65 → 0 → 101, chapter height constant, layout-shift sum 0. JS off: 101 ticks, none hidden, dashoffset 0.
> - Two fixes found by the check: GSAP rounds px values, so the axis snapped 1px → 0px (`autoRound: false`); the label space was margin, so the trigger box was only the 40px band (now `md:py-36`, same layout).
> - Both SVGs animate (the hidden one costs nothing); gate is `structuredReveal`.

Outcome: with normal motion the axis and ticks draw in as the chapter scrolls and reverse when scrolling back; reduced motion and JS-off show the finished drawing. Covers AC-08, SH-03.

- [x] Red: extend `hackathon-check.cjs` with a motion pass at 1440 and 375 (no reduced-motion emulation): load `/`, wait for hydration, scroll so `#hackathon` top is at the viewport bottom, read the axis's `stroke-dashoffset` and the count of ticks with computed `opacity < 0.01`; scroll to the chapter's middle and read again; scroll to its end and read again; scroll back to the start and read again. Expect: dashoffset decreases toward 0 and hidden ticks fall to 0 as you go down, then rise again on the way back (scrubbed reversal is the `gsap-effects.ts` convention). Also assert no layout shift: the chapter's `getBoundingClientRect().height` is equal before and after the draw, and `PerformanceObserver` `layout-shift` entries inside the chapter total 0. Run: red (nothing animates).
- [x] Add `createBuildNightDraw({ containerEl })` to `lib/gsap-effects.ts`, following `createEvidenceDepth`: one timeline of duration 1 with a single `scrollTrigger` (`trigger` = the visible SVG's wrapper, `start: "top 85%"`, `end: "bottom 60%"`, `scrub`), no pin. Axis: `strokeDasharray: 1`, `strokeDashoffset` 1 → 0 over the whole timeline. Each tick and moment marker: opacity 0 → 1 placed at its own `axisFraction` on the timeline, so the draw replays the night at the commits' real pace. Only `stroke-dashoffset` and `opacity` change (no layout). `destroy()` kills the trigger and timeline and clears inline styles so the drawing returns to complete. Animate only the SVG that is displayed; re-create on breakpoint change or animate both (pick the simpler; both are 101 lines).
- [x] Add `components/motion/BuildNightDrawEffect.tsx`, modelled on `EvidenceDepthEffect.tsx` (dynamic `import("@/lib/gsap-effects")`, cleanup ref, render `null`), mounted inside `SceneHackathon`. Gate on `useCapability().structuredReveal`: false on the reduced-motion and webview tiers (`lib/capability-policy.ts:126-150`), so those keep the server drawing; true on mobile-touch, so phones draw too. Why not `parallaxEligible`: it is false on phones, and the spec asks for the draw under normal motion, not only on desktop. If the visual pass shows jank on a phone, switching the gate to `parallaxEligible` is the fallback; record it. GSAP owns these elements only: no Framer Motion, no `data-draw` attributes on them (AGENTS.md animation rule).
- [x] Rerun `hackathon-check.cjs` (static and motion passes): green, clean console.
- [x] JS-off check: open `/` with JavaScript disabled (`browser.newContext({ javaScriptEnabled: false })` in the check, or a manual pass) and confirm 101 ticks visible and the axis complete.

## Task 6 · Hero award card (US-01)

> **Done** (`5d10062`). Red: expected "Hackathon · Nov 2026", received "Projects". `liveProductsProof` had only that one caller (grep), now removed. Browser: AC-01 order, only the middle card a link with the agreed name and `href="/#hackathon"`, keyboard and click both land on `#hackathon` with focus, ring `rgb(225, 6, 0)` in light. Broken on purpose (link removed): red "Exactly the middle card must be a link".
> - Ring uses `-outline-offset-2` (inset), not `outline-offset-2`, so the strip cannot clip it. Added a small down-arrow beside the attribution and a hover tint so the one linked card reads as a link.

Outcome: the middle hero card reads Overall Champion and links to chapter 05. Covers AC-01 to AC-04.

- [x] Red: rewrite the hero test in `homepage-projections.test.ts` to the AC-01 literals (not loosened): `[["Client-reported, Le Doux", "75%", "faster order processing"], ["Hackathon · Nov 2026", "Overall Champion", "Davao Student Startup Summit 4"], ["Building since", "2023", "from coursework to client work"]]`, and assert the middle item's `link` is `{ destination: "scene-hackathon", accessibleName: "Overall Champion, Davao Student Startup Summit 4 hackathon. Go to section 05 Hackathon" }` and the other two have none. Run `pnpm test lib/content/homepage-projections.test.ts`; expected red on the old "Projects" row.
- [x] Add optional `link?: { destination: DestinationId; accessibleName: string }` to `ProofFigure` in `lib/content/types.ts`. In `homepage-projections.ts` replace `liveProductsProof()` with a hackathon proof built from `HACKATHON` (attribution/label strings per Appendix B, `source: { source: "lib/hackathon.ts", recordId: "HACKATHON" }`). Delete `liveProductsProof`: `getHomepageIdentity` is its only caller (grep `liveProductsProof` across the repo before deleting; expect only the definition and that call).
- [x] In `HeroProofCards.tsx`, render an item with `link` as `motion.a` (same `staggerItem` variants and classes) with `href={getDestinationHref(DESTINATIONS[link.destination])}`, `aria-label={link.accessibleName}`, `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--cs-focus-ring)]`, and an `onClick` that, for an unmodified primary click, prevents default and calls `useAnchorConsumer().navigateToSection(link.destination)`, exactly as `HomepageChapterNav.tsx:52-56`. Before hydration the plain `href="#hackathon"` gives the native jump (edge case in US-01). Items without `link` stay `motion.div`. Card order and stacking at 375px are unchanged.
- [x] Rerun the unit test: green.
- [x] Extend `hackathon-check.cjs`: at 1440 and 375, the hero's proof cards read the AC-01 order; exactly one is a link, named per the literal above; Tab to it and press Enter → URL ends `#hackathon`, `document.activeElement.id === "hackathon"`, and `#hackathon` is in view; repeat with a click; its focus outline computes to the `--cs-focus-ring` color. Run: green.

## Task 7 · Person JSON-LD award and About sentence (US-04 part)

> **Done** (`a075809`). Red: "Person JSON-LD award: undefined". Green; `pnpm build` exit 0.
> - **Deviation:** from `/about` the link lands on `/#hackathon` in view, but focus stays on `body`. Existing chapters behave the same (`/about` → `/#contact` measured: focus on BODY), so "as for existing chapters" means no focus transfer today. The check asserts hash and in-view only. **For Hans:** cross-route focus transfer would change the shared anchor handling for every chapter.

Outcome: the award reaches structured data and About in the SH-01 wording. Covers AC-16, AC-19.

- [x] Red: extend `hackathon-check.cjs`: on `/`, parse every `script[type="application/ld+json"]`, find `@type: "Person"`, expect `award === "Overall Champion, Davao Student Startup Summit 4: Hackathon Edition (November 2026)"`. On `/about`, the first section (`section[aria-labelledby="about-focus"]`) contains the Appendix B sentence and a link with `href="/#hackathon"`. Click that link: the URL becomes `/#hackathon`, `#hackathon` is in view and `document.activeElement.id === "hackathon"` (edge case: arriving from another route). Run: red.
- [x] `app/layout.tsx`: add `award: HACKATHON_AWARD` to `personLd`. (Critical path: root layout. Change only that line plus the import.)
- [x] `app/about/page.tsx`: after the National Programming Challenge sentence in the `about-focus` section, add the Appendix B sentence, with the award words linked by `HandoffLink` to `/#hackathon` using `evidenceLinkClass`. Build the event name and descriptor from `HACKATHON`, not retyped.
- [x] Rerun: green. Then `pnpm build` exits 0 (root layout changed).

## Task 8 · PlanTrace project record (US-03) · blocked on B-1, and OD-7 for the certificate image

> **Done 2026-12-19, except the certificate image (OD-7).** Hans supplied two screenshots (`screen-findings` as hero, `screen-ccc-matrix`); no upload or PPA-table shot yet, so the hero assumption changed. `plantrace-check.cjs` green (live app 200); red before the record existed, and red again with `award` removed. `kind-check` and `pipeline-check` green.
> - PlanTrace checks live in their own file, `.playwright-cli/plantrace-check.cjs`, apart from `hackathon-check.cjs`.
> - Footer (AC-14): 7 floors and the label are inside the viewBox at 1440/768/375. The ground strip and jib tip bleed 2–6px at any floor count, so "nothing outside the SVG bounds" was dropped.
> - Three team photos sit uncommitted in `private-photos/` (ignored via `.git/info/exclude`) until consent (OD-4). The group photo shows a fourth person the spec does not name, who needs to agree too.
> - The `problem` and `overview` text in `lib/projects.ts` still needs Hans's approval (OD-1).

Outcome: `/projects/plantrace` renders like the other records and the catalogue counts seven. Covers AC-12 to AC-15, AC-17, AC-20, and the result block's link target.

- [x] Convert Hans's images to WebP in `app/assets/projects/plantrace/` with the B-1 names, using installed `sharp` (`node -e "require('sharp')('<in>').webp({ quality: 82 }).toFile('<out>.webp')"`). Read each image before committing it. Shipped: `heroImage` is `screen-findings.webp` (no PPA-table shot was supplied). Until OD-4 clears, no image showing Catherine or Aaron is imported.
- [x] Red: write the PlanTrace part of `hackathon-check.cjs`:
  - `/projects`: 7 records, order `story-buddy, le-doux, clarift, plantrace, simply-note, the-podium, hcdc-lfms`; PlanTrace's band shows the kind "Hackathon" as the first word of its metadata line (DESIGN.md "Project kind"); the count reads "7 projects".
  - `/projects/plantrace`: masthead metadata `Hackathon · 2026 · Sole developer`; the first sentence of the Response text starts with "PlanTrace is a plan consistency checker for city LGUs" (SH-04); the overview's last sentence mentions Aaron's GitHub account and the second machine; Pipeline section lists `Upload, Extract, Confirm, Check, Review, Export` in order; features and stack present; the award text equals `HACKATHON_AWARD`'s wording and links to `/#hackathon`; no sentence matches `/\d+\s?%|\b(accuracy|faster|saves?|reduced)\b/i` (AC-15); live link has `href="https://plan-trace-gov.vercel.app"` and `target="_blank"`; `page.request.get(liveUrl)` status is 2xx or 3xx (AC-20; the API is not checked).
  - JSON-LD on `/projects/plantrace`: a `BreadcrumbList` ending in PlanTrace and a `SoftwareSourceCode` with `codeRepository: "https://github.com/Hanseooo/PlanTrace"` and `author["@id"]` equal to the Person `@id` on `/` (AC-17). `/sitemap.xml` contains `/projects/plantrace`.
  - Footer: on `/` at 1440, 768 and 375, the construction drawing labels `07 PROJECTS` and its SVG's drawn content fits inside its viewBox (no element bbox beyond the SVG bounds) (AC-14).
  - The homepage chapter's "See PlanTrace" link resolves to a 200 page.
  Run: red (404).
- [x] Add `award?: { text: string; href: string }` to `Project` and pass it through `lib/content/detail-projections.ts`. Render it in the Brief of `ProjectEvidenceBody.tsx`, under Response, as a mono-labelled "Result" line whose text links (`HandoffLink`) to `href`. Records without `award` render nothing.
- [x] Insert the record in `lib/projects.ts` right after `clarift` (OD-6) with the spec's US-03 values: `slug: "plantrace"`, `title: "PlanTrace"`, `subtitle: "A plan consistency checker for city LGUs"`, `kind: "Hackathon"`, `year: "2026"`, `role: "Sole developer"`, `problem` and `overview` written from the US-03 bullets (overview opens "PlanTrace is a plan consistency checker for city LGUs" and ends with the Aaron sentence; read the PlanTrace README and PRD via `gh` to check every claim; no measured figures, the PRD has targets only), `technicalDecisions: []`, `features` (the five in US-03), `stack: ["Next.js", "FastAPI", "PostgreSQL (Supabase)", "LangChain"]`, `integrations: ["Gemini", "OpenRouter"]`, `pipeline: { steps: [Upload, Extract, Confirm, Check, Review, Export].map(label => ({ label })) }`, `github: "https://github.com/Hanseooo/PlanTrace"`, `live: "https://plan-trace-gov.vercel.app"`, `award: { text: HACKATHON_AWARD wording, href: "/#hackathon" }`, `updated: "<merge date>"`, images per B-1. The certificate photo goes in only after OD-7. List the drafted `problem`/`overview` text in the handoff for Hans to read with OD-1.
- [x] Rerun the full `hackathon-check.cjs`: green, clean console. Then `kind-check.cjs` and `pipeline-check.cjs`: still green.

## Decisions 2026-12-19 (Hans, after Task 8)

- **OD-1:** copy approved, including the PlanTrace `problem`/`overview`.
- **OD-4:** consent given. `team-group.webp` is in the chapter's result block; `hackathon-check.cjs` now asserts it (red with no image first), replacing the no-photo assertion. The other two team photos stay in `private-photos/`.
- **OD-5:** keep `md`.
- **OD-7:** certificate image left out (Hans believes its body text is a printing error). No caption support added.

## Decisions 2026-12-19 (Hans, after the audit)

- Copy: the intro says "built by me as sole developer for team On the Spot" instead of "built solo"; the team line gives roles (Catherine: pitch and slides; Aaron: demo video); the result adds the field, "of 7 entries (6 teams, 1 solo)"; PlanTrace's role is "Sole developer, team of 3"; StoryBuddy's role is "Solo developer, with 3 researchers" (three researchers plus Hans); the hero intro opens "IT student at Holy Cross of Davao College, graduating 2027." `HACKATHON.members` now holds `{ name, role }`. `hackathon-check.cjs` asserts the new copy (red on the old copy first).
- No adoption claim for PlanTrace: nobody at a CPDO or LGU has used it since the event.
- Fixed after the audit: the axis stopped drawing at 1000px on wide screens (pathLength with non-scaling-stroke; the check now reads the line's visible end from pixels, red first), and Previous/Next showed two arrows and now names the neighbouring record (`plantrace-check.cjs`, red first).
- Draw: moment labels appear as the line reaches them, and from md a jump to the chapter (hero card, nav) plays the rest of the night once, handing back to the scrub past either end of the range. Marks carry `data-at`, replacing the hard-coded 1000 in the effect; one timeline per layout via `gsap.matchMedia`. `hackathon-check.cjs` asserts both (red first).
- Waveform: each tick is as tall as the lines its commit changed (log scale, 6–22px at desktop), from GitHub commit stats less lockfiles and the vendored .agent/.agents/.claude tooling; merges count 0 since their branch commits carry the lines. Stored as `lines` in `PLANTRACE_COMMITS`; the intro says what height means. Unit tests and `hackathon-check.cjs` red first.

## Task 9 · Integration and done

> **Partial 2026-12-19.** `pnpm test && pnpm lint && pnpm build` exit 0 (8 files, 24 tests; lint 0 errors, 26 pre-existing warnings; 43/43 pages). Two earlier build attempts failed with `sharp` out of memory on OG images while the dev server and browser ran; it passes with the browser closed.
> - Browser checks: `hackathon-check` (all passes as far as Task 7), `kind-check`, `pipeline-check` green, clean console. `homepage-restructure-check` and `confirmed-defects-check`: see Task 4. `navigation-touch-check` fails on "03 · TECH STACK", text removed in `e7366f4` (pre-existing, unrelated).
> - Visual pass (scripted wheel scroll 04 → 06 and back, 1440 and 375, both themes): rAF p50 6.9 ms, p95 7.1 ms, 2–5 frames over 50 ms per run, coinciding with screenshot capture; clean console. `validateScrollDensity()` not run: it is not exposed to the page console. *Inferred* from the code: the draw adds one ScrollTrigger.
> - Open: Task 8, Rich Results (manual), docket log line (nothing has shipped yet).

- [x] `pnpm test && pnpm lint && pnpm build`: all exit 0. Paste the output in the report.
- [ ] Browser checks, against `pnpm dev`, all green with a clean console: `hackathon-check.cjs`, `homepage-restructure-check.cjs`, `chapter-rail-check.cjs` (replaces the retired `confirmed-defects-check.cjs`), `navigation-touch-check.cjs`, `kind-check.cjs`, `pipeline-check.cjs`.
- [x] Spec "red first" evidence: for each new test, note the observed red reason. Break on purpose once each to confirm the check bites: change one snapshot time (projection test red), swap `x`/`y` in `axisPoint` (geometry test red), remove the card `link` (hero check red), drop one tick (`hackathon-check` 101 assertion red). Revert each.
- [ ] Visual pass (critical path: scroll and animation) at 1440 and 375, both themes: scroll chapters 04 → 06 and back; smooth, no jank, no layout shift; the chapter reads as one expressive field between two reading scenes. In the console, `validateScrollDensity()` from `lib/performance-checks.ts` stays `ok` while chapter 05 is in view.
- [ ] Manual Rich Results test on `/` and `/projects/plantrace` (AC-18). Record the result; it cannot be automated.
- [ ] Add a dated line to the docket's log: what shipped, OD-5's breakpoint, and anything deferred (team photo, certificate photo if OD-7 is open).
- [ ] Report: commands and results, what was verified and what was not, residual risks (an eighth scroll-linked scene in the scroll path; renumbered chapter labels; the demo API may not answer; `r1-content-check.cjs` stale).

## Trace: spec criteria to tasks

| Spec item | Task |
|---|---|
| SH-01 one record | 1; read in 2, 6, 7, 8 |
| SH-02 evidence drawing, snapshot committed | 1, 2, 4 |
| SH-03 motion, SSR finished, no shift | 4 (server markup), 5 |
| SH-04 descriptor on first mention | 2 (intro), 7 (About), 8 (subtitle, overview) |
| SH-05 / OD-4 faces wait | 4 (no photo asserted), 8 |
| SH-06 names and focus | 4 (`ol`, `aria-hidden`), correction 1 |
| AC-01 to AC-04 | 6 |
| AC-05 | 4 |
| AC-06, AC-07, AC-09, AC-10, AC-11 | 4 |
| AC-08 | 5 |
| AC-12 to AC-15, AC-17, AC-20 | 8 |
| AC-16, AC-19 | 7 |
| AC-18 | 9 (manual) |
| OD-5 tablet layout | 4 |
| OD-6 order | 8 |
| Edge: card before hydration | 6 (native `href`) |
| Edge: commits in one minute / one second | 1 (correction 6), 4 (101 count) |
| Edge: 320px | 4 |
| Edge: reduced motion / JS off | 4, 5 |
| Edge: `/#hackathon` from another route | 7 (About link click) |
| Edge: demo API down | 8 (only the web app status is checked) |
| Edge: screenshot missing | B-1 gates 8 |
| Existing six-chapter checks updated | 4 |
| Done when | 9 |
