import assert from "node:assert/strict";
import { test } from "node:test";

import {
  NormalizedPoint3D,
  Rotation3D,
  RotationAxis3D,
} from "../src/geometry.ts";

test("constructs RotationAxis3D constants and custom vectors", () => {
  assert.deepEqual(RotationAxis3D.Y, { x: 0, y: 1, z: 0 });
  assert.deepEqual(RotationAxis3D.Zero, { x: 0, y: 0, z: 0 });
  assert.deepEqual(RotationAxis3D(), { x: 0, y: 0, z: 0 });
  assert.deepEqual(RotationAxis3D(0, -1, 0), { x: 0, y: -1, z: 0 });
});

test("constructs NormalizedPoint3D constants and custom points", () => {
  assert.deepEqual(NormalizedPoint3D.Center, { x: 0.5, y: 0.5, z: 0.5 });
  assert.deepEqual(NormalizedPoint3D.Left, { x: 0, y: 0.5, z: 0.5 });
  assert.deepEqual(NormalizedPoint3D.TopLeftBack, { x: 0, y: 0, z: 0 });
  assert.deepEqual(NormalizedPoint3D.BottomRightFront, { x: 1, y: 1, z: 1 });
  assert.deepEqual(NormalizedPoint3D(0.25, 0.5, 0.75), {
    x: 0.25,
    y: 0.5,
    z: 0.75,
  });
});

test("constructs Rotation3D with explicit, default, and identity values", () => {
  assert.deepEqual(Rotation3D(-12, RotationAxis3D.Y, NormalizedPoint3D.Left), {
    degree: -12,
    axis: { x: 0, y: 1, z: 0 },
    pivot: { x: 0, y: 0.5, z: 0.5 },
  });
  assert.deepEqual(Rotation3D(1, RotationAxis3D.X).pivot, {
    x: 0.5,
    y: 0.5,
    z: 0.5,
  });
  assert.deepEqual(Rotation3D.identity(), {
    degree: 0,
    axis: { x: 0, y: 0, z: 0 },
    pivot: { x: 0.5, y: 0.5, z: 0.5 },
  });
});
