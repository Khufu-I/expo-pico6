export type SubwindowPlacement = string & {
  readonly __brand: "SubwindowPlacement";
};

export const SubwindowPlacement = {
  /** Right in LTR layouts, left in RTL. PICO's docs say the opposite of what the SDK does. */
  Default: "Default" as SubwindowPlacement,
  Left: "Left" as SubwindowPlacement,
  Right: "Right" as SubwindowPlacement,
} as const;
