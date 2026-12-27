import { AnimationTransitionMode } from "./AnimationTransitionMode.ts";

export type AnimationPlayConfig = {
  readonly transitionDuration: number;
  readonly transitionMode: AnimationTransitionMode;
  readonly blendLayer: number;
  readonly blendWeight: number;
  readonly __brand: "AnimationPlayConfig";
};

/**
 * @param transitionDuration Blend time in seconds.
 * @param blendLayer -1 is the default layer.
 * @param blendWeight From 0 to 1.
 */
export const AnimationPlayConfig = (
  transitionDuration = 0,
  transitionMode: AnimationTransitionMode = AnimationTransitionMode.DEFAULT,
  blendLayer = -1,
  blendWeight = 1,
): AnimationPlayConfig =>
  ({
    transitionDuration,
    transitionMode,
    blendLayer,
    blendWeight,
  }) as AnimationPlayConfig;
