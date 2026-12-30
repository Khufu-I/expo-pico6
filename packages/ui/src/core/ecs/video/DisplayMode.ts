/** Turns the stereo effect of 3D videos on or off. */
export type DisplayMode = {
  readonly name: string;
  readonly value: number;
  readonly __brand: "DisplayMode";
};

const mode = (name: string, value: number): DisplayMode =>
  Object.freeze({ name, value }) as DisplayMode;

export const DisplayMode = {
  /** Follows `VideoDimensionMode`. */
  NONE: mode("NONE", 0),
  /** One view, without stereo effect. */
  MONO: mode("MONO", 1),
  STEREO: mode("STEREO", 2),
  /** Not recognized by this SDK version. */
  UNKNOWN: mode("UNKNOWN", -1),
} as const;
