import type { ModifierConfig } from "@expo/ui/jetpack-compose/modifiers";

import type { Dp } from "../../unit/Dp.ts";

/** Padding in dp on all six sides. It can't be negative. */
export function padding3D(all: Dp): ModifierConfig;
/** `thicknessPadding` applies to the back and front. */
export function padding3D(
  horizontal: Dp | undefined,
  vertical: Dp | undefined,
  thicknessPadding?: Dp,
): ModifierConfig;
export function padding3D(
  start: Dp | undefined,
  top: Dp | undefined,
  end: Dp | undefined,
  bottom: Dp | undefined,
  back?: Dp,
  front?: Dp,
): ModifierConfig;
export function padding3D(...sides: (Dp | undefined)[]): ModifierConfig {
  // Like Kotlin, the number of arguments picks the overload.
  if (sides.length === 1) {
    const [all = 0] = sides;
    return edges(all, all, all, all, all, all);
  }
  if (sides.length <= 3) {
    const [horizontal, vertical, thickness] = sides;
    return edges(
      horizontal,
      vertical,
      horizontal,
      vertical,
      thickness,
      thickness,
    );
  }
  return edges(...sides);
}

const edges = (
  start: Dp = 0,
  top: Dp = 0,
  end: Dp = 0,
  bottom: Dp = 0,
  back: Dp = 0,
  front: Dp = 0,
): ModifierConfig => ({
  $type: "padding3D",
  start,
  top,
  end,
  bottom,
  back,
  front,
});
