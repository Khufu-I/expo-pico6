import type { ModifierConfig } from "@expo/ui/jetpack-compose/modifiers";

/**
 * Moves content along Z, in dp. Positive values come towards the viewer. For x and y, use `offset`
 * from `@expo/ui`.
 */
export function offset(z: number): ModifierConfig {
  // @expo/ui already registers "offset" natively, for x and y.
  return { $type: "offsetZ", z };
}
