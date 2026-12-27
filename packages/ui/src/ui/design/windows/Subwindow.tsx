import { requireNativeView } from "expo";
import type { ReactNode } from "react";

import { MODULE } from "../../../internal/native.ts";
import type { DpOffset3D } from "../../foundation/geometry/DpOffset3D.ts";
import type { Rotation3D } from "../../foundation/geometry/Rotation3D.ts";
import type { ViewPoint } from "../../platform/ViewPoint.ts";
import type { SubwindowPlacement } from "./SubwindowPlacement.ts";

export type SubwindowProps = {
  /** `pivot.z` is ignored by PICO. */
  rotation3D?: Rotation3D;
  /** @default ViewPoint.All */
  followViewpoints?: readonly ViewPoint[];
  /** @default SubwindowPlacement.Default */
  placement?: SubwindowPlacement;
  /** Defaults to a gap of 24 dp away from the main window, on whichever side the subwindow is. */
  offset?: DpOffset3D;
  /** @default true */
  focusable?: boolean;
  children?: ReactNode;
};

/** Panel at the left or right side of the window, 360 dp wide and as high as the window. */
export const Subwindow = requireNativeView<SubwindowProps>(MODULE, "Subwindow");
