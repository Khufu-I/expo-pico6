import { expect, test } from "@jest/globals";

import { ShadowClippingPlaneType } from "../src/core/ecs/light/ShadowClippingPlaneType.ts";
import { ShadowFaceCullingMode } from "../src/core/ecs/light/ShadowFaceCullingMode.ts";
import { ShadowProjectionType } from "../src/core/ecs/light/ShadowProjectionType.ts";

test("shadow sealed classes construct without new, narrow with instanceof, and have PICO's defaults", () => {
  const fixedClipping: ShadowClippingPlaneType =
    ShadowClippingPlaneType.Fixed();
  expect(fixedClipping instanceof ShadowClippingPlaneType.Fixed).toBe(true);
  expect({ ...fixedClipping }).toStrictEqual({
    type: "Fixed",
    zNear: 0.01,
    zFar: 10,
  });

  const autoProjection: ShadowProjectionType = ShadowProjectionType.Auto();
  expect(
    autoProjection instanceof ShadowProjectionType.Auto &&
      autoProjection.maximumDistance,
  ).toBe(5);

  const fixedProjection: ShadowProjectionType = ShadowProjectionType.Fixed(
    undefined,
    undefined,
    4,
  );
  expect(fixedProjection instanceof ShadowProjectionType.Fixed).toBe(true);
  expect({ ...fixedProjection }).toStrictEqual({
    type: "Fixed",
    zNear: 0.01,
    zFar: 10,
    orthographicWidth: 4,
    orthographicHeight: 10,
  });
});

test("ShadowFaceCullingMode exposes PICO's values", () => {
  expect(ShadowFaceCullingMode.BACK.value).toBe(0);
  expect(ShadowFaceCullingMode.FRONT.value).toBe(1);
  expect(ShadowFaceCullingMode.NONE.value).toBe(2);
  expect(ShadowFaceCullingMode.AUTO.value).toBe(3);
  expect(ShadowFaceCullingMode.UNKNOWN.value).toBe(-1);
});
