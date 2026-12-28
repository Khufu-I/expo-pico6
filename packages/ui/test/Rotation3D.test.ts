import { beforeEach, expect, jest, test } from "@jest/globals";
import { requireNativeModule } from "expo";

import type { Quat } from "../src/core/math/Quat.ts";
import { NormalizedPoint3D } from "../src/ui/foundation/geometry/NormalizedPoint3D.ts";
import { Rotation3D } from "../src/ui/foundation/geometry/Rotation3D.ts";
import { RotationAxis3D } from "../src/ui/foundation/geometry/RotationAxis3D.ts";

jest.mock("expo", () => {
  const modules = {
    ExpoPico6: {
      "Rotation3D.identity": jest.fn(),
      "Rotation3D.fromQuaternion": jest.fn(),
      "Rotation3D.toQuaternion": jest.fn(),
      "Rotation3D.rotateBy": jest.fn(),
      "Rotation3D.rotateByQuat": jest.fn(),
    },
  };
  return { requireNativeModule: (name: keyof typeof modules) => modules[name] };
});

const native =
  requireNativeModule<
    Record<
      `Rotation3D.${"identity" | "fromQuaternion" | "toQuaternion" | "rotateBy" | "rotateByQuat"}`,
      jest.Mock
    >
  >("ExpoPico6");

const quat = { x: 0, y: 0.6, z: 0, w: 0.8 } as Quat;

/** Plain data without methods, as the native bridge returns it. */
const nativeRotation = {
  degree: 30,
  axis: { x: 0, y: 0, z: 1 },
  pivot: { x: 0.5, y: 0.5, z: 0.5 },
};

const tilt = Rotation3D(90, RotationAxis3D.X);
const turn = Rotation3D(45, RotationAxis3D.Y, NormalizedPoint3D.Left);

beforeEach(() => {
  jest.resetAllMocks();
});

test("stores its values, with the center as the default pivot", () => {
  expect(turn).toStrictEqual({
    degree: 45,
    axis: { x: 0, y: 1, z: 0 },
    pivot: { x: 0, y: 0.5, z: 0.5 },
  });
  expect(tilt.pivot).toBe(NormalizedPoint3D.Center);
});

test("only data is enumerable", () => {
  const keys: string[] = [];
  for (const key in tilt) keys.push(key);
  expect(keys).toStrictEqual(["degree", "axis", "pivot"]);
});

test("rotateBy forwards a rotation", () => {
  native["Rotation3D.rotateBy"].mockReturnValue(nativeRotation);
  expect(tilt.rotateBy(turn)).toStrictEqual(nativeRotation);
  expect(native["Rotation3D.rotateBy"].mock.calls).toStrictEqual([
    [tilt, turn],
  ]);
  expect(native["Rotation3D.rotateByQuat"]).not.toHaveBeenCalled();
});

test("rotateBy forwards a quaternion", () => {
  native["Rotation3D.rotateByQuat"].mockReturnValue(nativeRotation);
  expect(tilt.rotateBy(quat)).toStrictEqual(nativeRotation);
  expect(native["Rotation3D.rotateByQuat"].mock.calls).toStrictEqual([
    [tilt, quat],
  ]);
  expect(native["Rotation3D.rotateBy"]).not.toHaveBeenCalled();
});

test.each([
  ["identity", () => Rotation3D.identity()],
  ["fromQuaternion", () => Rotation3D.fromQuaternion(quat)],
  ["rotateBy", () => tilt.rotateBy(turn)],
  ["rotateByQuat", () => tilt.rotateBy(quat)],
] as const)("the result of %s can be chained", (name, rotate) => {
  native[`Rotation3D.${name}`].mockReturnValue(nativeRotation);
  native["Rotation3D.toQuaternion"].mockReturnValue(quat);
  expect(rotate().toQuaternion()).toBe(quat);
  expect(native["Rotation3D.toQuaternion"].mock.calls).toStrictEqual([
    [nativeRotation],
  ]);
});
