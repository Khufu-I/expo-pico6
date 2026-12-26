import assert from "node:assert/strict";
import { test } from "node:test";

import { ViewPoint } from "../src/types.ts";

test("enum values serialize as their PICO names", () => {
  assert.deepEqual(ViewPoint.FrontOnly, ["Front"]);
  assert.deepEqual(ViewPoint.All, ["Front", "Right", "Back", "Left"]);
});
