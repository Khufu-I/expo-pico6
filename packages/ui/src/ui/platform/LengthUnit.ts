export type LengthUnit = string & { readonly __brand: "LengthUnit" };

export const LengthUnit = {
  Meters: "Meters" as LengthUnit,
  Centimeters: "Centimeters" as LengthUnit,
} as const;
