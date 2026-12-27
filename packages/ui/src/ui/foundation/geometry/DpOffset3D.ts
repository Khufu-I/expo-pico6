/** An offset in dp. */
export type DpOffset3D = {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly __brand: "DpOffset3D";
};

const makeOffset = (x: number, y: number, z: number): DpOffset3D =>
  ({ x, y, z }) as DpOffset3D;

export const DpOffset3D = Object.assign(makeOffset, {
  Zero: makeOffset(0, 0, 0),
});
