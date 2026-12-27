export type RotationAxis3D = {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly __brand: "RotationAxis3D";
};

const makeAxis = (x = 0, y = 0, z = 0): RotationAxis3D =>
  ({ x, y, z }) as RotationAxis3D;

export const RotationAxis3D = Object.assign(makeAxis, {
  X: makeAxis(1, 0, 0),
  Y: makeAxis(0, 1, 0),
  Z: makeAxis(0, 0, 1),
  XY: makeAxis(1, 1, 0),
  XZ: makeAxis(1, 0, 1),
  YZ: makeAxis(0, 1, 1),
  XYZ: makeAxis(1, 1, 1),
  Zero: makeAxis(0, 0, 0),
});
