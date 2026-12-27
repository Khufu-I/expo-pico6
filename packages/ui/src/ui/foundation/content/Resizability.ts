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
