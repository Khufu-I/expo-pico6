/** Whether the user's hands and arms are shown. */
export type UpperLimbRenderMode = string & {
  readonly __brand: "UpperLimbRenderMode";
};

export const UpperLimbRenderMode = {
  Default: "Default" as UpperLimbRenderMode,
  Visible: "Visible" as UpperLimbRenderMode,
  Hidden: "Hidden" as UpperLimbRenderMode,
} as const;
