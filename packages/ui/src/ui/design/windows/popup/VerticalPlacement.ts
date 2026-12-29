import type { Dp } from "../../../unit/Dp.ts";

export type VerticalPlacement = {
  readonly placement: "Above" | "AlignTop" | "Center" | "AlignBottom" | "Below";
  readonly offset: Dp;
  readonly __brand: "VerticalPlacement";
};

const vertical =
  (placement: VerticalPlacement["placement"]) =>
  (offset: Dp = 0): VerticalPlacement =>
    ({ placement, offset }) as VerticalPlacement;

/** Vertical position of a popup relative to its anchor. Offsets are in dp, downwards. */
export const VerticalPlacement = {
  above: vertical("Above"),
  alignTop: vertical("AlignTop"),
  center: vertical("Center"),
  alignBottom: vertical("AlignBottom"),
  below: vertical("Below"),
} as const;
