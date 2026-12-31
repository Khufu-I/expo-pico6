import type { ModifierConfig } from "@expo/ui/jetpack-compose/modifiers";

import { Dp } from "../../unit/Dp.ts";

/** Preferred depth in dp. The parent's constraints can override it. */
export const depth = (depth: Dp = Dp.Unspecified): ModifierConfig => ({
  $type: "depth",
  depth,
});
