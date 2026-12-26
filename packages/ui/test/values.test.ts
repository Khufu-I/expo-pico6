import assert from "node:assert/strict";
import { test } from "node:test";

import { Source } from "../src/source.ts";
import { ViewPoint } from "../src/types.ts";

test("enum values serialize as their PICO names", () => {
  assert.deepEqual(ViewPoint.FrontOnly, ["Front"]);
  assert.deepEqual(ViewPoint.All, ["Front", "Right", "Back", "Left"]);
});

test("Source builds URIs that survive decoding", () => {
  assert.deepEqual(Source.assets("models/fox.glb"), {
    uri: "asset://models/fox.glb",
  });
  const path = "/data/user/0/app/files/my fox #1?.glb";
  const { uri } = Source.file(path);
  assert.equal(decodeURIComponent(new URL(uri).pathname), path);
});
