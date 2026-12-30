/** Where content is placed along Z when its parent is deeper than it. */
export type DepthAlignment = string & { readonly __brand: "DepthAlignment" };

export const DepthAlignment = {
  /** Closest to the viewer. */
  DepthFront: "DepthFront" as DepthAlignment,
  DepthCenter: "DepthCenter" as DepthAlignment,
  /** Farthest from the viewer. */
  DepthBack: "DepthBack" as DepthAlignment,
} as const;
