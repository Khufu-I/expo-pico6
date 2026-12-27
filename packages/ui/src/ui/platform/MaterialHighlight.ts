export type MaterialHighlight = string & {
  readonly __brand: "MaterialHighlight";
};

export const MaterialHighlight = {
  Automatic: "Automatic" as MaterialHighlight,
  Hidden: "Hidden" as MaterialHighlight,
  Visible: "Visible" as MaterialHighlight,
} as const;
