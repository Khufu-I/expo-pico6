import { describeMethods } from "../../internal/native.ts";
import {
  type CubicBezier,
  LinearEasing,
} from "../../ui/foundation/hover/CubicBezier.ts";

/** Compose's `Easing`. */
export type Easing = {
  /** Maps a fraction of the animation's duration to its progress. */
  transform(fraction: number): number;
  /** `fallback` is Kotlin's `default`, for easings other than `CubicBezierEasing`. */
  toCubicBezier(fallback?: () => CubicBezier): CubicBezier;
};

/** Kotlin's `Easing { fraction -> ... }`. */
export const Easing = (transform: Easing["transform"]): Easing =>
  Object.defineProperties(
    {} as Easing,
    describeMethods({
      transform,
      // A function can't cross the native bridge, so the fallback is applied here.
      toCubicBezier: (fallback = () => LinearEasing) => fallback(),
    } satisfies Easing),
  );
