import { requireNativeModule } from "expo";

import type { Quat } from "../../../core/math/Quat.ts";
import { describeMethods, MODULE } from "../../../internal/native.ts";
import { NormalizedPoint3D } from "./NormalizedPoint3D.ts";
import type { RotationAxis3D } from "./RotationAxis3D.ts";

type NativeRotation3D = {
  "Rotation3D.identity"(): Rotation3D;
  "Rotation3D.fromQuaternion"(quat: Quat): Rotation3D;
  "Rotation3D.toQuaternion"(rotation: Rotation3D): Quat;
  "Rotation3D.rotateBy"(rotation: Rotation3D, other: Rotation3D): Rotation3D;
  "Rotation3D.rotateByQuat"(rotation: Rotation3D, quat: Quat): Rotation3D;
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

const native = requireNativeModule<NativeRotation3D>(MODULE);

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
export const toRotation = ({ degree, axis, pivot }: Rotation3D): Rotation3D =>
  makeRotation(degree, axis, pivot);

export const Rotation3D = Object.assign(makeRotation, {
  fromQuaternion: (quat: Quat): Rotation3D =>
    toRotation(native["Rotation3D.fromQuaternion"](quat)),
  identity: (): Rotation3D => toRotation(native["Rotation3D.identity"]()),
});
