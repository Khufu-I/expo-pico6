import { expect, test } from "@jest/globals";

import { TextureLayout } from "../src/ui/design/stereoImage/TextureLayout.ts";
import { Source } from "../src/ui/foundation/content/Source.ts";
import { ViewPoint } from "../src/ui/platform/ViewPoint.ts";

test("enum values serialize as their PICO names", () => {
  expect(TextureLayout.None).toBe("None");
  expect(ViewPoint.FrontOnly).toStrictEqual(["Front"]);
  expect(ViewPoint.All).toStrictEqual(["Front", "Right", "Back", "Left"]);
});

test("Source builds the URIs the native module expects", () => {
  expect(Source.assets("models/fox.glb")).toStrictEqual({
    uri: "asset://models/fox.glb",
  });
  expect(Source.file("/data/user/0/app/files/my fox #1?.glb")).toStrictEqual({
    uri: "file:///data/user/0/app/files/my fox #1?.glb",
  });
});
