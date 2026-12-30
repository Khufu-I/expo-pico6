export type SpatialContainerType = string & {
  readonly __brand: "SpatialContainerType";
};

export const SpatialContainerType = {
  WINDOW_CONTAINER: "WINDOW_CONTAINER" as SpatialContainerType,
  STAGE: "STAGE" as SpatialContainerType,
} as const;
