/** A size in dp, or `Dp.Unspecified`. */
export type Dp = number;

export const Dp = {
  /**
   * No value, as opposed to omitting the prop, which uses its default. `NaN`, as in Compose, so
   * check for it with `Number.isNaN`.
   */
  Unspecified: Number.NaN,
} as const;
