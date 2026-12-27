/** How the left and right eye images are arranged in a `StereoImage`. */
export type TextureLayout = string & { readonly __brand: "TextureLayout" };

export const TextureLayout = {
  /** A normal image, shared by both eyes. */
  None: "None" as TextureLayout,
  SideBySide: "SideBySide" as TextureLayout,
  TopAndBottom: "TopAndBottom" as TextureLayout,
} as const;
