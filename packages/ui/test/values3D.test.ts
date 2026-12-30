import { expect, test } from "@jest/globals";

import { rangeTo } from "../src/ranges/rangeTo.ts";
import { AxisRanges } from "../src/ui/foundation/geometry/AxisRanges.ts";
import { IntOffset3D } from "../src/ui/foundation/geometry/IntOffset3D.ts";
import { NormalizedPoint3D } from "../src/ui/foundation/geometry/NormalizedPoint3D.ts";
import { Scale3D } from "../src/ui/foundation/geometry/Scale3D.ts";
import { IntSize3D } from "../src/ui/foundation/layout/IntSize3D.ts";

test("AxisRanges leaves axes without a range unlimited", () => {
  expect(AxisRanges(undefined, rangeTo(-1, 1))).toEqual({
    y: { start: -1, endInclusive: 1 },
  });
});

test("constructs integer offsets and sizes", () => {
  expect(IntOffset3D.Zero).toStrictEqual({ x: 0, y: 0, z: 0 });
  expect(IntOffset3D(1, 2, 3)).toStrictEqual({ x: 1, y: 2, z: 3 });
  expect(IntSize3D(1, 2, 3)).toStrictEqual({ width: 1, height: 2, depth: 3 });
});

test("Scale3D scales around the center by default", () => {
  expect(Scale3D.Default).toStrictEqual({
    scaleX: 1,
    scaleY: 1,
    scaleZ: 1,
    pivot: { x: 0.5, y: 0.5, z: 0.5 },
  });
  expect(Scale3D(1, 2, 3, NormalizedPoint3D.Top).pivot).toBe(
    NormalizedPoint3D.Top,
  );
});
