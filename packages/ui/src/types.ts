import type { ModifierConfig } from "@expo/ui/jetpack-compose/modifiers";

export type { ModifierConfig };

export type Vector3 = { x: number; y: number; z: number };

export type ViewPoint = string & { readonly __brand: "ViewPoint" };
const viewPoints = {
  Front: "Front" as ViewPoint,
  Right: "Right" as ViewPoint,
  Back: "Back" as ViewPoint,
  Left: "Left" as ViewPoint,
} as const;
export const ViewPoint = {
  ...viewPoints,
  FrontOnly: [viewPoints.Front] as readonly ViewPoint[],
  All: Object.values(viewPoints) as readonly ViewPoint[],
} as const;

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

/** How a model is scaled to the size of its `SpatialModelView`. */
export type Resizability = string & { readonly __brand: "Resizability" };
export const Resizability = {
  /** Keeps the model's own size. */
  None: "None" as Resizability,
  FitInside: "FitInside" as Resizability,
  FitOutside: "FitOutside" as Resizability,
  /** Stretches the model. */
  FillBounds: "FillBounds" as Resizability,
} as const;
