import { expect, jest, test } from "@jest/globals";
import { requireNativeModule } from "expo";

import { ColorScale } from "../src/ui/platform/containers/ColorScale.ts";
import { OpenStageResult } from "../src/ui/platform/containers/OpenStageResult.ts";
import { SurroundingsEffect } from "../src/ui/platform/containers/SurroundingsEffect.ts";

jest.mock("expo", () => {
  const modules = { ExpoPico6: { ColorScale: jest.fn() } };
  return { requireNativeModule: (name: keyof typeof modules) => modules[name] };
});

const native =
  requireNativeModule<Record<"ColorScale", jest.Mock>>("ExpoPico6");

test("ColorScale lets PICO cap its values, except for presets", () => {
  expect(ColorScale.DarkGray).toStrictEqual({ r: 0.25, g: 0.25, b: 0.25 });
  expect(native.ColorScale).not.toHaveBeenCalled();
  ColorScale(1, 2, 2000);
  expect(native.ColorScale.mock.calls).toStrictEqual([[1, 2, 2000]]);
});

test("sealed classes construct without new and narrow with instanceof", () => {
  const effect: SurroundingsEffect = SurroundingsEffect.Dimming(0.5);
  expect(effect instanceof SurroundingsEffect.Dimming).toBe(true);
  expect(effect instanceof SurroundingsEffect.ColorMultiply).toBe(false);
  expect({ ...effect }).toStrictEqual({ type: "Dimming", dimming: 0.5 });
  const result: OpenStageResult = OpenStageResult.Error(1, "busy");
  expect(result instanceof OpenStageResult.Error && result.code).toBe(1);
});
