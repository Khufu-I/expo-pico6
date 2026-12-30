import { expect, test } from "@jest/globals";

import { alignDepth } from "../src/ui/foundation/layout/alignDepth.ts";
import { DepthAlignment } from "../src/ui/foundation/layout/DepthAlignment.ts";
import { depth } from "../src/ui/foundation/layout/depth.ts";
import { depthIn } from "../src/ui/foundation/layout/depthIn.ts";
import { padding3D } from "../src/ui/foundation/layout/padding3D.ts";
import { requiredDepth } from "../src/ui/foundation/layout/requiredDepth.ts";
import { requiredDepthIn } from "../src/ui/foundation/layout/requiredDepthIn.ts";

const sides = (
  start: number,
  top: number,
  end: number,
  bottom: number,
  back: number,
  front: number,
) => ({ $type: "padding3D", start, top, end, bottom, back, front });

test("depth modifiers default to Dp.Unspecified", () => {
  expect(depth()).toStrictEqual({ $type: "depth", depth: Number.NaN });
  expect(depth(24)).toStrictEqual({ $type: "depth", depth: 24 });
  expect(depthIn(8)).toStrictEqual({
    $type: "depthIn",
    min: 8,
    max: Number.NaN,
  });
  expect(requiredDepth(24)).toStrictEqual({
    $type: "requiredDepth",
    depth: 24,
  });
  expect(requiredDepthIn(undefined, 48)).toStrictEqual({
    $type: "requiredDepthIn",
    min: Number.NaN,
    max: 48,
  });
});

test("padding3D picks the overload by the number of arguments", () => {
  expect(padding3D(4)).toStrictEqual(sides(4, 4, 4, 4, 4, 4));
  expect(padding3D(1, 2)).toStrictEqual(sides(1, 2, 1, 2, 0, 0));
  expect(padding3D(1, 2, 3)).toStrictEqual(sides(1, 2, 1, 2, 3, 3));
  expect(padding3D(1, 2, 3, 4)).toStrictEqual(sides(1, 2, 3, 4, 0, 0));
  expect(
    padding3D(undefined, undefined, undefined, undefined, 5, 6),
  ).toStrictEqual(sides(0, 0, 0, 0, 5, 6));
});

test("alignDepth centers by default", () => {
  expect(alignDepth()).toStrictEqual({
    $type: "alignDepth",
    alignment: "DepthCenter",
  });
  expect(alignDepth(DepthAlignment.DepthFront)).toStrictEqual({
    $type: "alignDepth",
    alignment: "DepthFront",
  });
});
