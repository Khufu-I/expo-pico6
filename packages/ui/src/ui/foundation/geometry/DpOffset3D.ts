import type { Dp } from "../../unit/Dp.ts";
/** An offset in dp. */
export type DpOffset3D = {
  readonly x: Dp;
  readonly y: Dp;
  readonly z: Dp;
  readonly __brand: "DpOffset3D";
};

const makeOffset = (x: Dp, y: Dp, z: Dp): DpOffset3D =>
  ({ x, y, z }) as DpOffset3D;

export const DpOffset3D = Object.assign(makeOffset, {
  Zero: makeOffset(0, 0, 0),
});
