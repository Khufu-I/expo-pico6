export type CaptionBarType = string & { readonly __brand: "CaptionBarType" };

export const CaptionBarType = {
  /** Always visible. */
  Default: "Default" as CaptionBarType,
  /** Hides after an idle period. */
  AutomaticHide: "AutomaticHide" as CaptionBarType,
} as const;
