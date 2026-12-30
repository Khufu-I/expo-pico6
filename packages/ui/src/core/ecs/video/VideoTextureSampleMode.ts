/** Which textures a video shares with materials. */
export type VideoTextureSampleMode = {
  readonly name: string;
  readonly value: number;
  readonly __brand: "VideoTextureSampleMode";
};

const mode = (name: string, value: number): VideoTextureSampleMode =>
  Object.freeze({ name, value }) as VideoTextureSampleMode;

export const VideoTextureSampleMode = {
  NONE: mode("NONE", 0),
  RAW: mode("RAW", 1),
  RAW_AND_BLURRED: mode("RAW_AND_BLURRED", 2),
  /** Not recognized by this SDK version. */
  UNKNOWN: mode("UNKNOWN", -1),
} as const;
