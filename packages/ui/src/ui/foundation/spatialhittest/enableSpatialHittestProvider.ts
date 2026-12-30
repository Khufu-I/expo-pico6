import type { ModifierConfig } from "@expo/ui/jetpack-compose/modifiers";

/**
 * Opts the content into or out of spatial hit testing, for the nearest `backgroundMaterial` around
 * it. Experimental in PICO Spatial SDK: it throws on PICO OS unless the `experimentalApi` plugin
 * option is on.
 */
export const enableSpatialHittestProvider = (
  enable = true,
): ModifierConfig => ({ $type: "enableSpatialHittestProvider", enable });
