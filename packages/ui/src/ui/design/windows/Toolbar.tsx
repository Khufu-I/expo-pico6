import { requireNativeView } from "expo";
import type { ComponentType, ReactNode } from "react";

import { MODULE } from "../../../internal/native.ts";
import type { ViewPoint } from "../../platform/ViewPoint.ts";

export type ToolbarProps = {
  children?: ReactNode;
  /** @default ViewPoint.All */
  followViewpoints?: readonly ViewPoint[];
  /** @default true */
  focusable?: boolean;
  /** Corner radius in dp. */
  cornerSize?: number;
};

/** Floating bar at the bottom center of the window. Children are laid out in a row. */
export const Toolbar: ComponentType<ToolbarProps> = requireNativeView(
  MODULE,
  "Toolbar",
);
