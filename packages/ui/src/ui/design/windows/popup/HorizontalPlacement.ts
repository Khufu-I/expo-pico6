import type { Dp } from "../../../unit/Dp.ts";

export type HorizontalPlacement = {
  readonly placement:
    | "ToStartOf"
    | "AlignStart"
    | "Center"
    | "AlignEnd"
    | "ToEndOf";
  readonly offset: Dp;
  readonly __brand: "HorizontalPlacement";
};

const horizontal =
  (placement: HorizontalPlacement["placement"]) =>
  (offset: Dp = 0): HorizontalPlacement =>
    ({ placement, offset }) as HorizontalPlacement;

/** Horizontal position of a popup relative to its anchor. Offsets are in dp, towards the end. */
export const HorizontalPlacement = {
  toStartOf: horizontal("ToStartOf"),
  alignStart: horizontal("AlignStart"),
  center: horizontal("Center"),
  alignEnd: horizontal("AlignEnd"),
  toEndOf: horizontal("ToEndOf"),
} as const;
