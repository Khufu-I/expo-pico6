import type { ModifierConfig } from "@expo/ui/jetpack-compose/modifiers";

export type { ModifierConfig };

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

export type AnimationTransitionMode = string & {
  readonly __brand: "AnimationTransitionMode";
};
export const AnimationTransitionMode = {
  /** `CROSSFADE` for skeletal animations, `COMPOSE` for others. */
  DEFAULT: "DEFAULT" as AnimationTransitionMode,
  CROSSFADE: "CROSSFADE" as AnimationTransitionMode,
  COMPOSE: "COMPOSE" as AnimationTransitionMode,
  STOP_AND_CROSSFADE: "STOP_AND_CROSSFADE" as AnimationTransitionMode,
  UNKNOWN: "UNKNOWN" as AnimationTransitionMode,
} as const;

export type AnimationPlayConfig = {
  readonly transitionDuration: number;
  readonly transitionMode: AnimationTransitionMode;
  readonly blendLayer: number;
  readonly blendWeight: number;
  readonly __brand: "AnimationPlayConfig";
};

/**
 * @param transitionDuration Blend time in seconds.
 * @param blendLayer -1 is the default layer.
 * @param blendWeight From 0 to 1.
 */
export const AnimationPlayConfig = (
  transitionDuration = 0,
  transitionMode: AnimationTransitionMode = AnimationTransitionMode.DEFAULT,
  blendLayer = -1,
  blendWeight = 1,
): AnimationPlayConfig =>
  ({
    transitionDuration,
    transitionMode,
    blendLayer,
    blendWeight,
  }) as AnimationPlayConfig;

export type SubwindowPlacement = string & {
  readonly __brand: "SubwindowPlacement";
};
export const SubwindowPlacement = {
  /** Right in LTR layouts, left in RTL. PICO's docs say the opposite of what the SDK does. */
  Default: "Default" as SubwindowPlacement,
  Left: "Left" as SubwindowPlacement,
  Right: "Right" as SubwindowPlacement,
} as const;

/** How the left and right eye images are arranged in a `StereoImage`. */
export type TextureLayout = string & { readonly __brand: "TextureLayout" };
export const TextureLayout = {
  /** A normal image, shared by both eyes. */
  None: "None" as TextureLayout,
  SideBySide: "SideBySide" as TextureLayout,
  TopAndBottom: "TopAndBottom" as TextureLayout,
} as const;
