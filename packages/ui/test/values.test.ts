import assert from "node:assert/strict";
import { test } from "node:test";

import { Source } from "../src/source.ts";
import { TextureLayout, ViewPoint } from "../src/types.ts";

test("enum values serialize as their PICO names", () => {
  assert.equal(TextureLayout.None, "None");
  assert.deepEqual(ViewPoint.FrontOnly, ["Front"]);
  assert.deepEqual(ViewPoint.All, ["Front", "Right", "Back", "Left"]);
});

test("Source builds the URIs the native module expects", () => {
  assert.deepEqual(Source.assets("models/fox.glb"), {
    uri: "asset://models/fox.glb",
  });
  assert.deepEqual(Source.file("/data/user/0/app/files/my fox #1?.glb"), {
    uri: "file:///data/user/0/app/files/my fox #1?.glb",
  });
});
