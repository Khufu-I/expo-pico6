/** The blur of `VideoTextureSampleMode.RAW_AND_BLURRED`. */
export type VideoBlurConfig = {
  readonly isBlurEnabled: boolean;
  /** Width of the blur texture in pixels, 1 to 256. */
  readonly width: number;
  /** Height of the blur texture in pixels, 1 to 256. */
  readonly height: number;
  /** 1 to 90. */
  readonly refreshIntervalFrames: number;
  readonly __brand: "VideoBlurConfig";
};

export const VideoBlurConfig = (
  isBlurEnabled = true,
  width = 32,
  height = 32,
  refreshIntervalFrames = 3,
): VideoBlurConfig =>
  ({ isBlurEnabled, width, height, refreshIntervalFrames }) as VideoBlurConfig;
