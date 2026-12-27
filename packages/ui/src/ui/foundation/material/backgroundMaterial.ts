import type { ModifierConfig } from "@expo/ui/jetpack-compose/modifiers";

import { Material } from "../../platform/Material.ts";
import { MaterialHighlight } from "../../platform/MaterialHighlight.ts";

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
