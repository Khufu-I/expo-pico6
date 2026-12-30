import type { ModifierConfig } from "@expo/ui/jetpack-compose/modifiers";

import type { Vibrant } from "./Vibrant.ts";

/** Blends the content with what is behind it. */
export const vibrantEffect = (vibrant: Vibrant): ModifierConfig => ({
  $type: "vibrantEffect",
  vibrant,
});
