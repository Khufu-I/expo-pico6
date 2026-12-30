/** How a frame contains the images for both eyes. */
export type VideoDimensionMode = {
  readonly name: string;
  readonly value: number;
  readonly __brand: "VideoDimensionMode";
};

const mode = (name: string, value: number): VideoDimensionMode =>
  Object.freeze({ name, value }) as VideoDimensionMode;

export const VideoDimensionMode = {
  MONO: mode("MONO", 0),
  TOP_AND_DOWN: mode("TOP_AND_DOWN", 1),
  SIDE_BY_SIDE: mode("SIDE_BY_SIDE", 2),
  /** One buffer per eye, such as MV-HEVC. */
  MULTIPLE_VIEW: mode("MULTIPLE_VIEW", 3),
  /** Not recognized by this SDK version. */
  UNKNOWN: mode("UNKNOWN", -1),
} as const;
