import assert from "node:assert/strict";
import { test } from "node:test";

import { TextureLayout } from "../src/ui/design/stereoImage/TextureLayout.ts";
import { Source } from "../src/ui/foundation/content/Source.ts";
import { ViewPoint } from "../src/ui/platform/ViewPoint.ts";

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
