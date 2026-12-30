export type SpaceState = string & { readonly __brand: "SpaceState" };

export const SpaceState = {
  UNKNOWN: "UNKNOWN" as SpaceState,
  /** Other apps can be visible too. */
  SHARED_SPACE: "SHARED_SPACE" as SpaceState,
  /** Only this app is visible, such as when it opens a stage. */
  FULL_SPACE: "FULL_SPACE" as SpaceState,
} as const;
