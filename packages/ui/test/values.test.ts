import { expect, jest, test } from "@jest/globals";

import { TextureLayout } from "../src/ui/design/stereoImage/TextureLayout.ts";
import { HorizontalPlacement } from "../src/ui/design/windows/popup/HorizontalPlacement.ts";
import { VerticalPlacement } from "../src/ui/design/windows/popup/VerticalPlacement.ts";
import { rememberSpatialPopupPositionProvider } from "../src/ui/design/windows/rememberSpatialPopupPositionProvider.ts";
import { ToolbarDefaults } from "../src/ui/design/windows/ToolbarDefaults.ts";
import { Source } from "../src/ui/foundation/content/Source.ts";
import { Color } from "../src/ui/graphics/Color.ts";
import { ViewPoint } from "../src/ui/platform/ViewPoint.ts";

jest.mock("expo", () => ({ requireNativeModule: () => ({}) }));

test("enum values serialize as their PICO names", () => {
  expect(TextureLayout.None).toBe("None");
  expect(ViewPoint.FrontOnly).toStrictEqual([ViewPoint.Front]);
  expect(ViewPoint.All).toStrictEqual([
    ViewPoint.Front,
    ViewPoint.Right,
    ViewPoint.Back,
    ViewPoint.Left,
  ]);
  expect(ViewPoint.All.map((vp) => vp.name)).toStrictEqual([
    "Front",
    "Right",
    "Back",
    "Left",
  ]);
});

test("Source builds the URIs the native module expects", () => {
  expect(Source.assets("models/fox.glb")).toStrictEqual({
    uri: "asset://models/fox.glb",
  });
  expect(Source.file("/data/user/0/app/files/my fox #1?.glb")).toStrictEqual({
    uri: "file:///data/user/0/app/files/my fox #1?.glb",
  });
});

test("popup position provider defaults to above the start of the anchor", () => {
  expect(rememberSpatialPopupPositionProvider()).toStrictEqual({
    horizontalPlacement: { placement: "AlignStart", offset: 0 },
    verticalPlacement: { placement: "Above", offset: 8 },
  });
  expect(
    rememberSpatialPopupPositionProvider(
      HorizontalPlacement.toEndOf(4),
      VerticalPlacement.center(),
    ),
  ).toStrictEqual({
    horizontalPlacement: { placement: "ToEndOf", offset: 4 },
    verticalPlacement: { placement: "Center", offset: 0 },
  });
});

test("ToolbarDefaults matches PICO's defaults", () => {
  expect(ToolbarDefaults.contentConfiguration()).toStrictEqual({
    enableMaterial: true,
    backgroundColor: Color.Transparent,
    cornerSize: 32,
    contentPadding: { start: 8, top: 8, end: 8, bottom: 8 },
    itemGap: 4,
    minWidth: 72,
  });
  expect(
    ToolbarDefaults.supportingConfiguration(false, Color.Red, 16, { start: 4 })
      .contentPadding,
  ).toStrictEqual({ start: 4 });
});
