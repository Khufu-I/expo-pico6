/** How content springs back when it is scrolled past its edge. */
export type SpatialSpringParams = {
  /** Higher is faster and stiffer. */
  readonly naturalFreq: number;
  /** Below 1 it bounces. */
  readonly dampingRatio: number;
  /** Higher makes it easier to scroll past the edge. */
  readonly extIntensity: number;
  /** Multiplies the velocity that is left when a fling hits the edge. */
  readonly velocityAdjustment: number;
  readonly __brand: "SpatialSpringParams";
};

export const SpatialSpringParams = (
  naturalFreq = 11,
  dampingRatio = 0.85,
  extIntensity = 0.1,
  velocityAdjustment = 1,
): SpatialSpringParams =>
  ({
    naturalFreq,
    dampingRatio,
    extIntensity,
    velocityAdjustment,
  }) as SpatialSpringParams;
