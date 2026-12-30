import type { SpringSpec } from "../../../animation/core/SpringSpec.ts";
import { describeMethods } from "../../../internal/native.ts";

type SpringEasingArgsMethods = {
  /** Kotlin's `args.toSpring(visibilityThreshold)`. */
  toSpring<T = number>(visibilityThreshold?: T): SpringSpec<T>;
};

export type SpringEasingArgs = {
  readonly dampingRatio: number;
  readonly stiffness: number;
  readonly __brand: "SpringEasingArgs";
} & SpringEasingArgsMethods;

const springArgsMethods = describeMethods({
  toSpring<T = number>(visibilityThreshold?: T): SpringSpec<T> {
    return visibilityThreshold === undefined
      ? {
          $type: "spring",
          dampingRatio: this.dampingRatio,
          stiffness: this.stiffness,
        }
      : {
          $type: "spring",
          dampingRatio: this.dampingRatio,
          stiffness: this.stiffness,
          visibilityThreshold,
        };
  },
} satisfies SpringEasingArgsMethods & ThisType<SpringEasingArgs>);

const makeArgs = (dampingRatio: number, stiffness: number): SpringEasingArgs =>
  Object.defineProperties(
    { dampingRatio, stiffness } as SpringEasingArgs,
    springArgsMethods,
  );

export const SpringEasingArgs = Object.assign(makeArgs, {
  /** Both values are `NaN`. */
  Unspecific: makeArgs(Number.NaN, Number.NaN),
});
