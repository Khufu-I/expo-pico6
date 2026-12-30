export type StageStyle = string & { readonly __brand: "StageStyle" };

export const StageStyle = {
  /** PICO OS decides. */
  Automatic: "Automatic" as StageStyle,
  /** Content is mixed with video passthrough. */
  Mixed: "Mixed" as StageStyle,
  /** The user can adjust the immersion from 0% to 100%. */
  Progressive: "Progressive" as StageStyle,
  /** Video passthrough is off. */
  Full: "Full" as StageStyle,
} as const;
