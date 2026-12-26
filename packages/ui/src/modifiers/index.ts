import { resolvePivot, resolveRotation } from "../geometry";
import {
  Material,
  MaterialHighlight,
  type ModifierConfig,
  type NormalizedPoint3DInput,
  type Rotation3DInput,
} from "../types";

/** Above this depth a planar window starts clipping (about 40 mm at the default viewing distance). */
export const Z_OFFSET_WARNING_DP = 60;

/** Moves content along Z, in dp. Positive values come towards the viewer. */
export function zOffset(z: number): ModifierConfig {
  if (__DEV__ && Math.abs(z) > Z_OFFSET_WARNING_DP) {
    console.warn(
      `[@expo-pico6/ui] zOffset(${z}) exceeds ${Z_OFFSET_WARNING_DP} dp and may be clipped by a planar window.`,
    );
  }
  return { $type: "zOffset", z };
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
 * Rotates content in 3D. A positive angle around `Y` moves the right edge away from the viewer, so
 * inside a window it can disappear behind the window's background. Use `NegY`, or put `zOffset`
 * first, to keep it in front.
 */
export const rotate3D = (rotation: Rotation3DInput): ModifierConfig => ({
  $type: "rotate3D",
  ...resolveRotation(rotation),
});

export type Scale3DParams = {
  scaleX?: number;
  scaleY?: number;
  scaleZ?: number;
  /** @default 'Center' */
  pivot?: NormalizedPoint3DInput;
};

export const scale3D = ({
  scaleX = 1,
  scaleY = 1,
  scaleZ = 1,
  pivot,
}: Scale3DParams): ModifierConfig => ({
  $type: "scale3D",
  scaleX,
  scaleY,
  scaleZ,
  pivot: resolvePivot(pivot),
});
