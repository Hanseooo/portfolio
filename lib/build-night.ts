// Places a moment of the build night on the chapter 05 time axis. One function
// serves both layouts: horizontal on wide screens, vertical (time downward) on phones.

export type AxisOrientation = "horizontal" | "vertical";

/** 0 at `start`, 1 at `end`. ISO strings carry their offset, so `Date.parse` is zone-safe. */
export function axisFraction(at: string, start: string, end: string): number {
  const t0 = Date.parse(start);
  return (Date.parse(at) - t0) / (Date.parse(end) - t0);
}

export function axisPoint(at: string, start: string, end: string, orientation: AxisOrientation, length: number) {
  const along = axisFraction(at, start, end) * length;
  return orientation === "horizontal" ? { x: along, y: 0 } : { x: 0, y: along };
}

/**
 * Half-length of a commit tick across the axis, in viewBox units: a log scale of
 * the lines it changed, so one large commit does not flatten the rest. The floor
 * keeps a merge (0 lines of its own) visible; the peak stays under the moment
 * marks' 13 so those still read as the night's landmarks.
 */
export function tickReach(lines: number, maxLines: number, floor = 3, peak = 11): number {
  if (maxLines <= 0) return floor;
  return floor + ((peak - floor) * Math.log1p(lines)) / Math.log1p(maxLines);
}
