import type { PopupProperties } from "@expo/ui/jetpack-compose";
import type { ModifierConfig } from "@expo/ui/jetpack-compose/modifiers";
import { requireNativeView } from "expo";
import type { ReactNode } from "react";

import { MODULE } from "../../../internal/native.ts";
import type { Dp } from "../../unit/Dp.ts";
import type { PopupPositionProvider } from "./rememberSpatialPopupPositionProvider.ts";

export type SpatialPopupProperties = Omit<PopupProperties, "focusable"> & {
  /**
   * Whether the popup receives key presses, such as the back button.
   * @default false
   */
  focusable?: boolean;
};

export type SpatialPopupProps = {
  /** Called on a click outside. Render the popup conditionally and remove it here. */
  onDismissRequest: () => void;
  modifiers?: ModifierConfig[];
  /** @default rememberSpatialPopupPositionProvider() */
  popupPositionProvider?: PopupPositionProvider;
  /** Corner radius in dp. @default 20 */
  cornerRadius?: Dp;
  /** In dp. Use `Dp.Unspecified` to wrap the content. @default 360 */
  defaultMinWidth?: Dp;
  /** In dp. Use `Dp.Unspecified` to wrap the content. @default 184 */
  defaultMinHeight?: Dp;
  /** @default false */
  disableMaterialBackground?: boolean;
  /**
   * Omitting this turns `focusable` on and `clippingEnabled` off. As in Kotlin, passing an object
   * replaces PICO's defaults, so fields it leaves out get the defaults of Compose's
   * `PopupProperties`.
   */
  properties?: SpatialPopupProperties;
  children?: ReactNode;
};

const NativeSpatialPopup = requireNativeView<SpatialPopupProps>(
  MODULE,
  "SpatialPopup",
);

/** Popup anchored to its parent, floating in front of the window. */
export function SpatialPopup({
  onDismissRequest,
  properties,
  ...props
}: SpatialPopupProps) {
  return (
    <NativeSpatialPopup
      {...props}
      // Compose defaults `focusable` to false, `@expo/ui` to true.
      properties={
        properties && {
          ...properties,
          focusable: properties.focusable ?? false,
        }
      }
      onDismissRequest={() => onDismissRequest()}
    />
  );
}
