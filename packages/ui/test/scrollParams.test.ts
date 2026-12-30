import { expect, test } from "@jest/globals";

import { SpatialFlingParams } from "../src/ui/foundation/customscoll/SpatialFlingParams.ts";
import { SpatialSpringParams } from "../src/ui/foundation/customscoll/SpatialSpringParams.ts";

test("scroll parameters have PICO's defaults", () => {
  expect(SpatialSpringParams(undefined, 1)).toStrictEqual({
    naturalFreq: 11,
    dampingRatio: 1,
    extIntensity: 0.1,
    velocityAdjustment: 1,
  });
  expect(SpatialFlingParams()).toStrictEqual({
    friction: 0.04,
    flingSensitivity: 1,
    absVelocityThreshold: 0,
  });
});
