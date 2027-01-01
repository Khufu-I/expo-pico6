import type { ModifierConfig } from "@expo/ui/jetpack-compose/modifiers";

import type { Alignment } from "../../Alignment.ts";

/** Aligns a child of `Box3D` in the XY plane. */
export const align = (alignment: Alignment): ModifierConfig => ({
  $type: "align",
  alignment,
});

/** Makes a child of `Box3D` match its size without affecting measurement. */
export const matchParentSize = (): ModifierConfig => ({
  $type: "matchParentSize",
});
