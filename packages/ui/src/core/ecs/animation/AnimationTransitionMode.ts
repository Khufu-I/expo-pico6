export type AnimationTransitionMode = string & {
  readonly __brand: "AnimationTransitionMode";
};

export const AnimationTransitionMode = {
  /** `CROSSFADE` for skeletal animations, `COMPOSE` for others. */
  DEFAULT: "DEFAULT" as AnimationTransitionMode,
  CROSSFADE: "CROSSFADE" as AnimationTransitionMode,
  COMPOSE: "COMPOSE" as AnimationTransitionMode,
  STOP_AND_CROSSFADE: "STOP_AND_CROSSFADE" as AnimationTransitionMode,
  UNKNOWN: "UNKNOWN" as AnimationTransitionMode,
} as const;
