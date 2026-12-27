import type { ModifierConfig } from "@expo/ui/jetpack-compose/modifiers";

import { NormalizedPoint3D } from "../geometry/NormalizedPoint3D.ts";

export function scale3D(
  scale: number,
  pivot?: NormalizedPoint3D,
): ModifierConfig;
export function scale3D(
  scaleX: number,
  scaleY: number,
  scaleZ: number,
  pivot?: NormalizedPoint3D,
): ModifierConfig;
export function scale3D(
  scaleOrX: number,
  pivotOrY?: NormalizedPoint3D | number,
  scaleZ?: number,
  pivot: NormalizedPoint3D = NormalizedPoint3D.Center,
): ModifierConfig {
  if (typeof pivotOrY === "number") {
    return {
      $type: "scale3D",
      scaleX: scaleOrX,
      scaleY: pivotOrY,
      scaleZ: scaleZ ?? 1,
      pivot,
    };
  }
  return {
    $type: "scale3D",
    scaleX: scaleOrX,
    scaleY: scaleOrX,
    scaleZ: scaleOrX,
    pivot: pivotOrY ?? NormalizedPoint3D.Center,
  };
}
