import type { ModifierConfig } from "@expo/ui/jetpack-compose/modifiers";

export type { ModifierConfig };

export type Vector3 = { x: number; y: number; z: number };

export type ViewPoint = "Front" | "Right" | "Back" | "Left";

export type Material = string & { readonly __brand: "Material" };
export const Material = {
  None: "None" as Material,
  Thin: "Thin" as Material,
  Regular: "Regular" as Material,
  Thick: "Thick" as Material,
  Thickest: "Thickest" as Material,
} as const;

export type MaterialHighlight = string & {
  readonly __brand: "MaterialHighlight";
};
export const MaterialHighlight = {
  Automatic: "Automatic" as MaterialHighlight,
  Hidden: "Hidden" as MaterialHighlight,
  Visible: "Visible" as MaterialHighlight,
} as const;
