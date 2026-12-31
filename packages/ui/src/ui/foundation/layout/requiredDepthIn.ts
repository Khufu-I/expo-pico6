import type { ModifierConfig } from "@expo/ui/jetpack-compose/modifiers";

import { Dp } from "../../unit/Dp.ts";

/** Limits the depth, in dp, whatever the parent's constraints are. */
export const requiredDepthIn = (
  min: Dp = Dp.Unspecified,
  max: Dp = Dp.Unspecified,
): ModifierConfig => ({ $type: "requiredDepthIn", min, max });
