import { NormalizedPoint3D } from "./NormalizedPoint3D.ts";

export type Scale3D = {
  readonly scaleX: number;
  readonly scaleY: number;
  readonly scaleZ: number;
  readonly pivot: NormalizedPoint3D;
  readonly __brand: "Scale3D";
};

const makeScale = (
  scaleX: number,
  scaleY: number,
  scaleZ: number,
  pivot: NormalizedPoint3D = NormalizedPoint3D.Center,
): Scale3D => ({ scaleX, scaleY, scaleZ, pivot }) as Scale3D;

export const Scale3D = Object.assign(makeScale, {
  /** No scaling, around the center. */
  Default: makeScale(1, 1, 1),
});
