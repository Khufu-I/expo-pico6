import assert from "node:assert/strict";
import { test } from "node:test";

import {
  EulerAngles,
  Matrix4,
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

const quarterY = Quat(RotationAxis3D.Y, Math.PI / 2);

test("copies Quat and constructs it from an axis and an angle in radians", () => {
  assert.deepEqual(Quat(Quat(1, 2, 3, 4)), { x: 1, y: 2, z: 3, w: 4 });
  assertClose(quarterY, { x: 0, y: HALF_SQRT, z: 0, w: HALF_SQRT });
  assertClose(Quat({ x: 0, y: 3, z: 0 }, Math.PI / 2), {
    x: 0,
    y: HALF_SQRT,
    z: 0,
    w: HALF_SQRT,
  });
  assert.throws(() => Quat(RotationAxis3D.Y, Number.NaN), RangeError);
});

test("applies Quat operators", () => {
  const a = Quat(1, 2, 3, 4);
  const b = Quat(5, 6, 7, 8);
  assert.deepEqual(a.times(b), { x: 24, y: 48, z: 48, w: -6 });
  assert.deepEqual(a.times(2), { x: 2, y: 4, z: 6, w: 8 });
  assert.deepEqual(a.div(2), { x: 0.5, y: 1, z: 1.5, w: 2 });
  assert.deepEqual(a.plus(b), { x: 6, y: 8, z: 10, w: 12 });
  assert.deepEqual(b.minus(a), { x: 4, y: 4, z: 4, w: 4 });
  assert.deepEqual(a.unaryMinus(), { x: -1, y: -2, z: -3, w: -4 });
  assert.deepEqual(a.conjugate(), { x: -1, y: -2, z: -3, w: 4 });
  assert.equal(Quat.dot(a, b), 70);
  assert.throws(() => a.div(1e-7), RangeError);
  assert.throws(() => a.minus(a), RangeError);
});

test("measures, normalizes, and compares Quat", () => {
  const quat = Quat(0, 3, 0, 4);
  assert.equal(quat.length(), 5);
  assertClose(quat.normalize(), { x: 0, y: 0.6, z: 0, w: 0.8 });
  assert.ok(quat.isFinite());
  assert.ok(quat.equals(Quat(0, 3 + 1e-7, 0, 4)));
  assert.ok(!quat.equals(quat.unaryMinus()));
  assert.ok(quat.equivalentCheck(quat.unaryMinus()));
  assert.ok(!quat.equivalentCheck(quat.conjugate()));
});

test("rotates vectors with Quat", () => {
  assertClose(quarterY.rotateVector({ x: 1, y: 2, z: 0 }), {
    x: 0,
    y: 2,
    z: -1,
  });
  // times applies its argument first.
  const quarterX = Quat(RotationAxis3D.X, Math.PI / 2);
  const vector = { x: 1, y: 2, z: 3 };
  assertClose(
    quarterY.times(quarterX).rotateVector(vector),
    quarterY.rotateVector(quarterX.rotateVector(vector)),
  );
});

test("converts Quat to an angle in degrees and an axis", () => {
  const [angle, axis] = quarterY.unaryMinus().toAngleAxis();
  assertClose({ angle }, { angle: 90 });
  assertClose(axis, { x: 0, y: 1, z: 0 });
  assert.deepEqual(Quat().toAngleAxis(), [0, { x: 0, y: 0, z: 1 }]);
});

test("converts between Quat and EulerAngles", () => {
  assert.deepEqual(EulerAngles(), { pitch: 0, yaw: 0, roll: 0 });
  const angles = EulerAngles(20, -130, 50);
  assertClose(angles.toQuat().toEulerAngles(), {
    pitch: 20,
    yaw: -130,
    roll: 50,
  });
  assertClose(EulerAngles(0, 90).toQuat(), {
    x: 0,
    y: HALF_SQRT,
    z: 0,
    w: HALF_SQRT,
  });
  assert.ok(angles.equivalentCheck(EulerAngles(20, 230, 50)));
  assert.ok(!angles.equals(EulerAngles(20, 230, 50)));
  assert.throws(() => EulerAngles(Number.NaN), RangeError);

  const locked = Quat(RotationAxis3D.X, Math.PI / 2).times(
    Quat(RotationAxis3D.Z, Math.PI / 6),
  );
  assert.ok(locked.toEulerAngles().toQuat().equivalentCheck(locked));
});

test("interpolates Quat along the short and the long path", () => {
  const start = Quat();
  const angleAt = (quat: Quat) => ({ angle: quat.toAngleAxis()[0] });

  assertClose(angleAt(Quat.slerp(start, quarterY, 0.25)), { angle: 22.5 });
  assertClose(angleAt(Quat.slerp(start, quarterY.unaryMinus(), 0.25)), {
    angle: 22.5,
  });
  assertClose(angleAt(Quat.nlerp(start, quarterY, 0.5)), { angle: 45 });

  // A third of the 270 degrees around -Y.
  const long = Quat.slerpLongPath(start, quarterY, 1 / 3);
  assertClose(angleAt(long), { angle: 90 });
  assertClose(long.toAngleAxis()[1], { x: 0, y: -1, z: 0 });

  for (const interpolate of [Quat.nlerp, Quat.slerp, Quat.slerpLongPath]) {
    assert.ok(interpolate(start, quarterY, -1).equals(start));
    assert.ok(interpolate(start, quarterY.times(2), 2).equals(quarterY));
  }
  assert.ok(Quat.slerp(quarterY, quarterY, 0.5).equals(quarterY));
});

test("copies Rotation3D, keeping omitted values and methods", () => {
  const rotation = Rotation3D(90, RotationAxis3D.X, NormalizedPoint3D.Left);
  assert.deepEqual(rotation.copy(), rotation);
  assert.deepEqual(
    rotation.copy(undefined, RotationAxis3D.Y),
    Rotation3D(90, RotationAxis3D.Y, NormalizedPoint3D.Left),
  );
  assertClose(rotation.copy(45).rotateBy(rotation), { degree: 135 });
});

test("converts Quat to a row-major Matrix4", () => {
  const identity = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  assert.deepEqual(Matrix4.identity().toFloatArray(), identity);
  assert.deepEqual(Quat().toMatrix(), Matrix4.identity());
  assert.deepEqual(Quat(1e-7, 0, 0, 0).toMatrix(), Matrix4.identity());

  // Not normalized, and rotating around every axis.
  const quat = Quat(1, -2, 3, 4);
  const m = quat.toMatrix();
  const { x, y, z } = quat.normalize().rotateVector({ x: 5, y: 6, z: 7 });
  assertClose(
    {
      x: m.m00 * 5 + m.m01 * 6 + m.m02 * 7,
      y: m.m10 * 5 + m.m11 * 6 + m.m12 * 7,
      z: m.m20 * 5 + m.m21 * 6 + m.m22 * 7,
    },
    { x, y, z },
  );
  assert.deepEqual(m.toFloatArray(), Object.values(m));
  assert.deepEqual(m.toFloatArray().slice(12), [0, 0, 0, 1]);
  assert.throws(
    () => Matrix4(Number.NaN, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1),
    RangeError,
  );
});
