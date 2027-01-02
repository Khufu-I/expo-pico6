import { beforeEach, expect, jest, test } from "@jest/globals";
import { requireNativeModule } from "expo";

import { Vibrant } from "../src/ui/foundation/vibrant/Vibrant.ts";
import { Color } from "../src/ui/graphics/Color.ts";
import { ColorSpaces } from "../src/ui/graphics/colorspace/ColorSpaces.ts";

jest.mock("expo", () => {
  const ExpoPico6 = {
    Color: jest.fn(() => ({ value: "1" })),
    "Color.hsv": jest.fn(() => ({ value: "3" })),
    "Color.hsl": jest.fn(() => ({ value: "4" })),
    "Color.red": jest.fn(() => 0.25),
    "Color.green": jest.fn(() => 0.5),
    "Color.blue": jest.fn(() => 0.75),
    "Color.alpha": jest.fn(() => 1),
    "Color.colorSpace": jest.fn(() => "DisplayP3"),
    "Color.isSpecified": jest.fn(() => true),
    "Color.isUnspecified": jest.fn(() => false),
    "Color.copy": jest.fn(() => ({ value: "5" })),
    "Color.convert": jest.fn(() => ({ value: "6" })),
    "Color.withVibrant": jest.fn(() => ({ value: "2" })),
    "Color.obtainVibrant": jest.fn(() => "Light"),
    "Color.containsVibrant": jest.fn(() => true),
  };
  return { requireNativeModule: () => ExpoPico6 };
});

const native =
  requireNativeModule<
    Record<
      | "Color"
      | "Color.hsv"
      | "Color.hsl"
      | "Color.red"
      | "Color.green"
      | "Color.blue"
      | "Color.alpha"
      | "Color.colorSpace"
      | "Color.isSpecified"
      | "Color.isUnspecified"
      | "Color.copy"
      | "Color.convert"
      | "Color.withVibrant"
      | "Color.obtainVibrant"
      | "Color.containsVibrant",
      jest.Mock
    >
  >("ExpoPico6");

beforeEach(() => void jest.clearAllMocks());

test("colors hold the 64 bits of Compose in hexadecimal", () => {
  expect(Color(0xff123456).value).toBe("ff12345600000000");
  expect(Color(0x00123456).value).toBe("12345600000000");
  expect(Color.White.value).toBe("ffffffff00000000");
  expect(Color.Transparent.value).toBe("0");
  expect(Color.Unspecified.value).toBe("10");
  expect(Color.Vibrant.value).toBe("ff00000080000000");
  expect(native.Color).not.toHaveBeenCalled();
});

test("components go through Compose, opaque sRGB by default", () => {
  expect(Color(1, 0.5, 0)).toMatchObject({ value: "1" });
  Color(1, 0.5, 0, 0.25);
  Color(0.5, 0.1, -0.2, undefined, ColorSpaces.Oklab);
  expect(native.Color.mock.calls).toStrictEqual([
    [1, 0.5, 0, 1, "Srgb"],
    [1, 0.5, 0, 0.25, "Srgb"],
    [0.5, 0.1, -0.2, 1, "Oklab"],
  ]);
});

test("hsv and hsl go through Compose, opaque sRGB by default, and return hydrated colors", () => {
  const hsv = Color.hsv(220, 0.8, 1);
  expect(Object.entries(hsv)).toStrictEqual([["value", "3"]]);
  expect(hsv.containsVibrant()).toBe(true);
  Color.hsv(120, 1, 0.5, 0.25, ColorSpaces.DisplayP3);
  expect(native["Color.hsv"].mock.calls).toStrictEqual([
    [220, 0.8, 1, 1, "Srgb"],
    [120, 1, 0.5, 0.25, "DisplayP3"],
  ]);

  const hsl = Color.hsl(220, 1, 0.6);
  expect(Object.entries(hsl)).toStrictEqual([["value", "4"]]);
  expect(hsl.obtainVibrant()).toBe(Vibrant.Light);
  Color.hsl(60, 0.5, 0.4, 0.75, ColorSpaces.DisplayP3);
  expect(native["Color.hsl"].mock.calls).toStrictEqual([
    [220, 1, 0.6, 1, "Srgb"],
    [60, 0.5, 0.4, 0.75, "DisplayP3"],
  ]);
});

test("copy, component getters, and specification checks forward to Compose and stay non-enumerable", () => {
  const color = Color.White;
  const withAlpha = color.copy(0.5);
  expect(Object.entries(withAlpha)).toStrictEqual([["value", "5"]]);
  color.copy(undefined, 0.2, 0.3, 0.4);
  expect(native["Color.copy"].mock.calls).toStrictEqual([
    [color, 0.5, null, null, null],
    [color, null, 0.2, 0.3, 0.4],
  ]);

  expect(withAlpha.red).toBe(0.25);
  expect(withAlpha.green).toBe(0.5);
  expect(withAlpha.blue).toBe(0.75);
  expect(withAlpha.alpha).toBe(1);
  expect(withAlpha.isSpecified).toBe(true);
  expect(withAlpha.isUnspecified).toBe(false);
  expect(native["Color.red"]).toHaveBeenCalledWith(withAlpha);
  expect(native["Color.green"]).toHaveBeenCalledWith(withAlpha);
  expect(native["Color.blue"]).toHaveBeenCalledWith(withAlpha);
  expect(native["Color.alpha"]).toHaveBeenCalledWith(withAlpha);
  expect(native["Color.isSpecified"]).toHaveBeenCalledWith(withAlpha);
  expect(native["Color.isUnspecified"]).toHaveBeenCalledWith(withAlpha);
  expect(Object.entries(withAlpha)).toStrictEqual([["value", "5"]]);
});

test("convert and colorSpace forward to Compose", () => {
  const color = Color.Red.convert(ColorSpaces.DisplayP3);
  expect(Object.entries(color)).toStrictEqual([["value", "6"]]);
  expect(native["Color.convert"]).toHaveBeenCalledWith(Color.Red, "DisplayP3");
  expect(color.colorSpace).toBe(ColorSpaces.DisplayP3);
  expect(native["Color.colorSpace"]).toHaveBeenCalledWith(color);
});

test("native results have methods, which don't cross the bridge", () => {
  const color = Color.White.withVibrant(Vibrant.Light);
  expect(Object.entries(color)).toStrictEqual([["value", "2"]]);
  expect(color.obtainVibrant()).toBe(Vibrant.Light);
  expect(color.containsVibrant()).toBe(true);
  expect(native["Color.withVibrant"]).toHaveBeenCalledWith(
    Color.White,
    "Light",
  );
  expect(native["Color.obtainVibrant"]).toHaveBeenCalledWith(color);
});
