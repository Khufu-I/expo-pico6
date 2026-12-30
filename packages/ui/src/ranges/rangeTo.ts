export type ClosedFloatingPointRange = {
  readonly start: number;
  readonly endInclusive: number;
  readonly __brand: "ClosedFloatingPointRange";
};

/** Kotlin's `start..endInclusive`, which is short for `start.rangeTo(endInclusive)`. */
export const rangeTo = (
  start: number,
  endInclusive: number,
): ClosedFloatingPointRange =>
  ({ start, endInclusive }) as ClosedFloatingPointRange;
