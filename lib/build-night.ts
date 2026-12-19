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
