import { expect, test } from "@jest/globals";

import { NormalizedPoint3D } from "../src/ui/foundation/geometry/NormalizedPoint3D.ts";
import { RotationAxis3D } from "../src/ui/foundation/geometry/RotationAxis3D.ts";

test("constructs RotationAxis3D constants and custom vectors", () => {
  expect(RotationAxis3D.Y).toStrictEqual({ x: 0, y: 1, z: 0 });
  expect(RotationAxis3D.Zero).toStrictEqual({ x: 0, y: 0, z: 0 });
  expect(RotationAxis3D()).toStrictEqual({ x: 0, y: 0, z: 0 });
  expect(RotationAxis3D(0, -1, 0)).toStrictEqual({ x: 0, y: -1, z: 0 });
});

test("constructs NormalizedPoint3D constants and custom points", () => {
  expect(NormalizedPoint3D.Center).toStrictEqual({ x: 0.5, y: 0.5, z: 0.5 });
  expect(NormalizedPoint3D.Left).toStrictEqual({ x: 0, y: 0.5, z: 0.5 });
  expect(NormalizedPoint3D.TopLeftBack).toStrictEqual({ x: 0, y: 0, z: 0 });
  expect(NormalizedPoint3D.BottomRightFront).toStrictEqual({
    x: 1,
    y: 1,
    z: 1,
  });
  expect(NormalizedPoint3D(0.25, 0.5, 0.75)).toStrictEqual({
    x: 0.25,
    y: 0.5,
    z: 0.75,
  });
});
