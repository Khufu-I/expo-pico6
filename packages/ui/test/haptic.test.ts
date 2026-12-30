import { expect, test } from "@jest/globals";

import { HandControllerHapticType } from "../src/ui/platform/HandControllerHapticType.ts";

test("HandControllerHapticType has PICO's presets", () => {
  expect(HandControllerHapticType.Press).toStrictEqual({
    level: 70,
    frequency: 70,
    duration: 5,
  });
  expect(HandControllerHapticType.custom(1, 40, 3)).toStrictEqual(
    HandControllerHapticType(1, 40, 3),
  );
});
