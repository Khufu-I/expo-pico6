import assert from "node:assert/strict";
import { test } from "node:test";

import {
  NormalizedPoint3D,
  Quat,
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
    axis: { x: 0, y: 0, z: 1 },
    pivot: { x: 0.5, y: 0.5, z: 0.5 },
  });
});

const assertClose = (
  actual: Record<string, unknown>,
  expected: Record<string, number>,
) => {
  for (const [key, value] of Object.entries(expected))
    assert.ok(
      Math.abs(Number(actual[key]) - value) < 1e-9,
      `${key}: ${actual[key]} is not close to ${value}`,
    );
};

const HALF_SQRT = Math.SQRT1_2;

test("constructs Quat and rejects illegal values", () => {
  assert.deepEqual(Quat(), { x: 0, y: 0, z: 0, w: 1 });
  assert.deepEqual(Quat.identity(), Quat());
  assert.deepEqual(Quat(1, 2, 3, 4), { x: 1, y: 2, z: 3, w: 4 });
  assert.throws(() => Quat(0, 0, 0, 0), RangeError);
  assert.throws(() => Quat(Number.NaN, 0, 0, 1), RangeError);
  assert.throws(() => Quat(0, Number.POSITIVE_INFINITY, 0, 1), RangeError);
});

test("converts Rotation3D to Quat, normalizing the axis", () => {
  const expected = { x: 0, y: HALF_SQRT, z: 0, w: HALF_SQRT };
  assertClose(Rotation3D(90, RotationAxis3D.Y).toQuaternion(), expected);
  assertClose(Rotation3D(90, RotationAxis3D(0, 5, 0)).toQuaternion(), expected);
  assert.deepEqual(Rotation3D.identity().toQuaternion(), Quat.identity());
});

test("converts Quat to Rotation3D with an angle of at most 180 degrees", () => {
  const rotation = Rotation3D.fromQuaternion(Quat(0, 2, 0, 2));
  assertClose(rotation, { degree: 90 });
  assertClose(rotation.axis, { x: 0, y: 1, z: 0 });
  assert.deepEqual(rotation.pivot, NormalizedPoint3D.Center);

  const wrapped = Rotation3D.fromQuaternion(
    Rotation3D(270, RotationAxis3D.Y).toQuaternion(),
  );
  assertClose(wrapped, { degree: 90 });
  assertClose(wrapped.axis, { x: 0, y: -1, z: 0 });
});

test("converts rotations without an effect to identity", () => {
  for (const rotation of [
    Rotation3D.identity(),
    Rotation3D(360, RotationAxis3D.X),
    Rotation3D(90, RotationAxis3D.Zero),
    Rotation3D(180, RotationAxis3D.Zero),
  ])
    assert.deepEqual(
      Rotation3D.fromQuaternion(rotation.toQuaternion()),
      Rotation3D.identity(),
    );
});

test("rotateBy applies the argument after the receiver and resets the pivot", () => {
  const x = Rotation3D(90, RotationAxis3D.X, NormalizedPoint3D.Left);
  const y = Rotation3D(90, RotationAxis3D.Y, NormalizedPoint3D.Right);
  for (const rotation of [x.rotateBy(y), x.rotateBy(y.toQuaternion())]) {
    assertClose(rotation, { degree: 120 });
    // The opposite order would give a positive z.
    const component = 1 / Math.sqrt(3);
    assertClose(rotation.axis, { x: component, y: component, z: -component });
    assert.deepEqual(rotation.pivot, NormalizedPoint3D.Center);
  }
  assertClose(x.rotateBy(x), { degree: 180 });
});

test("only Rotation3D data is enumerable, as the native bridge requires", () => {
  const keys: string[] = [];
  for (const key in Rotation3D(90, RotationAxis3D.X).rotateBy(Quat()))
    keys.push(key);
  assert.deepEqual(keys, ["degree", "axis", "pivot"]);
});
