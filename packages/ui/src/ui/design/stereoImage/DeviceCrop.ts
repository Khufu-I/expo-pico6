import type { Rect } from "../../foundation/geometry/Rect.ts";

export type DeviceCrop = {
  readonly cornerBounds: Rect;
  readonly clipBounds: Rect;
  readonly radius: number;
  readonly __brand: "DeviceCrop";
};

/**
 * Crop area of a `StereoImage`, in dp. Both bounds are relative to the window, not to the image:
 * `cornerBounds` is where the corners are rounded by `radius`, `clipBounds` is what stays visible.
 */
export const DeviceCrop = (
  cornerBounds: Rect,
  clipBounds: Rect,
  radius: number,
): DeviceCrop => ({ cornerBounds, clipBounds, radius }) as DeviceCrop;
