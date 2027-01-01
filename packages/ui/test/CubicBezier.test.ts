import { expect, jest, test } from "@jest/globals";
import { requireNativeModule } from "expo";

import { CubicBezierEasing } from "../src/animation/core/CubicBezierEasing.ts";
import { Easing } from "../src/animation/core/Easing.ts";
import {
  CubicBezier,
  LinearEasing,
} from "../src/ui/foundation/hover/CubicBezier.ts";

jest.mock("expo", () => {
  const modules = {
    ExpoPico6: {
      toCubicBezier: jest.fn(),
      "CubicBezierEasing.transform": jest.fn(),
    },
  };
  return { requireNativeModule: (name: keyof typeof modules) => modules[name] };
});

const native =
  requireNativeModule<
    Record<"toCubicBezier" | "CubicBezierEasing.transform", jest.Mock>
  >("ExpoPico6");

test("CubicBezier groups its arguments into control points", () => {
  expect(CubicBezier(0.1, 0.2, 0.3, 0.4)).toStrictEqual({
    p1: { x: 0.1, y: 0.2 },
    p2: { x: 0.3, y: 0.4 },
  });
  expect(LinearEasing).toStrictEqual({
    p1: { x: 0, y: 0 },
    p2: { x: 1, y: 1 },
  });
});

test("CubicBezierEasing forwards to Kotlin and ignores the fallback", () => {
  const easing: Easing = CubicBezierEasing(0.1, 0.2, 0.3, 0.4);
  const fallback = jest.fn(() => LinearEasing);
  easing.toCubicBezier(fallback);
  easing.transform(0.5);
  expect(fallback).not.toHaveBeenCalled();
  expect(native["CubicBezierEasing.transform"].mock.calls).toStrictEqual([
    [easing, 0.5],
  ]);
  expect(native.toCubicBezier.mock.calls).toStrictEqual([[easing]]);
  expect(Object.keys(easing)).toStrictEqual(["a", "b", "c", "d"]);
});

test("other easings convert to the fallback, which is linear by default", () => {
  const easing = Easing((fraction) => fraction ** 2);
  const bezier = CubicBezier(0.4, 0, 1, 1);
  expect(easing.transform(0.5)).toBe(0.25);
  expect(easing.toCubicBezier()).toBe(LinearEasing);
  expect(easing.toCubicBezier(() => bezier)).toBe(bezier);
});
