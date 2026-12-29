type Unspecified = "Unspecified" & { readonly __brand: "Dp" };

/** A size in dp, or `Dp.Unspecified`. */
export type Dp = number | Unspecified;

export const Dp = {
  /** No value, as opposed to omitting the prop, which uses its default. */
  Unspecified: "Unspecified" as Unspecified,
} as const;
