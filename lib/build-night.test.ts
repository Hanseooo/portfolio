import { describe, expect, it } from "vitest";
import { axisFraction, axisPoint, tickReach } from "./build-night";

// The night runs 21:56:39 → 07:04:08, a span of 32 849 s.
const start = "2026-11-14T21:56:39+08:00";
const end = "2026-11-15T07:04:08+08:00";
const freeze = "2026-11-15T06:29:00+08:00"; // 30 741 s in
const ccc = "2026-11-15T05:38:40+08:00"; // 27 721 s in

describe("tick height", () => {
  it("grows on a log scale from a 3-unit floor to an 11-unit peak", () => {
    expect(tickReach(0, 99)).toBe(3);
    expect(tickReach(99, 99)).toBe(11);
    // ln(10) / ln(100) = 1/2, so halfway between floor and peak.
    expect(tickReach(9, 99)).toBeCloseTo(7, 6);
  });
});

describe("build night axis", () => {
  it("puts the first and last commit on the axis ends in both orientations", () => {
    expect(axisPoint(start, start, end, "horizontal", 1000)).toEqual({ x: 0, y: 0 });
    expect(axisPoint(end, start, end, "horizontal", 1000)).toEqual({ x: 1000, y: 0 });
    expect(axisPoint(start, start, end, "vertical", 1000)).toEqual({ x: 0, y: 0 });
    expect(axisPoint(end, start, end, "vertical", 1000)).toEqual({ x: 0, y: 1000 });
  });

  it("places the 06:29 freeze between the 05:38 moment and the end", () => {
    expect(axisFraction(freeze, start, end)).toBeCloseTo(30741 / 32849, 4);
    expect(axisFraction(ccc, start, end)).toBeCloseTo(27721 / 32849, 4);
    const h = axisPoint(freeze, start, end, "horizontal", 1000);
    const v = axisPoint(freeze, start, end, "vertical", 1000);
    expect(h.x).toBeGreaterThan(axisPoint(ccc, start, end, "horizontal", 1000).x);
    expect(h.x).toBeLessThan(1000);
    expect(v.y).toBeGreaterThan(axisPoint(ccc, start, end, "vertical", 1000).y);
    expect(v.y).toBeLessThan(1000);
  });
});
