import type { ModifierConfig } from "@expo/ui/jetpack-compose/modifiers";
import type { Dp } from "../../unit/Dp.ts";

/**
 * Moves content along Z, in dp. Positive values come towards the viewer. For x and y, use `offset`
 * from `@expo/ui`.
 */
export function offset(z: Dp): ModifierConfig {
  // @expo/ui already registers "offset" natively, for x and y.
  return { $type: "offsetZ", z };
}
