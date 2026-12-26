import { requireNativeModule } from "expo";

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

/** Defined in `SpatialMath.kt`. Each function calls the PICO API it is named after. */
type NativeMath = {
  Quat(x: number, y: number, z: number, w: number): Quat;
  "Quat.identity"(): Quat;
  "Rotation3D.identity"(): Rotation3D;
  "Rotation3D.fromQuaternion"(quat: Quat): Rotation3D;
  "Rotation3D.toQuaternion"(rotation: Rotation3D): Quat;
  "Rotation3D.rotateBy"(rotation: Rotation3D, other: Rotation3D): Rotation3D;
  "Rotation3D.rotateByQuat"(rotation: Rotation3D, quat: Quat): Rotation3D;
};

export type Quat = {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly w: number;
  readonly __brand: "Quat";
};

type Rotation3DMethods = {
  /** The result's pivot is always `NormalizedPoint3D.Center`. */
  rotateBy(quat: Quat): Rotation3D;
  /** The result's pivot is always `NormalizedPoint3D.Center`. */
  rotateBy(rotation: Rotation3D): Rotation3D;
  toQuaternion(): Quat;
};

export type Rotation3D = {
  readonly degree: number;
  readonly axis: RotationAxis3D;
  readonly pivot: NormalizedPoint3D;
  readonly __brand: "Rotation3D";
} & Rotation3DMethods;

const native = requireNativeModule<NativeMath>("ExpoPico6");

/** Makes methods non-enumerable so that only the data crosses the native bridge. */
const describeMethods = (methods: object): PropertyDescriptorMap =>
  Object.fromEntries(
    Object.entries(methods).map(([name, value]) => [name, { value }]),
  );

function makeQuat(): Quat;
function makeQuat(x: number, y: number, z: number, w: number): Quat;
function makeQuat(x = 0, y = 0, z = 0, w = 1): Quat {
  return native.Quat(x, y, z, w);
}

export const Quat = Object.assign(makeQuat, {
  identity: (): Quat => native["Quat.identity"](),
});

const rotationMethods = describeMethods({
  rotateBy(other: Quat | Rotation3D) {
    return toRotation(
      "degree" in other
        ? native["Rotation3D.rotateBy"](this, other)
        : native["Rotation3D.rotateByQuat"](this, other),
    );
  },
  toQuaternion() {
    return native["Rotation3D.toQuaternion"](this);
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

/** Native results are plain data, so their methods have to be added back. */
const toRotation = ({ degree, axis, pivot }: Rotation3D): Rotation3D =>
  makeRotation(degree, axis, pivot);

export const Rotation3D = Object.assign(makeRotation, {
  fromQuaternion: (quat: Quat): Rotation3D =>
    toRotation(native["Rotation3D.fromQuaternion"](quat)),
  identity: (): Rotation3D => toRotation(native["Rotation3D.identity"]()),
});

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

export type Rect = {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
  readonly __brand: "Rect";
};

const makeRect = (
  left: number,
  top: number,
  right: number,
  bottom: number,
): Rect => ({ left, top, right, bottom }) as Rect;

export const Rect = Object.assign(makeRect, { Zero: makeRect(0, 0, 0, 0) });

export type DeviceCrop = {
  readonly cornerBounds: Rect;
  readonly clipBounds: Rect;
  readonly radius: number;
  readonly __brand: "DeviceCrop";
};

/**
 * Crop area of a `StereoImage`, in dp. Both bounds are relative to the window, not to the image:
 * `cornerBounds` is where the corners are rounded by `radius`, `clipBounds` is what stays visible.
 */
export const DeviceCrop = (
  cornerBounds: Rect,
  clipBounds: Rect,
  radius: number,
): DeviceCrop => ({ cornerBounds, clipBounds, radius }) as DeviceCrop;
