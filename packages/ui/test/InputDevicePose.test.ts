import { expect, jest, test } from "@jest/globals";
import { requireNativeModule } from "expo";

import { InputDevicePose } from "../src/ui/foundation/gesture/data/InputDevicePose.ts";
import { Offset3D } from "../src/ui/geometry/Offset3D.ts";

jest.mock("expo", () => {
  const modules = {
    ExpoPico6: {
      "Rotation3D.identity": () => ({
        degree: 0,
        axis: { x: 0, y: 0, z: 0 },
        pivot: { x: 0.5, y: 0.5, z: 0.5 },
      }),
      "Offset3D.isValid": jest.fn(() => true),
      "Offset3D.getDistance": jest.fn(() => 5),
      "Offset3D.getDistanceSquared": jest.fn(() => 25),
      "Offset3D.isFinite": jest.fn(() => true),
      "Offset3D.isSpecified": jest.fn(() => true),
      "Offset3D.isUnspecified": jest.fn(() => false),
      "Offset3D.unaryMinus": jest.fn(() => ({ x: -3, y: -4, z: 0 })),
      "Offset3D.plus": jest.fn(() => ({ x: 4, y: 6, z: 3 })),
      "Offset3D.minus": jest.fn(() => ({ x: 2, y: 2, z: -3 })),
      "Offset3D.times": jest.fn(() => ({ x: 6, y: 8, z: 0 })),
      "Offset3D.div": jest.fn(() => ({ x: 1.5, y: 2, z: 0 })),
      "Offset3D.rem": jest.fn(() => ({ x: 1, y: 0, z: 0 })),
    },
  };
  return { requireNativeModule: (name: keyof typeof modules) => modules[name] };
});

const native =
  requireNativeModule<
    Record<
      | "Offset3D.isValid"
      | "Offset3D.getDistance"
      | "Offset3D.getDistanceSquared"
      | "Offset3D.isFinite"
      | "Offset3D.isSpecified"
      | "Offset3D.isUnspecified"
      | "Offset3D.unaryMinus"
      | "Offset3D.plus"
      | "Offset3D.minus"
      | "Offset3D.times"
      | "Offset3D.div"
      | "Offset3D.rem",
      jest.Mock
    >
  >("ExpoPico6");

test("the identity pose has no offset and PICO's identity rotation", () => {
  const { rawPosition, rawRotation } = InputDevicePose.identity();
  expect({ ...rawPosition }).toStrictEqual({ x: 0, y: 0, z: 0 });
  expect(rawRotation.degree).toBe(0);
  expect(rawRotation.rotateBy).toBeInstanceOf(Function);
});

test("Offset3D forwards methods, operators, and getters to PICO and keeps them non-enumerable", () => {
  const offset = Offset3D(3, 4, 0);
  const other = Offset3D(1, 2, 3);
  expect(offset.isValid()).toBe(true);
  expect(offset.getDistance()).toBe(5);
  expect(offset.getDistanceSquared()).toBe(25);
  expect(offset.isFinite).toBe(true);
  expect(offset.isSpecified).toBe(true);
  expect(offset.isUnspecified).toBe(false);
  expect(native["Offset3D.getDistance"].mock.calls).toStrictEqual([[offset]]);

  const sum = offset.plus(other);
  expect({ ...sum }).toStrictEqual({ x: 4, y: 6, z: 3 });
  expect(sum.getDistance).toBeInstanceOf(Function);
  expect({ ...offset.minus(other) }).toStrictEqual({ x: 2, y: 2, z: -3 });
  expect({ ...offset.unaryMinus() }).toStrictEqual({ x: -3, y: -4, z: 0 });
  expect({ ...offset.times(2) }).toStrictEqual({ x: 6, y: 8, z: 0 });
  expect({ ...offset.div(2) }).toStrictEqual({ x: 1.5, y: 2, z: 0 });
  expect({ ...offset.rem(2) }).toStrictEqual({ x: 1, y: 0, z: 0 });
  expect(native["Offset3D.plus"].mock.calls).toStrictEqual([[offset, other]]);
  expect(native["Offset3D.times"].mock.calls).toStrictEqual([[offset, 2]]);
  expect(Object.keys(offset)).toStrictEqual(["x", "y", "z"]);
});
