import type { ModifierConfig } from "@expo/ui/jetpack-compose/modifiers";
import { requireNativeView } from "expo";
import type { ReactNode } from "react";

import { MODULE } from "../../../internal/native.ts";

export type SpatialPopupProps = {
  children?: ReactNode;
  /** Render the popup conditionally and remove it here. */
  onDismissRequest?: () => void;
  /** @default false */
  disableMaterialBackground?: boolean;
  modifiers?: ModifierConfig[];
};

const NativeSpatialPopup = requireNativeView<SpatialPopupProps>(
  MODULE,
  "SpatialPopup",
);

/** Popup anchored to its parent, floating in front of the window. */
export function SpatialPopup({
  onDismissRequest,
  ...props
}: SpatialPopupProps) {
  return (
    <NativeSpatialPopup
      {...props}
      onDismissRequest={() => onDismissRequest?.()}
    />
  );
}
