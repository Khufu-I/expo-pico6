import type { ModifierConfig } from "@expo/ui/jetpack-compose/modifiers";

import { NormalizedPoint3D } from "../geometry/NormalizedPoint3D.ts";
import type { RotationAxis3D } from "../geometry/RotationAxis3D.ts";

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
