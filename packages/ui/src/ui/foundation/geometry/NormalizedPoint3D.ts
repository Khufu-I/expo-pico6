export type NormalizedPoint3D = {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly __brand: "NormalizedPoint3D";
};

const makePoint = (x: number, y: number, z: number): NormalizedPoint3D =>
  ({ x, y, z }) as NormalizedPoint3D;

/** Normalized to the content's bounds: 0 is left, top and back; 1 is right, bottom and front. */
export const NormalizedPoint3D = Object.assign(makePoint, {
  Top: makePoint(0.5, 0, 0.5),
  TopLeft: makePoint(0, 0, 0.5),
  TopRight: makePoint(1, 0, 0.5),
  TopFront: makePoint(0.5, 0, 1),
  TopLeftFront: makePoint(0, 0, 1),
  TopRightFront: makePoint(1, 0, 1),
  TopBack: makePoint(0.5, 0, 0),
  TopLeftBack: makePoint(0, 0, 0),
  TopRightBack: makePoint(1, 0, 0),
  Center: makePoint(0.5, 0.5, 0.5),
  Right: makePoint(1, 0.5, 0.5),
  Left: makePoint(0, 0.5, 0.5),
  Front: makePoint(0.5, 0.5, 1),
  Back: makePoint(0.5, 0.5, 0),
  LeftFront: makePoint(0, 0.5, 1),
  RightFront: makePoint(1, 0.5, 1),
  LeftBack: makePoint(0, 0.5, 0),
  RightBack: makePoint(1, 0.5, 0),
  Bottom: makePoint(0.5, 1, 0.5),
  BottomLeft: makePoint(0, 1, 0.5),
  BottomRight: makePoint(1, 1, 0.5),
  BottomFront: makePoint(0.5, 1, 1),
  BottomBack: makePoint(0.5, 1, 0),
  BottomLeftFront: makePoint(0, 1, 1),
  BottomRightFront: makePoint(1, 1, 1),
  BottomLeftBack: makePoint(0, 1, 0),
  BottomRightBack: makePoint(1, 1, 0),
});
