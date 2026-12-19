# Hackathon win: hero proof, evidence-drawing chapter, PlanTrace record

2026-12-19 · **Status: Approved** (copy and images supplied 2026-12-19; certificate image left out, OD-7) · Docket: `docs/dockets/portfolio-refresh-docket.md`, amendment 2026-12-19

## Purpose and scope

Hans's team "On the Spot" won Overall Champion at the Davao Student Startup Summit 4: Hackathon Edition, with PlanTrace, which Hans built as sole developer. A recruiter or an answer engine reading hanseo.tech today finds no trace of it. After this change the win shows in the hero, a homepage chapter draws the build night from real commit times, PlanTrace has a project page, and the award reaches structured data in the same words everywhere.

**Users:** recruiters and clients scanning the homepage. Search engines and AI answer engines reading the HTML and JSON-LD.

**In scope**
- Hero proof card for the award (US-01).
- Homepage chapter "Hackathon", an evidence drawing of the build night (US-02).
- PlanTrace project record, kind Hackathon (US-03).
- Award in Person JSON-LD, PlanTrace in project JSON-LD and the sitemap (US-04).

**Out of scope**
- The resume PDF. Hans edits it from the drafted line (Appendix A) and replaces `public/AMOGUIS_RESUME.pdf` himself.
- Naming Chantal Pino anywhere.
- A standalone write-up page, `llms.txt`, and a new homepage share image (the docket parks the share image).
- Homepage flagships. They stay StoryBuddy, Clarift, Le Doux.

**Verified existing behavior this builds on**
- `lib/content/homepage-projections.ts` feeds the hero three proof figures. `HeroProofCards.tsx` renders them as a fixed 3-column grid of plain `motion.div`s, none of them links.
- `lib/destinations.ts` defines six numbered chapters: 01 Identity, 02 Selected Work, 03 Capabilities, 04 Experience, 05 Presence, 06 Contact. `SECTION_IDS` in `lib/anchor-navigation.ts` holds their anchors.
- `ProjectKind` already includes `"Hackathon"`, and DESIGN.md §205 says how the kind tag renders. No project uses it yet.
- `/projects` lists every record in `lib/projects.ts` in source order, as ruled bands rather than a grid. The homepage renders only the three flagships. The docket's "More work" set and its project cap are a curation rule, not code.
- `app/projects/[slug]/layout.tsx` generates breadcrumb and `SoftwareSourceCode` JSON-LD from each record. `app/sitemap.ts` maps over `projects`. `FooterFrame` draws `ConstructionSite floors={projects.length}`.
- Project pages render `pipeline` as a diagram (StoryBuddy precedent) and show `role` in the metadata line.

**Acceptance journey**

A recruiter lands on `/`.
1. The hero's middle card reads Overall Champion. Activating it scrolls to chapter 05 Hackathon and moves focus to that chapter's heading.
2. As the chapter scrolls into view, a time axis draws from 21:56 to 07:04, with one tick per commit, eight labelled moments, and the 06:29 code freeze in red.
3. The axis ends on the award and the team. A link opens `/projects/plantrace`.
4. That page explains PlanTrace, its checks and stack, and says Hans was sole developer, including why commits appear under Aaron's account.

On a phone the same axis runs top to bottom. With reduced motion it is already complete on arrival.

## Shared rules

- **SH-01 · One wording, one source.** The event facts live in one content record that every surface reads: hero card, chapter, JSON-LD and the About sentence if OD-2 says yes. The facts:
  - Event: "Davao Student Startup Summit 4: Hackathon Edition"
  - Organizer: DICE (Davao Interschool Computer Enthusiasts), opening Davao Startup Week 2026
  - Dates: November 14–15, 2026
  - Team: "On the Spot", Hans Amoguis, Catherine Arnado, Aaron Seth Nagtalon
  - Result: "Overall Champion"

  No surface abbreviates the event name (no "DS3", "DSS4"). The record sits beside the existing per-domain modules in `lib/` and reaches the homepage through `homepage-projections.ts`, following the existing pattern.
- **SH-02 · Evidence drawing** (CONTEXT.md). Every tick and every labelled moment maps to a recorded commit, except the code freeze, which is the 06:29 time documented in PlanTrace's PRD.
  - No invented labels, IDs or figures.
  - Internal slice names (S0 to S5) never appear. Moments use the plain labels in US-02.
  - The commit times are a snapshot committed to this repo, never fetched at runtime.
- **SH-03 · Motion.** The scroll-linked draw uses GSAP ScrollTrigger (project invariant: GSAP for scroll-trigger sequences) and does not mix with Framer Motion on the same element.
  - `prefers-reduced-motion`, or a capability tier with motion off, shows the finished drawing.
  - The server-rendered markup is the finished drawing, so it reads correctly before hydration and without JS.
  - No layout shift as it draws.
- **SH-04 · PlanTrace is always described.** The first mention of "PlanTrace" on each surface carries its descriptor, "a plan consistency checker for city LGUs", because other products share the name.
- **SH-05 · Faces wait for consent.** A photo showing Catherine or Aaron ships only after Hans confirms their okay (OD-4).
- **SH-06 · Accessible names and focus.** The chapter heading is the anchor's focus-transfer target, as with existing chapters. The drawing has a text equivalent: the eight moments as an ordered list in the DOM, visually hidden or visible per layout, plus the commit count. Every tick is `aria-hidden`.

## US-01 · See the win in the hero

Applies: SH-01

As a recruiter, I want to see the award in the first screen, so that I know Hans ships under pressure before I scroll.

The middle proof card ("Projects · 5 · live products, more on GitHub") is replaced. Le Doux 75% stays first, and Building since 2023 stays third. The new card links to `#hackathon` and is the only linked card. The other two stay plain.

- **AC-01.** On `/`, the proof figures read, in order:
  1. Client-reported, Le Doux · 75% · faster order processing
  2. Hackathon · Nov 2026 · Overall Champion · Davao Student Startup Summit 4
  3. Building since · 2023 · from coursework to client work

  The exact field split of the middle card is copy, OD-1. Its value is "Overall Champion".
- **AC-02.** Activate the middle card with a click, or Tab and Enter. The page scrolls to chapter 05 Hackathon, the URL fragment becomes `#hackathon`, and focus lands on the chapter heading.
- **AC-03.** The card has a visible focus ring using `--cs-focus-ring`, like the other homepage links, and an accessible name that includes "Overall Champion".
- **AC-04.** `liveProductsProof()` is removed together with its only caller, and no orphan remains. The `homepage-projections.test.ts` expectation is rewritten from the hand-written literals in AC-01, not loosened.

| Edge case | Expected behavior | Home |
|---|---|---|
| Card activated before Lenis or hydration is ready | Native fragment jump to `#hackathon`, same focus target | AC-02, existing anchor-navigation fallback |
| 375px, cards stack | Stacking order unchanged, award card second | AC-01 |

## US-02 · Read the build night as a drawing

Applies: SH-01, SH-02, SH-03, SH-05, SH-06

As a recruiter, I want to see what one night of building looked like, so that the award reads as evidence of how Hans works, not a trophy line.

**Placement.** A new chapter after Experience. Chapters become: 01 Identity, 02 Selected Work, 03 Capabilities, 04 Experience, **05 Hackathon**, 06 Presence, 07 Contact. Anchor id `hackathon`. It is an expressive scene between two reading scenes (Experience, Presence), in line with the docket's at-most-one-dominant-field rule.

**Data: snapshot of `Hanseooo/PlanTrace` `main`, captured 2026-12-19, head at 2026-11-15 07:04:08 +08:00**

| Item | Value |
|---|---|
| Commits drawn | 101: all commits on `main`, merges included (67 non-merge) |
| First commit | 2026-11-14 21:56:39 +08:00, "Add PRD, README, agent rules and team skills" |
| Last commit | 2026-11-15 07:04:08 +08:00 |
| Commits per hour (for checking the snapshot) | 21h 1 · 22h 2 · 23h 22 · 00h 3 · 01h 5 · 02h 8 · 03h 18 · 04h 25 · 05h 11 · 06h 4 · 07h 2 |

**Moments** (each time is the commit that closed the step; CCC uses its last code merge, because its closeout landed after the freeze):

| Time | Label | Source commit |
|---|---|---|
| 21:56 | Spec written | PRD, README, agent rules |
| 00:17 | Skeleton deployed | S0 closeout |
| 01:30 | Demo city seeded | S1 closeout |
| 03:07 | AI upload and extraction | S2 closeout |
| 04:23 | Planner review table | S3 closeout (roadmap) |
| 04:59 | Duplicate, orphan and zone checks | S4 closeout (roadmap) |
| 05:38 | CCC matrix | merge of #53, CCC check in the run |
| 06:29 | **Code freeze** | PlanTrace PRD §1 (not a commit) |

**Drawing**
- Desktop and tablet: a horizontal time axis in the dimension-line vocabulary of `components/geometry`.
- One tick per commit, placed by exact second. Density shows the busy hours. Amended 2026-12-19: each tick is as tall as the lines its commit changed (log scale), so the line reads as a waveform.
- Moments are labelled markers with their time. The freeze is the one red mark (`--cs-signal`).
- The axis ends on the result block:
  - Overall Champion, the event name and dates
  - "On the Spot", with the three names
  - the team photo
  - a link to `/projects/plantrace`
- Phones: the same data on a vertical axis, time running downward, labels to the side at full width.
- Both layouts come from one geometry function over one data source.

- **AC-05.** The homepage nav and mobile menu list seven chapters with the labels above. "05 Hackathon" has the accessible name "Go to section 05 Hackathon". The active state tracks the chapter while it is in view.
- **AC-06.** At 1440px the axis is horizontal. Exactly 101 ticks render. The first tick sits at the axis start and the last at its end. The 06:29 mark sits between the 05:38 and 07:04 positions.
- **AC-07.** At 375px the axis is vertical and the eight labels are fully visible without horizontal scrolling. The same 101 ticks render.
- **AC-08.** With normal motion, the axis and ticks draw in as the chapter scrolls. Scrolling back reverses the draw or leaves it complete, per the existing scroll-linked effect conventions (`lib/gsap-effects.ts`). With reduced motion, the drawing is complete on load and nothing animates.
- **AC-09.** The DOM contains the eight moments as an ordered list of time and label, and the text "101 commits". The ticks are `aria-hidden`.
- **AC-10.** The chapter renders correctly in light (ivory, red signal) and dark (black, ice blue) themes with existing `--cs-*` tokens only. No new accent colour.
- **AC-11.** No visible text in the chapter uses slice IDs, invented codes or fake telemetry labels. Copy beyond the moment labels comes from OD-1.

| Edge case | Expected behavior | Home |
|---|---|---|
| Several commits in one minute (23:13, 05:29) | Each keeps its own tick at its second, none dropped; the count stays 101 | AC-06 |
| 320px viewport | Vertical layout, labels wrap and do not overlap | AC-07 |
| Tablet width (768px) | Horizontal if all eight labels fit without overlap, otherwise vertical | OD-5 |
| Reduced motion, or JS disabled | Complete static drawing from server markup | SH-03, AC-08 |
| Teammates' consent not yet given | Result block ships without the team photo | OD-4 |
| Arriving at `/#hackathon` from another route | Route handoff, then scroll and focus to the heading as for existing chapters | AC-02, existing anchor behavior |

## US-03 · Open PlanTrace as a project

Applies: SH-01, SH-04, SH-05

As a recruiter, I want a PlanTrace page like the other projects, so that I can judge the build, not just the award.

A new record in `lib/projects.ts`. Its content is taken from the PlanTrace README and PRD, verified 2026-12-19:
- `slug: "plantrace"`, `kind: "Hackathon"`, `year: "2026"`.
- `problem`: a city's plans (CLUP, CDP, LDIP, AIP, LDRRMP, LCCAP) should connect, but offices write them separately. Planners find duplicates, orphans and conflicts by hand, including the CCC test.
- `overview`: upload the plans. AI extracts every program, project and activity (PPA) into one table, and a planner confirms it. Four checks run, and each finding cites its source page and needs a person to confirm it. Built for City Planning and Development Office staff in Davao Region, on a synthetic demo city.
- `features`: duplicate check, orphan check, CCC pairs with matrix and Excel export, zone conflict check, editable PPA table with the source page beside each row.
- `stack`: Next.js, FastAPI, PostgreSQL (Supabase), LangChain. `integrations`: Gemini, with OpenRouter as fallback.
- `pipeline`: Upload → Extract → Confirm → Check → Review → Export.
- `role`: "Sole developer, team of 3" (was "Sole developer"; changed 2026-12-19, see the plan's later decisions). The overview ends with one sentence: commits under Aaron's GitHub account came from his laptop, which Hans used as a second machine to work in parallel.
- `github: "https://github.com/Hanseooo/PlanTrace"`. `live: "https://plan-trace-gov.vercel.app"` (OD-3).
- `gallery` and `heroImage`: the screenshots, plus the certificate photo captioned with what the certificate says, never "champion". Amended 2026-12-19: the certificate photo is left out (OD-7).

The docket's curation cap rises from six to seven. Hans said it may rise to eight later.

- **AC-12.** `/projects` shows seven records with PlanTrace fourth, after StoryBuddy, Le Doux and Clarift. Its band shows the kind "Hackathon" per DESIGN.md §205, and the count reads "7 projects".
- **AC-13.** `/projects/plantrace` renders the fields above, the pipeline diagram and the gallery. The first sentence names PlanTrace with its SH-04 descriptor. The award appears with the SH-01 wording and links back to `/#hackathon`.
- **AC-14.** The footer construction drawing shows seven floors without clipping at 1440, 768 and 375px.
- **AC-15.** No sentence on the page claims a measured saving or accuracy figure. The PRD lists targets only.
- **AC-20.** The live link opens `https://plan-trace-gov.vercel.app` in a new tab. The browser check confirms the web app answers with a 2xx or 3xx status. The API's state is not part of the check.

| Edge case | Expected behavior | Home |
|---|---|---|
| Demo API cold or down | The live link still shows. Hans accepted that risk | OD-3, AC-20 |
| A screenshot missing at build time | The record does not ship until its images exist (`heroImage` is required) | Blocker B-1 |

## US-04 · Be found and quoted correctly

Applies: SH-01, SH-04

As someone asking a search or answer engine about Hans or the Davao Student Startup Summit hackathon, I want a correct, attributable answer, so that the win is credited to him.

- **AC-16.** The Person JSON-LD in `app/layout.tsx` gains `award: "Overall Champion, Davao Student Startup Summit 4: Hackathon Edition (November 2026)"`, built from the SH-01 record.
- **AC-17.** `/projects/plantrace` emits breadcrumb and `SoftwareSourceCode` JSON-LD through the existing project layout, with author `@id` set to `PERSON_LD_ID`. `sitemap.xml` lists `/projects/plantrace`.
- **AC-18.** The JSON-LD on `/` and `/projects/plantrace` parses, and shows no errors in the Rich Results test. The Rich Results test is a manual check, as in R6.
- **AC-19.** About's first section gets one sentence after the National Programming Challenge sentence, naming the award with the SH-01 wording and linking to `/#hackathon`.

## Verification

**Seams (confirmed by Hans 2026-12-19)**

1. **Vitest, public projection functions** in `lib/content/homepage-projections.ts`, following the `homepage-projections.test.ts` precedent.
   - `getHomepageIdentity()` against AC-01's literals.
   - A new chapter projection against the snapshot literals: 101 ticks, first and last times, the eight moments in order with the times in the US-02 table.
2. **Vitest, pure geometry function** mapping a timestamp to an axis position for horizontal and vertical layouts, following `lib/hero-compass.ts` and `lib/construction-site.ts`. Endpoints map to the axis ends, and 06:29 falls between 05:38 and 07:04.
3. **Browser check** `.playwright-cli/hackathon-check.cjs`, run against `pnpm dev`. It covers:
   - AC-02, AC-05 to AC-10, AC-12 to AC-14, AC-16, AC-17
   - 1440, 768 and 375px, both themes, normal and reduced motion
   - a clean console

Each test is shown red first: for example, the chapter projection test fails before the record exists, and the identity test fails on the old "Projects" row.

**Existing checks that assert six chapters must be updated to seven, never loosened:** `.playwright-cli/navigation-touch-check.cjs`, `homepage-restructure-check.cjs`, `confirmed-defects-check.cjs`.

**Done when:**
- `pnpm test && pnpm lint && pnpm build` exit 0.
- The new and updated browser checks pass with a clean console.
- A visual pass of scroll smoothness through chapters 04 to 06 (critical path: animation and scroll).
- The manual Rich Results test.

**Risks**
- An eighth scroll-linked scene adds GSAP work in the scroll path. Check smoothness with the existing performance checks (`lib/performance-checks.ts`).
- Renumbering chapters breaks any external link to a numbered label. Anchors are by id, so only the labels change.

## Open decisions and blockers

| ID | Decision or evidence | Blocks |
|---|---|---|
| OD-1 | Hans approves the draft copy in Appendix B | AC-01 card text, AC-11, AC-19 wording |

**Resolved 2026-12-19**
- **OD-2:** yes. About gets the sentence (AC-19).
- **OD-3:** PlanTrace gets `live: "https://plan-trace-gov.vercel.app"`. Hans chose this knowing the demo API did not answer within 60s and its keys have expired. AC-20 checks the link.
- **OD-4:** until Hans confirms both teammates' okay, the result block ships without the team photo and the gallery holds no photo showing them. The photo is added once they agree.
- **OD-5:** at 768–1023px the axis is horizontal if all eight labels render without overlap or truncation, otherwise vertical. The browser check measures this at 768px.
- **OD-6:** PlanTrace goes fourth in `lib/projects.ts`, right after the three flagships, because Hans ranks them above it. Assumed reading: first after the flagships, not last.
| B-1 | Photos and screenshots in `app/assets/projects/plantrace/`, named `screen-upload`, `screen-ppa-table`, `screen-findings`, `screen-ccc-matrix`, `screen-<other>`, `team-certificates`, `team-<other>`, `certificate`. Converted to `.webp` at build-in | US-03, US-02 result block |

## Source coverage

| Agreed requirement (conversation 2026-12-19, docket amendment) | Home |
|---|---|
| Win as a fact in the hero, replacing the live-products card; Le Doux and Building since stay | US-01, AC-01, AC-04 |
| Hero card links to the chapter | AC-02, AC-03 |
| PlanTrace as a project record, kind Hackathon, cap from six to seven | US-03, AC-12 |
| Event name from the certificate; dates Nov 14–15 | SH-01 |
| Sole developer, plus the line about Aaron's commits | US-03 `role` and overview, AC-13 |
| Name Catherine Arnado and Aaron Seth Nagtalon; not Chantal Pino | SH-01, out of scope |
| Faces need the teammates' okay | SH-05, OD-4 |
| Evidence-drawing chapter from real commit times, freeze in red, ending on the award and team photo | US-02, SH-02, AC-06 |
| Chapter after Experience as 05; Presence 06, Contact 07; nav label "Hackathon" | US-02 placement, AC-05 |
| Vertical axis on phones | AC-07 |
| Reduced motion shows the finished drawing | SH-03, AC-08 |
| Person JSON-LD `award`; project JSON-LD and sitemap | AC-16, AC-17 |
| "PlanTrace" always paired with its descriptor | SH-04, AC-13 |
| Certificate captioned with what it says | US-03 gallery |
| Final copy approved by Hans | OD-1 |
| About sentence: yes | OD-2 resolved, AC-19, Appendix B |
| Live demo link included despite the API risk | OD-3 resolved, AC-20 |
| No team photo until consent | OD-4 resolved |
| PlanTrace after the flagships on `/projects` | OD-6 resolved, AC-12 |
| Resume line drafted; Hans edits the PDF | Out of scope, Appendix A |
| Photo folder and names | B-1 |

## Appendix A · Resume line (draft for Hans)

> **Overall Champion**, Davao Student Startup Summit 4: Hackathon Edition (DICE · Davao Startup Week 2026), Nov 2026
> Sole developer of PlanTrace, a plan consistency checker for city LGU planning offices. AI extraction of programs and projects from city plans into one reviewable table, with duplicate, orphan, CCC and zone-conflict checks that cite source pages. Built overnight on Next.js, FastAPI, Postgres and LangChain (Gemini).

## Appendix B · Draft copy (OD-1, approved by Hans 2026-12-19; shipped wording in Task 8 notes of the plan)

**Hero card (AC-01)**
- Attribution: Hackathon · Nov 2026
- Value: Overall Champion
- Label: Davao Student Startup Summit 4
- Accessible name: "Overall Champion, Davao Student Startup Summit 4 hackathon. Go to section 05 Hackathon"

**Chapter 05**
- Heading: One night. One build.
- Line under it: "PlanTrace, a plan consistency checker for city LGUs, built by me as sole developer for team On the Spot, from the first spec at 21:56 to the last merge at 07:04. Every tick is one of its 101 commits."
- The moment labels are fixed by the US-02 table.

**Result block**
- Overall Champion
- of 7 entries (6 teams, 1 solo)
- Davao Student Startup Summit 4: Hackathon Edition · November 14–15, 2026
- Organized by DICE, opening Davao Startup Week 2026
- Team On the Spot: Hans Amoguis, development · Catherine Arnado, pitch and slides · Aaron Seth Nagtalon, demo video
- Link: See PlanTrace

**About sentence (AC-19)**
"In November 2026, my team On the Spot won Overall Champion at the Davao Student Startup Summit 4: Hackathon Edition with PlanTrace, a plan consistency checker for city LGUs that I built as the sole developer."
