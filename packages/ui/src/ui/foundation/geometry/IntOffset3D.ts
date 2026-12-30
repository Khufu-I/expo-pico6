/** An offset in whole pixels. */
export type IntOffset3D = {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly __brand: "IntOffset3D";
};

const makeOffset = (x: number, y: number, z: number): IntOffset3D =>
  ({ x, y, z }) as IntOffset3D;

export const IntOffset3D = Object.assign(makeOffset, {
  Zero: makeOffset(0, 0, 0),
});
