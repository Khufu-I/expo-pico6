export type ColorSpace = string & { readonly __brand: "ColorSpace" };

/** A `ColorSpace` with red, green and blue components, which `Color.hsv` and `Color.hsl` need. */
export type Rgb = ColorSpace & { readonly __model: "Rgb" };

export const ColorSpaces = {
  Srgb: "Srgb" as Rgb,
  LinearSrgb: "LinearSrgb" as Rgb,
  ExtendedSrgb: "ExtendedSrgb" as Rgb,
  LinearExtendedSrgb: "LinearExtendedSrgb" as Rgb,
  Bt709: "Bt709" as Rgb,
  Bt2020: "Bt2020" as Rgb,
  DciP3: "DciP3" as Rgb,
  DisplayP3: "DisplayP3" as Rgb,
  Ntsc1953: "Ntsc1953" as Rgb,
  SmpteC: "SmpteC" as Rgb,
  AdobeRgb: "AdobeRgb" as Rgb,
  ProPhotoRgb: "ProPhotoRgb" as Rgb,
  Aces: "Aces" as Rgb,
  Acescg: "Acescg" as Rgb,
  CieXyz: "CieXyz" as ColorSpace,
  CieLab: "CieLab" as ColorSpace,
  Bt2020Hlg: "Bt2020Hlg" as Rgb,
  Bt2020Pq: "Bt2020Pq" as Rgb,
  Oklab: "Oklab" as ColorSpace,
} as const;
