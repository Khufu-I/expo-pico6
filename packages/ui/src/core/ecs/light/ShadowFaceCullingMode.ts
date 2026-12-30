/** Faces that are left out when rendering shadows. */
export type ShadowFaceCullingMode = {
  readonly name: string;
  readonly value: number;
  readonly __brand: "ShadowFaceCullingMode";
};

const mode = (name: string, value: number): ShadowFaceCullingMode =>
  Object.freeze({ name, value }) as ShadowFaceCullingMode;

export const ShadowFaceCullingMode = {
  /** Only front faces cast shadows. */
  BACK: mode("BACK", 0),
  /** Only back faces cast shadows. */
  FRONT: mode("FRONT", 1),
  /** Both sides cast shadows. */
  NONE: mode("NONE", 2),
  /** Uses the material's culling mode. */
  AUTO: mode("AUTO", 3),
  /** Not recognized by this SDK version. */
  UNKNOWN: mode("UNKNOWN", -1),
} as const;
