import type { Rect } from "../../foundation/geometry/Rect.ts";
import type { Dp } from "../../unit/Dp.ts";

export type DeviceCrop = {
  readonly cornerBounds: Rect;
  readonly clipBounds: Rect;
  readonly radius: Dp;
  readonly __brand: "DeviceCrop";
};

/**
 * Crop area of a `StereoImage`, in dp. Both bounds are relative to the window, not to the image:
 * `cornerBounds` is where the corners are rounded by `radius`, `clipBounds` is what stays visible.
 */
export const DeviceCrop = (
  cornerBounds: Rect,
  clipBounds: Rect,
  radius: Dp,
): DeviceCrop => ({ cornerBounds, clipBounds, radius }) as DeviceCrop;
