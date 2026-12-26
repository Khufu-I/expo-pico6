import { NormalizedPoint3D, type RotationAxis3D } from "../geometry";
import { Material, MaterialHighlight, type ModifierConfig } from "../types";

/** Above this depth a planar window starts clipping (about 40 mm at the default viewing distance). */
export const Z_OFFSET_WARNING_DP = 60;

/**
 * Moves content along Z, in dp. Positive values come towards the viewer. For x and y, use `offset`
 * from `@expo/ui`.
 */
export function offset(z: number): ModifierConfig {
  if (__DEV__ && Math.abs(z) > Z_OFFSET_WARNING_DP) {
    console.warn(
      `[@expo-pico6/ui] offset(${z}) exceeds ${Z_OFFSET_WARNING_DP} dp and may be clipped by a planar window.`,
    );
  }
  // @expo/ui already registers "offset" natively, for x and y.
  return { $type: "offsetZ", z };
}

/** Frosted glass behind the content. */
export const backgroundMaterial = (
  enable = true,
  style: Material = Material.Regular,
  highlight: MaterialHighlight = MaterialHighlight.Automatic,
): ModifierConfig => ({
  $type: "backgroundMaterial",
  enable,
  style,
  highlight,
});

/**
 * Rotates content in 3D. A positive angle around `RotationAxis3D.Y` moves the right edge away from
 * the viewer, so inside a window it can disappear behind the window's background. Use a negative
 * degree (or `RotationAxis3D(0, -1, 0)`), or put `offset` first, to keep it in front.
 */
export const rotate3D = (
  degree: number,
  axis: RotationAxis3D,
  pivot: NormalizedPoint3D = NormalizedPoint3D.Center,
): ModifierConfig => ({
  $type: "rotate3D",
  degree,
  axis,
  pivot,
});

export function scale3D(
  scale: number,
  pivot?: NormalizedPoint3D,
): ModifierConfig;
export function scale3D(
  scaleX: number,
  scaleY: number,
  scaleZ: number,
  pivot?: NormalizedPoint3D,
): ModifierConfig;
export function scale3D(
  scaleOrX: number,
  pivotOrY?: NormalizedPoint3D | number,
  scaleZ?: number,
  pivot: NormalizedPoint3D = NormalizedPoint3D.Center,
): ModifierConfig {
  if (typeof pivotOrY === "number") {
    return {
      $type: "scale3D",
      scaleX: scaleOrX,
      scaleY: pivotOrY,
      scaleZ: scaleZ ?? 1,
      pivot,
    };
  }
  return {
    $type: "scale3D",
    scaleX: scaleOrX,
    scaleY: scaleOrX,
    scaleZ: scaleOrX,
    pivot: pivotOrY ?? NormalizedPoint3D.Center,
  };
}
