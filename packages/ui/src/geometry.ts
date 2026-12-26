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

export type Quat = {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly w: number;
  readonly __brand: "Quat";
};

function makeQuat(): Quat;
function makeQuat(x: number, y: number, z: number, w: number): Quat;
function makeQuat(x = 0, y = 0, z = 0, w = 1): Quat {
  const magnitude = Math.hypot(x, y, z, w);
  if (!Number.isFinite(magnitude) || magnitude === 0)
    throw new RangeError(
      `Quat magnitude must be finite and greater than 0. x=${x}, y=${y}, z=${z}, w=${w}`,
    );
  return { x, y, z, w } as Quat;
}

export const Quat = Object.assign(makeQuat, {
  identity: (): Quat => makeQuat(),
});

const multiply = (a: Quat, b: Quat): Quat =>
  makeQuat(
    a.x * b.w + a.w * b.x + a.y * b.z - a.z * b.y,
    a.y * b.w + a.w * b.y + a.z * b.x - a.x * b.z,
    a.z * b.w + a.w * b.z + a.x * b.y - a.y * b.x,
    a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
  );

export type Rotation3D = {
  readonly degree: number;
  readonly axis: RotationAxis3D;
  readonly pivot: NormalizedPoint3D;
  /**
   * Returns this rotation followed by `quat`. As in PICO, the result's pivot is always
   * `NormalizedPoint3D.Center`.
   */
  rotateBy(quat: Quat): Rotation3D;
  /**
   * Returns this rotation followed by `rotation`. As in PICO, both pivots are ignored and the
   * result's pivot is always `NormalizedPoint3D.Center`.
   */
  rotateBy(rotation: Rotation3D): Rotation3D;
  /** Converts the degree and axis. A quaternion has no pivot, so it is lost. */
  toQuaternion(): Quat;
  readonly __brand: "Rotation3D";
};

const toQuaternion = (degree: number, axis: RotationAxis3D): Quat => {
  const halfAngle = (degree * Math.PI) / 360;
  // PICO leaves a zero axis as it is instead of failing.
  const scale = Math.sin(halfAngle) / (Math.hypot(axis.x, axis.y, axis.z) || 1);
  return makeQuat(
    axis.x * scale,
    axis.y * scale,
    axis.z * scale,
    Math.cos(halfAngle),
  );
};

const makeRotation = (
  degree: number,
  axis: RotationAxis3D,
  pivot: NormalizedPoint3D = NormalizedPoint3D.Center,
): Rotation3D =>
  // Methods are non-enumerable so that only the data crosses the native bridge.
  Object.defineProperties({ degree, axis, pivot } as Rotation3D, {
    rotateBy: {
      value: (other: Quat | Rotation3D) =>
        fromQuaternion(
          multiply(
            "degree" in other ? other.toQuaternion() : other,
            toQuaternion(degree, axis),
          ),
        ),
    },
    toQuaternion: { value: () => toQuaternion(degree, axis) },
  });

/** Same threshold as PICO, below which a rotation counts as identity. */
const EPSILON = 1e-6;

const fromQuaternion = ({ x, y, z, w }: Quat): Rotation3D => {
  const magnitude = Math.hypot(x, y, z, w);
  const axisLength = Math.hypot(x, y, z);
  if (magnitude < EPSILON || axisLength / magnitude < EPSILON)
    return Rotation3D.identity();

  // q and -q are the same rotation. PICO picks the one with an angle of at most 180 degrees.
  const scale = (w < 0 ? -1 : 1) / axisLength;
  return makeRotation(
    (Math.atan2(axisLength, Math.abs(w)) * 360) / Math.PI,
    makeAxis(x * scale, y * scale, z * scale),
  );
};

export const Rotation3D = Object.assign(makeRotation, {
  /**
   * The result's degree is between 0 and 180, its axis is normalized, and its pivot is
   * `NormalizedPoint3D.Center`.
   */
  fromQuaternion,
  identity: (): Rotation3D => makeRotation(0, RotationAxis3D.Z),
});
