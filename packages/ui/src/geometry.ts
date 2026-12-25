import type {
  NormalizedPoint3DInput,
  PivotName,
  Rotation3DInput,
  RotationAxis3DInput,
  RotationAxisName,
  Vector3,
} from "./types";

const v = (x: number, y: number, z: number): Vector3 => ({ x, y, z });

export const AXES: Record<RotationAxisName, Vector3> = {
  X: v(1, 0, 0),
  Y: v(0, 1, 0),
  Z: v(0, 0, 1),
  XY: v(1, 1, 0),
  XZ: v(1, 0, 1),
  YZ: v(0, 1, 1),
  XYZ: v(1, 1, 1),
  NegX: v(-1, 0, 0),
  NegY: v(0, -1, 0),
  NegZ: v(0, 0, -1),
};

/** Normalized to the content's bounds: 0 is left, top and back; 1 is right, bottom and front. */
export const PIVOTS: Record<PivotName, Vector3> = {
  Center: v(0.5, 0.5, 0.5),
  Left: v(0, 0.5, 0.5),
  Right: v(1, 0.5, 0.5),
  Top: v(0.5, 0, 0.5),
  Bottom: v(0.5, 1, 0.5),
  Front: v(0.5, 0.5, 1),
  Back: v(0.5, 0.5, 0),
};

export const resolveAxis = (axis: RotationAxis3DInput) =>
  typeof axis === "string" ? AXES[axis] : axis;
export const resolvePivot = (pivot: NormalizedPoint3DInput = "Center") =>
  typeof pivot === "string" ? PIVOTS[pivot] : pivot;

export const resolveRotation = ({ degree, axis, pivot }: Rotation3DInput) => ({
  degree,
  axis: resolveAxis(axis),
  pivot: resolvePivot(pivot),
});
