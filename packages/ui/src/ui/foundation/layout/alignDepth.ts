import type { ModifierConfig } from "@expo/ui/jetpack-compose/modifiers";

import { DepthAlignment } from "./DepthAlignment.ts";

/** Aligns content along Z within the depth its parent gives it. */
export const alignDepth = (
  alignment: DepthAlignment = DepthAlignment.DepthCenter,
): ModifierConfig => ({ $type: "alignDepth", alignment });
