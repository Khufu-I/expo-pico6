import type { ModifierConfig } from "@expo/ui/jetpack-compose/modifiers";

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
