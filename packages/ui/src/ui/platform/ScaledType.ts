export type ScaledType = string & { readonly __brand: "ScaledType" };

export const ScaledType = {
  Scaled: "Scaled" as ScaledType,
  Unscaled: "Unscaled" as ScaledType,
} as const;
