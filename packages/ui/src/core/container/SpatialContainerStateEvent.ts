export type SpatialContainerStateEvent = string & {
  readonly __brand: "SpatialContainerStateEvent";
};

export const SpatialContainerStateEvent = {
  ON_FOCUSED: "ON_FOCUSED" as SpatialContainerStateEvent,
  ON_UNFOCUSED: "ON_UNFOCUSED" as SpatialContainerStateEvent,
  /** Enters the camera's field of view. */
  ON_SIGHTED: "ON_SIGHTED" as SpatialContainerStateEvent,
  /** Leaves the camera's field of view. */
  ON_UNSIGHTED: "ON_UNSIGHTED" as SpatialContainerStateEvent,
  /** Becomes fully visible. */
  ON_STAGED: "ON_STAGED" as SpatialContainerStateEvent,
  /** Is no longer fully visible. */
  ON_UNSTAGED: "ON_UNSTAGED" as SpatialContainerStateEvent,
} as const;
