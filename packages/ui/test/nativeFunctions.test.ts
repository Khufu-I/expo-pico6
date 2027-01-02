import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { expect, test } from "@jest/globals";

import { ColorSpaces } from "../src/ui/graphics/colorspace/ColorSpaces.ts";

const root = join(__dirname, "..");
const kotlin = "android/src/main/java/expo/modules/pico6";

async function findNames(path: string, pattern: RegExp) {
  const source = await readFile(join(root, path), "utf8");
  const names = Array.from(
    source.matchAll(pattern),
    ([, dotted, quoted]) => dotted ?? quoted,
  );
  return [...new Set(names)].sort();
}

// The names are strings, so neither compiler can catch a mismatch.
test.each([
  ["src/core/math/Quat.ts", `${kotlin}/core/math/QuatFunctions.kt`],
  [
    "src/core/platform/SpatialBuild.ts",
    `${kotlin}/core/platform/SpatialBuildFunctions.kt`,
  ],
  ["src/core/unit/Size.ts", `${kotlin}/core/unit/SizeFunctions.kt`],
  [
    "src/ui/design/calendar/formatWithSkeleton.ts",
    `${kotlin}/ui/design/calendar/CalendarFunctions.kt`,
  ],
  [
    "src/ui/platform/ViewPoint.ts",
    `${kotlin}/ui/foundation/content/ViewPointFunctions.kt`,
  ],
  [
    "src/ui/design/tokens/MotionTokens.ts",
    `${kotlin}/ui/design/tokens/MotionTokensFunctions.kt`,
  ],
  [
    "src/ui/foundation/geometry/Rotation3D.ts",
    `${kotlin}/ui/foundation/geometry/Rotation3DFunctions.kt`,
  ],
  ["src/ui/graphics/Color.ts", `${kotlin}/ui/graphics/ColorFunctions.kt`],
  ["src/ui/geometry/Offset3D.ts", `${kotlin}/ui/geometry/Offset3DFunctions.kt`],
  [
    "src/ui/platform/containers/ColorScale.ts",
    `${kotlin}/ui/platform/containers/ColorScaleFunctions.kt`,
  ],
  [
    "src/animation/core/CubicBezierEasing.ts",
    `${kotlin}/ui/foundation/hover/CubicBezierFunctions.kt`,
  ],
  [
    "src/ui/platform/lengthConversions.ts",
    `${kotlin}/ui/platform/LengthConversionFunctions.kt`,
  ],
])("%s calls exactly the functions Kotlin defines", async (ts, kt) => {
  const called = await findNames(
    ts,
    /(?<!\/)\bnative(?:\.(\w+)|\["([^"]+)"\])/g,
  );
  const defined = await findNames(kt, /\bFunction\("([^"]+)"\)/g);
  expect(defined).not.toHaveLength(0);
  expect(called).toStrictEqual(defined);
});

test("ColorSpaces has exactly the color spaces Kotlin maps, except the internal one", async () => {
  const path = `${kotlin}/ui/graphics/colorspace/ColorSpaceName.kt`;
  const names = await findNames(path, /^ {2}[A-Z0-9_]+\("([^"]+)"\)/gm);
  const mapped = await findNames(path, /-> ColorSpaces\.(\w+)/g);
  expect(names.filter((name) => name !== "Unspecified")).toStrictEqual(mapped);
  expect(Object.values(ColorSpaces).sort()).toStrictEqual(mapped);
  expect(Object.keys(ColorSpaces)).toStrictEqual(Object.values(ColorSpaces));
});
