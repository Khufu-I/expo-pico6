import type { ClosedFloatingPointRange } from "../../../ranges/rangeTo.ts";

/** An axis without a range is not limited. */
export type AxisRanges = {
  readonly x?: ClosedFloatingPointRange;
  readonly y?: ClosedFloatingPointRange;
  readonly z?: ClosedFloatingPointRange;
  readonly __brand: "AxisRanges";
};

export const AxisRanges = (
  x?: ClosedFloatingPointRange,
  y?: ClosedFloatingPointRange,
  z?: ClosedFloatingPointRange,
): AxisRanges => ({ x, y, z }) as AxisRanges;
