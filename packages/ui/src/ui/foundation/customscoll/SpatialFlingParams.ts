/** How far content keeps scrolling after a fling. */
export type SpatialFlingParams = {
  /** Higher stops sooner. */
  readonly friction: number;
  /** Multiplies the velocity at the start. */
  readonly flingSensitivity: number;
  /** Minimum velocity at the edge that makes the content spring back. */
  readonly absVelocityThreshold: number;
  readonly __brand: "SpatialFlingParams";
};

export const SpatialFlingParams = (
  friction = 0.04,
  flingSensitivity = 1,
  absVelocityThreshold = 0,
): SpatialFlingParams =>
  ({ friction, flingSensitivity, absVelocityThreshold }) as SpatialFlingParams;
