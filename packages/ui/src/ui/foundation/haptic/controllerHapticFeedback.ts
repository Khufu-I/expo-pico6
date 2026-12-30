import type { ModifierConfig } from "@expo/ui/jetpack-compose/modifiers";

import type { HandControllerHapticType } from "../../platform/HandControllerHapticType.ts";

/**
 * Vibrates the hand controller when it presses the content. Without `type`, PICO's press haptic is
 * used.
 */
export const controllerHapticFeedback = (
  type?: HandControllerHapticType,
): ModifierConfig => ({ $type: "controllerHapticFeedback", type });
