import type { Vector3 } from "./types";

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

/** Same threshold as PICO. */
const EPSILON = 1e-6;

const isClose = (a: number, b: number) => Math.abs(a - b) <= EPSILON;

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

/** Makes methods non-enumerable so that only the data crosses the native bridge. */
const describeMethods = (methods: object): PropertyDescriptorMap =>
  Object.fromEntries(
    Object.entries(methods).map(([name, value]) => [name, { value }]),
  );

type Matrix4Methods = {
  /** Returns the values in row-major order. */
  toFloatArray(): number[];
};

/** A row-major matrix for column vectors: `m03`, `m13` and `m23` are the translation. */
export type Matrix4 = {
  readonly m00: number;
  readonly m01: number;
  readonly m02: number;
  readonly m03: number;
  readonly m10: number;
  readonly m11: number;
  readonly m12: number;
  readonly m13: number;
  readonly m20: number;
  readonly m21: number;
  readonly m22: number;
  readonly m23: number;
  readonly m30: number;
  readonly m31: number;
  readonly m32: number;
  readonly m33: number;
  readonly __brand: "Matrix4";
} & Matrix4Methods;

const matrixMethods = describeMethods({
  toFloatArray() {
    return [
      this.m00,
      this.m01,
      this.m02,
      this.m03,
      this.m10,
      this.m11,
      this.m12,
      this.m13,
      this.m20,
      this.m21,
      this.m22,
      this.m23,
      this.m30,
      this.m31,
      this.m32,
      this.m33,
    ];
  },
} satisfies Matrix4Methods & ThisType<Matrix4>);

const makeMatrix = (
  m00: number,
  m01: number,
  m02: number,
  m03: number,
  m10: number,
  m11: number,
  m12: number,
  m13: number,
  m20: number,
  m21: number,
  m22: number,
  m23: number,
  m30: number,
  m31: number,
  m32: number,
  m33: number,
): Matrix4 => {
  const values = {
    m00,
    m01,
    m02,
    m03,
    m10,
    m11,
    m12,
    m13,
    m20,
    m21,
    m22,
    m23,
    m30,
    m31,
    m32,
    m33,
  };
  for (const [name, value] of Object.entries(values))
    if (!Number.isFinite(value))
      throw new RangeError(`Matrix4 ${name} must be finite: ${value}`);
  return Object.defineProperties(values as Matrix4, matrixMethods);
};

export const Matrix4 = Object.assign(makeMatrix, {
  identity: (): Matrix4 =>
    makeMatrix(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1),
});

type QuatMethods = {
  /** Multiplies two quaternions. The result rotates by `other` first, then by this one. */
  times(other: Quat): Quat;
  /** Multiplies every component. Throws if the result is zero. */
  times(scalar: number): Quat;
  /** Divides every component. Throws if `scalar` is within 1e-6 of zero. */
  div(scalar: number): Quat;
  /** Adds component-wise. Throws if the result is zero. */
  plus(other: Quat): Quat;
  /** Subtracts component-wise. Throws if the result is zero, so for equal quaternions. */
  minus(other: Quat): Quat;
  /** Negates every component, which represents the same rotation. */
  unaryMinus(): Quat;
  isFinite(): boolean;
  /** Compares components with a tolerance of 1e-6. */
  equals(other: Quat): boolean;
  /** Whether both represent the same rotation: they are equal, or one is the negated other. */
  equivalentCheck(other: Quat): boolean;
  /** Assumes a unit quaternion. */
  toEulerAngles(): EulerAngles;
  /** Returns the rotation matrix. Normalizes the quaternion first. */
  toMatrix(): Matrix4;
  /** Returns the angle in degrees, between 0 and 180, and the normalized axis. */
  toAngleAxis(): readonly [angle: number, axis: Vector3];
  /** Rotates `vector`. Assumes a unit quaternion. */
  rotateVector(vector: Vector3): Vector3;
  normalize(): Quat;
  /** For a unit quaternion, this is the inverse rotation. */
  conjugate(): Quat;
  length(): number;
};

export type Quat = {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly w: number;
  readonly __brand: "Quat";
} & QuatMethods;

const quatMethods = describeMethods({
  times(other: Quat | number) {
    if (typeof other === "number")
      return makeQuat(
        this.x * other,
        this.y * other,
        this.z * other,
        this.w * other,
      );
    const { x, y, z, w } = this;
    return makeQuat(
      x * other.w + w * other.x + y * other.z - z * other.y,
      y * other.w + w * other.y + z * other.x - x * other.z,
      z * other.w + w * other.z + x * other.y - y * other.x,
      w * other.w - x * other.x - y * other.y - z * other.z,
    );
  },
  div(scalar) {
    if (!(Math.abs(scalar) > EPSILON))
      throw new RangeError(`Quat divisor is too close to zero: ${scalar}`);
    return makeQuat(
      this.x / scalar,
      this.y / scalar,
      this.z / scalar,
      this.w / scalar,
    );
  },
  plus(other) {
    return makeQuat(
      this.x + other.x,
      this.y + other.y,
      this.z + other.z,
      this.w + other.w,
    );
  },
  minus(other) {
    return makeQuat(
      this.x - other.x,
      this.y - other.y,
      this.z - other.z,
      this.w - other.w,
    );
  },
  unaryMinus() {
    return makeQuat(-this.x, -this.y, -this.z, -this.w);
  },
  isFinite() {
    return [this.x, this.y, this.z, this.w].every(Number.isFinite);
  },
  equals(other) {
    return (
      isClose(this.x, other.x) &&
      isClose(this.y, other.y) &&
      isClose(this.z, other.z) &&
      isClose(this.w, other.w)
    );
  },
  equivalentCheck(other) {
    return this.equals(other) || this.equals(other.unaryMinus());
  },
  toEulerAngles() {
    const { x, y, z, w } = this;
    const pitch = Math.asin(clamp(2 * (w * x - y * z), -1, 1));
    // Looking straight up or down, yaw and roll turn around the same axis, so PICO uses only yaw.
    const isGimbalLocked = Math.abs(Math.cos(pitch)) <= 1e-9;
    const yaw = isGimbalLocked
      ? Math.atan2(2 * (w * y - x * z), 1 - 2 * (y * y + z * z))
      : Math.atan2(2 * (x * z + w * y), 1 - 2 * (x * x + y * y));
    const roll = isGimbalLocked
      ? 0
      : Math.atan2(2 * (x * y + w * z), 1 - 2 * (x * x + z * z));
    return makeEulerAngles(
      radianToDegree(pitch),
      radianToDegree(yaw),
      radianToDegree(roll),
    );
  },
  toMatrix() {
    if (this.length() < EPSILON) return Matrix4.identity();
    const { x, y, z, w } = this.normalize();
    return makeMatrix(
      1 - 2 * (y * y + z * z),
      2 * (x * y - z * w),
      2 * (x * z + y * w),
      0,
      2 * (x * y + z * w),
      1 - 2 * (x * x + z * z),
      2 * (y * z - x * w),
      0,
      2 * (x * z - y * w),
      2 * (y * z + x * w),
      1 - 2 * (x * x + y * y),
      0,
      0,
      0,
      0,
      1,
    );
  },
  toAngleAxis() {
    const { x, y, z, w } = this;
    const magnitude = this.length();
    const axisLength = Math.hypot(x, y, z);
    if (magnitude < EPSILON || axisLength / magnitude < EPSILON)
      return [0, { x: 0, y: 0, z: 1 }];

    // q and -q are the same rotation. PICO picks the one with an angle of at most 180 degrees.
    const scale = (w < 0 ? -1 : 1) / axisLength;
    return [
      radianToDegree(2 * Math.atan2(axisLength, Math.abs(w))),
      { x: x * scale, y: y * scale, z: z * scale },
    ];
  },
  rotateVector(vector) {
    const { x, y, z, w } = this;
    const tx = y * vector.z - z * vector.y;
    const ty = z * vector.x - x * vector.z;
    const tz = x * vector.y - y * vector.x;
    return {
      x: vector.x + 2 * (w * tx + y * tz - z * ty),
      y: vector.y + 2 * (w * ty + z * tx - x * tz),
      z: vector.z + 2 * (w * tz + x * ty - y * tx),
    };
  },
  normalize() {
    const length = this.length();
    return length < EPSILON ? this : this.times(1 / length);
  },
  conjugate() {
    return makeQuat(-this.x, -this.y, -this.z, this.w);
  },
  length() {
    return Math.hypot(this.x, this.y, this.z, this.w);
  },
} satisfies QuatMethods & ThisType<Quat>);

function makeQuat(): Quat;
function makeQuat(x: number, y: number, z: number, w: number): Quat;
function makeQuat(another: Quat): Quat;
/** `rotAngle` is in radians. `rotAxis` doesn't have to be normalized. */
function makeQuat(rotAxis: Vector3, rotAngle: number): Quat;
function makeQuat(
  first: number | Quat | Vector3 = 0,
  second = 0,
  z = 0,
  w = 1,
): Quat {
  if (typeof first === "object") {
    if ("w" in first) return makeQuat(first.x, first.y, first.z, first.w);
    // PICO leaves a zero axis as it is instead of failing.
    const length = Math.hypot(first.x, first.y, first.z) || 1;
    const scale = Math.sin(second / 2) / length;
    return makeQuat(
      first.x * scale,
      first.y * scale,
      first.z * scale,
      Math.cos(second / 2),
    );
  }
  const magnitude = Math.hypot(first, second, z, w);
  if (!Number.isFinite(magnitude) || magnitude === 0)
    throw new RangeError(
      `Quat magnitude must be finite and greater than 0. x=${first}, y=${second}, z=${z}, w=${w}`,
    );
  return Object.defineProperties(
    { x: first, y: second, z, w } as Quat,
    quatMethods,
  );
}

const dot = (a: Quat, b: Quat): number =>
  a.x * b.x + a.y * b.y + a.z * b.z + a.w * b.w;

/** Adds the weighted components at once, as an intermediate zero `Quat` would throw. */
const blend = (
  start: Quat,
  startWeight: number,
  end: Quat,
  endWeight: number,
): Quat =>
  makeQuat(
    start.x * startWeight + end.x * endWeight,
    start.y * startWeight + end.y * endWeight,
    start.z * startWeight + end.z * endWeight,
    start.w * startWeight + end.w * endWeight,
  ).normalize();

const nlerp = (start: Quat, end: Quat, t: number): Quat => {
  const amount = clamp(t, 0, 1);
  if (amount === 0) return start.normalize();
  if (amount === 1) return end.normalize();
  return blend(
    start,
    1 - amount,
    dot(start, end) < 0 ? end.unaryMinus() : end,
    amount,
  );
};

const slerpAlong = (
  start: Quat,
  end: Quat,
  t: number,
  path: "short" | "long",
): Quat => {
  const amount = clamp(t, 0, 1);
  if (amount === 0) return start.normalize();
  if (amount === 1) return end.normalize();

  // q and -q are the same rotation, but lie on opposite sides, which decides the path.
  const cosine = dot(start, end);
  const isFlipped = path === "short" ? cosine < 0 : cosine > 0;
  const target = isFlipped ? end.unaryMinus() : end;
  const targetCosine = isFlipped ? -cosine : cosine;

  const isCollinear =
    path === "short" ? targetCosine > 1 - EPSILON : targetCosine < -1 + EPSILON;
  if (isCollinear) return blend(start, 1 - amount, target, amount);

  const theta = Math.acos(clamp(targetCosine, -1, 1));
  return blend(
    start,
    Math.sin((1 - amount) * theta) / Math.sin(theta),
    target,
    Math.sin(amount * theta) / Math.sin(theta),
  );
};

export const Quat = Object.assign(makeQuat, {
  identity: (): Quat => makeQuat(),
  dot,
  /** Faster than `slerp`, but without a constant angular velocity. Clamps `t` to 0 to 1. */
  nlerp,
  /** Takes the shortest path with a constant angular velocity. Clamps `t` to 0 to 1. */
  slerp: (start: Quat, end: Quat, t: number): Quat =>
    slerpAlong(start, end, t, "short"),
  /**
   * Like `slerp`, but the other way around. As in PICO, equal rotations have no defined path, and
   * throw at `t` = 0.5.
   */
  slerpLongPath: (start: Quat, end: Quat, t: number): Quat =>
    slerpAlong(start, end, t, "long"),
});

type EulerAnglesMethods = {
  toQuat(): Quat;
  isFinite(): boolean;
  /** Compares angles with a tolerance of 1e-6. */
  equals(other: EulerAngles): boolean;
  /** Whether both represent the same rotation. */
  equivalentCheck(other: EulerAngles): boolean;
};

/** Angles in degrees, applied as roll around Z, then pitch around X, then yaw around Y. */
export type EulerAngles = {
  readonly pitch: number;
  readonly yaw: number;
  readonly roll: number;
  readonly __brand: "EulerAngles";
} & EulerAnglesMethods;

const eulerAnglesMethods = describeMethods({
  toQuat() {
    const pitch = makeQuat(RotationAxis3D.X, degreeToRadian(this.pitch));
    const yaw = makeQuat(RotationAxis3D.Y, degreeToRadian(this.yaw));
    const roll = makeQuat(RotationAxis3D.Z, degreeToRadian(this.roll));
    return yaw.times(pitch).times(roll);
  },
  isFinite() {
    return [this.pitch, this.yaw, this.roll].every(Number.isFinite);
  },
  equals(other) {
    return (
      isClose(this.pitch, other.pitch) &&
      isClose(this.yaw, other.yaw) &&
      isClose(this.roll, other.roll)
    );
  },
  equivalentCheck(other) {
    return this.equals(other) || this.toQuat().equivalentCheck(other.toQuat());
  },
} satisfies EulerAnglesMethods & ThisType<EulerAngles>);

const requireFinite = (value: number, name: string): number => {
  if (!Number.isFinite(value))
    throw new RangeError(`EulerAngles ${name} must be finite: ${value}`);
  return value;
};

const degreeToRadian = (degree: number): number =>
  (requireFinite(degree, "degree") * Math.PI) / 180;

const radianToDegree = (radian: number): number =>
  (requireFinite(radian, "radian") * 180) / Math.PI;

const makeEulerAngles = (pitch = 0, yaw = 0, roll = 0): EulerAngles =>
  Object.defineProperties(
    {
      pitch: requireFinite(pitch, "pitch"),
      yaw: requireFinite(yaw, "yaw"),
      roll: requireFinite(roll, "roll"),
    } as EulerAngles,
    eulerAnglesMethods,
  );

export const EulerAngles = Object.assign(makeEulerAngles, {
  degreeToRadian,
  radianToDegree,
});

type Rotation3DMethods = {
  /** Returns a copy. Pass `undefined` to keep a value. */
  copy(
    degree?: number,
    axis?: RotationAxis3D,
    pivot?: NormalizedPoint3D,
  ): Rotation3D;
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
};

export type Rotation3D = {
  readonly degree: number;
  readonly axis: RotationAxis3D;
  readonly pivot: NormalizedPoint3D;
  readonly __brand: "Rotation3D";
} & Rotation3DMethods;

const rotationMethods = describeMethods({
  copy(degree, axis, pivot) {
    return makeRotation(
      degree ?? this.degree,
      axis ?? this.axis,
      pivot ?? this.pivot,
    );
  },
  rotateBy(other: Quat | Rotation3D) {
    const quat = "degree" in other ? other.toQuaternion() : other;
    return fromQuaternion(quat.times(this.toQuaternion()));
  },
  toQuaternion() {
    return makeQuat(this.axis, degreeToRadian(this.degree));
  },
} satisfies Rotation3DMethods & ThisType<Rotation3D>);

const makeRotation = (
  degree: number,
  axis: RotationAxis3D,
  pivot: NormalizedPoint3D = NormalizedPoint3D.Center,
): Rotation3D =>
  Object.defineProperties(
    { degree, axis, pivot } as Rotation3D,
    rotationMethods,
  );

const fromQuaternion = (quat: Quat): Rotation3D => {
  const [degree, { x, y, z }] = quat.toAngleAxis();
  return makeRotation(degree, makeAxis(x, y, z));
};

export const Rotation3D = Object.assign(makeRotation, {
  /**
   * The result's degree is between 0 and 180, its axis is normalized, and its pivot is
   * `NormalizedPoint3D.Center`.
   */
  fromQuaternion,
  identity: (): Rotation3D => makeRotation(0, RotationAxis3D.Z),
});
