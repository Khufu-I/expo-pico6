import type { ModifierConfig } from "@expo/ui/jetpack-compose/modifiers";

import { Dp } from "../../unit/Dp.ts";

/** Limits the depth, in dp, as far as the parent's constraints allow. */
export const depthIn = (
  min: Dp = Dp.Unspecified,
  max: Dp = Dp.Unspecified,
): ModifierConfig => ({ $type: "depthIn", min, max });
