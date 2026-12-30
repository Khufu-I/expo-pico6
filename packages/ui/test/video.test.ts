import { expect, test } from "@jest/globals";

import { CypressMediaPlayerErrorCode } from "../src/core/ecs/video/CypressMediaPlayerErrorCode.ts";
import { DisplayMode } from "../src/core/ecs/video/DisplayMode.ts";
import { VideoBlurConfig } from "../src/core/ecs/video/VideoBlurConfig.ts";
import { VideoDimensionMode } from "../src/core/ecs/video/VideoDimensionMode.ts";
import { VideoTextureSampleMode } from "../src/core/ecs/video/VideoTextureSampleMode.ts";

test("VideoBlurConfig has PICO's defaults", () => {
  expect(VideoBlurConfig(undefined, 64)).toStrictEqual({
    isBlurEnabled: true,
    width: 64,
    height: 32,
    refreshIntervalFrames: 3,
  });
});

test("video enums expose PICO's values and error codes", () => {
  expect(DisplayMode.NONE.value).toBe(0);
  expect(DisplayMode.STEREO.value).toBe(2);
  expect(DisplayMode.UNKNOWN.value).toBe(-1);

  expect(VideoDimensionMode.MONO.value).toBe(0);
  expect(VideoDimensionMode.MULTIPLE_VIEW.value).toBe(3);
  expect(VideoDimensionMode.UNKNOWN.value).toBe(-1);

  expect(VideoTextureSampleMode.NONE.value).toBe(0);
  expect(VideoTextureSampleMode.RAW_AND_BLURRED.value).toBe(2);
  expect(VideoTextureSampleMode.UNKNOWN.value).toBe(-1);

  expect(CypressMediaPlayerErrorCode.ERROR_UNKNOWN.code).toBe(-1);
  expect(CypressMediaPlayerErrorCode.ERROR_NO_MEMORY.code).toBe(-4);
  expect(CypressMediaPlayerErrorCode.ERROR_IO.code).toBe(-1024);
});
