import type { ModifierConfig } from "@expo/ui/jetpack-compose/modifiers";

import type { Dp } from "../../unit/Dp.ts";

/** Exact depth in dp, whatever the parent's constraints are. */
export const requiredDepth = (depth: Dp): ModifierConfig => ({
  $type: "requiredDepth",
  depth,
});
