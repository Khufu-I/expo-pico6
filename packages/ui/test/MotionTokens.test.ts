import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { AnimationSpec } from "@expo/ui/jetpack-compose/modifiers";
import { expect, jest, test } from "@jest/globals";
import { requireNativeModule } from "expo";

import { MotionTokens } from "../src/ui/design/tokens/MotionTokens.ts";
import { SpringEasingArgs } from "../src/ui/design/tokens/SpringEasingArgs.ts";
import { Offset3D } from "../src/ui/geometry/Offset3D.ts";

jest.mock("expo", () => {
  const modules = {
    ExpoPico6: {
      MotionTokens: jest.fn(() => ({
        durationShort1: 120,
        springEasingGradual: { dampingRatio: 0.8, stiffness: 200 },
        bezierEasingStandard: { a: 0.4, b: 0, c: 0.2, d: 1 },
      })),
      toCubicBezier: jest.fn(),
    },
  };
  return { requireNativeModule: (name: keyof typeof modules) => modules[name] };
});

const native =
  requireNativeModule<Record<"MotionTokens" | "toCubicBezier", jest.Mock>>(
    "ExpoPico6",
  );

test("MotionTokens load lazily on first access and hydrate spring and bezier tokens", () => {
  expect(native.MotionTokens).not.toHaveBeenCalled();

  expect(MotionTokens.durationShort1).toBe(120);
  expect(native.MotionTokens).toHaveBeenCalledTimes(1);

  expect(MotionTokens.springEasingGradual.toSpring(0.01)).toStrictEqual({
    $type: "spring",
    dampingRatio: 0.8,
    stiffness: 200,
    visibilityThreshold: 0.01,
  });
  expect(native.MotionTokens).toHaveBeenCalledTimes(1);

  MotionTokens.bezierEasingStandard.toCubicBezier();
  expect(native.toCubicBezier.mock.calls).toStrictEqual([
    [MotionTokens.bezierEasingStandard],
  ]);
});

// The names are strings in Kotlin, so neither compiler can catch a mismatch.
test("Kotlin sends every token declared in TypeScript", async () => {
  const kt = await readFile(
    join(
      __dirname,
      "../android/src/main/java/expo/modules/pico6/ui/design/tokens/MotionTokensFunctions.kt",
    ),
    "utf8",
  );
  const declared = Object.keys(MotionTokens);
  const sent = Array.from(kt.matchAll(/"(\w+)" to \1\b/g), ([, name]) => name);
  expect(declared).toHaveLength(24);
  expect(sent).toStrictEqual(declared);
});

test("toSpring supports generic visibilityThreshold, matches @expo/ui AnimationSpec, and stays non-enumerable", () => {
  const args = SpringEasingArgs(0.5, 200);

  const withoutThreshold: AnimationSpec = args.toSpring();
  expect(withoutThreshold).toStrictEqual({
    $type: "spring",
    dampingRatio: 0.5,
    stiffness: 200,
  });
  expect("visibilityThreshold" in withoutThreshold).toBe(false);

  const numericThreshold: AnimationSpec = args.toSpring(0.01);
  expect(numericThreshold).toStrictEqual({
    $type: "spring",
    dampingRatio: 0.5,
    stiffness: 200,
    visibilityThreshold: 0.01,
  });

  const offsetThreshold = Offset3D(0.001, 0.001, 0.001);
  expect(args.toSpring(offsetThreshold)).toStrictEqual({
    $type: "spring",
    dampingRatio: 0.5,
    stiffness: 200,
    visibilityThreshold: offsetThreshold,
  });

  expect(Object.keys(args)).toStrictEqual(["dampingRatio", "stiffness"]);
});
