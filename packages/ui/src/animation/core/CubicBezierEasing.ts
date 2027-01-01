import { requireNativeModule } from "expo";

import { describeMethods, MODULE } from "../../internal/native.ts";
import type { CubicBezier } from "../../ui/foundation/hover/CubicBezier.ts";
import type { Easing } from "./Easing.ts";

type NativeCubicBezier = {
  toCubicBezier(easing: CubicBezierEasing): CubicBezier;
  "CubicBezierEasing.transform"(
    easing: CubicBezierEasing,
    fraction: number,
  ): number;
};

/** Compose's `CubicBezierEasing`, with control points (a, b) and (c, d). */
export type CubicBezierEasing = {
  readonly a: number;
  readonly b: number;
  readonly c: number;
  readonly d: number;
  readonly __brand: "CubicBezierEasing";
} & Easing;

const native = requireNativeModule<NativeCubicBezier>(MODULE);

const easingMethods = describeMethods({
  transform(fraction) {
    return native["CubicBezierEasing.transform"](this, fraction);
  },
  toCubicBezier() {
    return native.toCubicBezier(this);
  },
} satisfies Easing & ThisType<CubicBezierEasing>);

export const CubicBezierEasing = (
  a: number,
  b: number,
  c: number,
  d: number,
): CubicBezierEasing =>
  Object.defineProperties({ a, b, c, d } as CubicBezierEasing, easingMethods);
