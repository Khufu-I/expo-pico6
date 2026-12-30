export type SpatialContainerState = {
  readonly isFocused: boolean;
  /** Fully visible. */
  readonly isOnstage: boolean;
  /** In the camera's field of view. */
  readonly isSighted: boolean;
};
