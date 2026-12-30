/** How strongly content picks up the colors behind it, from dark to light. */
export type Vibrant = string & { readonly __brand: "Vibrant" };

export const Vibrant = {
  Darkest: "Darkest" as Vibrant,
  UltraDark: "UltraDark" as Vibrant,
  Darker: "Darker" as Vibrant,
  Semidark: "Semidark" as Vibrant,
  Dark: "Dark" as Vibrant,
  Neutral: "Neutral" as Vibrant,
  Light: "Light" as Vibrant,
  SemiLight: "SemiLight" as Vibrant,
  UltraLight: "UltraLight" as Vibrant,
  LightenPressed: "LightenPressed" as Vibrant,
  /** No vibrant effect. */
  None: "None" as Vibrant,
  /** Inherits the effect of the parent. */
  Unspecified: "Unspecified" as Vibrant,
} as const;
