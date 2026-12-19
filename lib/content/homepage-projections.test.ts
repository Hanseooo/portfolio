import { describe, expect, it } from "vitest";
import { getHomepageHackathon, getHomepageIdentity } from "./homepage-projections";

describe("hero proof", () => {
  it("reads client outcome, the hackathon win, then the year building started", () => {
    const proof = getHomepageIdentity().immediateProof;
    expect(proof.map(({ attribution, value, label }) => [attribution, value, label])).toEqual([
      ["Client-reported, Le Doux", "75%", "faster order processing"],
      ["Hackathon · Nov 2026", "Overall Champion", "Davao Student Startup Summit 4"],
      ["Building since", "2023", "from coursework to client work"],
    ]);
    expect(proof.map((item) => item.link)).toEqual([
      undefined,
      {
        destination: "scene-hackathon",
        accessibleName: "Overall Champion, Davao Student Startup Summit 4 hackathon. Go to section 05 Hackathon",
      },
      undefined,
    ]);
  });
});

describe("build night", () => {
  it("draws every PlanTrace commit and the eight moments of the night", () => {
    const night = getHomepageHackathon();
    expect(night.ticks.length).toBe(101);
    expect(night.commitCount).toBe(101);
    expect(night.ticks[0]).toBe("2026-11-14T21:56:39+08:00");
    expect(night.ticks[100]).toBe("2026-11-15T07:04:08+08:00");
    expect([night.start, night.end]).toEqual(["2026-11-14T21:56:39+08:00", "2026-11-15T07:04:08+08:00"]);
    expect(night.moments.map((m) => [m.time, m.label])).toEqual([
      ["21:56", "Spec written"],
      ["00:17", "Skeleton deployed"],
      ["01:30", "Demo city seeded"],
      ["03:07", "AI upload and extraction"],
      ["04:23", "Planner review table"],
      ["04:59", "Duplicate, orphan and zone checks"],
      ["05:38", "CCC matrix"],
      ["06:29", "Code freeze"],
    ]);
    expect(night.moments.map((m) => m.freeze === true)).toEqual([false, false, false, false, false, false, false, true]);
  });
});
