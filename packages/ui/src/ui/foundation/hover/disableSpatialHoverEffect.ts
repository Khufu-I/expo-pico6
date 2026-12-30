import type { ModifierConfig } from "@expo/ui/jetpack-compose/modifiers";

/** Turns off the hover effects of everything inside. */
export const disableSpatialHoverEffect = (
  disabled: boolean,
): ModifierConfig => ({ $type: "disableSpatialHoverEffect", disabled });
