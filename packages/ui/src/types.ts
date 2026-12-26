import type { ModifierConfig } from "@expo/ui/jetpack-compose/modifiers";

export type { ModifierConfig };

export type Vector3 = { x: number; y: number; z: number };

export type RotationAxisName =
  "X" | "Y" | "Z" | "XY" | "XZ" | "YZ" | "XYZ" | "NegX" | "NegY" | "NegZ";
/** A named axis, or a custom direction. */
export type RotationAxis3DInput = RotationAxisName | Vector3;

export type PivotName =
  "Center" | "Left" | "Right" | "Top" | "Bottom" | "Front" | "Back";
/** A named pivot, or a point relative to the content's bounds. */
export type NormalizedPoint3DInput = PivotName | Vector3;

export type Rotation3DInput = {
  degree: number;
  axis: RotationAxis3DInput;
  /** @default 'Center' */
  pivot?: NormalizedPoint3DInput;
};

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
