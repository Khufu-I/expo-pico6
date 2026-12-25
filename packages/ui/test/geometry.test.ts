import assert from "node:assert/strict";
import { test } from "node:test";

import { resolveRotation } from "../src/geometry.ts";

test("resolves axes and pivots to PICO coordinates", () => {
  assert.deepEqual(
    resolveRotation({ degree: 12, axis: "NegY", pivot: "Left" }),
    {
      degree: 12,
      axis: { x: 0, y: -1, z: 0 },
      pivot: { x: 0, y: 0.5, z: 0.5 },
    },
  );
  assert.deepEqual(resolveRotation({ degree: 1, axis: "X" }).pivot, {
    x: 0.5,
    y: 0.5,
    z: 0.5,
  });
});
