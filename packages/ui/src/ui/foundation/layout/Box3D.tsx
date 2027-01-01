import type { ModifierConfig } from "@expo/ui/jetpack-compose/modifiers";
import { requireNativeView } from "expo";
import type { ReactNode } from "react";

import { MODULE } from "../../../internal/native.ts";
import type { DepthAlignment } from "./DepthAlignment.ts";

export type Box3DProps = {
  modifiers?: ModifierConfig[];
  /** Where `children` are placed when the box is deeper than them. @default DepthAlignment.DepthCenter */
  depthAlignment?: DepthAlignment;
  /** Whether the minimum size of the box also applies to `children`. @default false */
  propagateMinConstraints?: boolean;
  /**
   * Stacked along Z in order, the first one farthest from the viewer. Place them in the XY plane
   * with `align` and `matchParentSize`.
   */
  children?: ReactNode;
};

/** Box that is as deep as all of its `children` together. */
export const Box3D = requireNativeView<Box3DProps>(MODULE, "Box3D");
