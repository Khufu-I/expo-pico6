import { requireNativeModule } from "expo";

import { CubicBezierEasing } from "../../../animation/core/CubicBezierEasing.ts";
import { MODULE } from "../../../internal/native.ts";
import { SpringEasingArgs } from "./SpringEasingArgs.ts";

const SPRING_TOKENS = [
  "springEasingGradual",
  "springEasingSteady",
  "springEasingRapid",
  "springEasingInstant",
  "springEasingSnapy",
  "springEasingFair",
  "springEasingBouncy",
] as const;

const BEZIER_TOKENS = [
  "bezierEasingStandard",
  "bezierEasingDecelerate",
  "bezierEasingAccelerate",
  "bezierEasingPowerStandard",
  "bezierEasingPowerDecelerate",
  "bezierEasingPowerAccelerate",
] as const;

const DURATION_TOKENS = [
  "durationShort1",
  "durationShort2",
  "durationShort3",
  "durationMedium1",
  "durationMedium2",
  "durationMedium3",
  "durationMedium4",
  "durationLong1",
  "durationLong2",
  "durationLong3",
  "durationLong4",
] as const;

export type MotionTokens = Readonly<
  Record<(typeof SPRING_TOKENS)[number], SpringEasingArgs> &
    Record<(typeof BEZIER_TOKENS)[number], CubicBezierEasing> &
    Record<(typeof DURATION_TOKENS)[number], number>
>;

const native = requireNativeModule<{ MotionTokens(): MotionTokens }>(MODULE);

const hydrateTokens = (raw: MotionTokens): MotionTokens =>
  Object.freeze(
    Object.fromEntries(
      Object.entries(raw).map(([key, value]) => {
        if (key.startsWith("springEasing")) {
          const { dampingRatio, stiffness } = value as SpringEasingArgs;
          return [key, SpringEasingArgs(dampingRatio, stiffness)];
        }
        if (key.startsWith("bezierEasing")) {
          const { a, b, c, d } = value as CubicBezierEasing;
          return [key, CubicBezierEasing(a, b, c, d)];
        }
        return [key, value];
      }),
    ),
  ) as MotionTokens;

let cached: MotionTokens | undefined;
const loadTokens = (): MotionTokens => {
  cached ??= hydrateTokens(native.MotionTokens());
  return cached;
};

const ALL_TOKENS = [
  ...SPRING_TOKENS,
  ...BEZIER_TOKENS,
  ...DURATION_TOKENS,
] as const;

/** Read once from PICO's resources on first access, which a system update can change. Durations are in ms. */
export const MotionTokens: MotionTokens = Object.freeze(
  Object.defineProperties(
    {} as MotionTokens,
    Object.fromEntries(
      ALL_TOKENS.map((key) => [
        key,
        {
          enumerable: true,
          get: () => loadTokens()[key],
        },
      ]),
    ),
  ),
);
