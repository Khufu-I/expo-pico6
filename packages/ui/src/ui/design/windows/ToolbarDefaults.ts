import type { PaddingValuesRecord } from "@expo/ui/jetpack-compose";
import type { ColorValue } from "react-native";

import type { Dp } from "../../unit/Dp.ts";

export type ToolbarSegmentConfiguration = {
  readonly enableMaterial: boolean;
  readonly backgroundColor: ColorValue;
  readonly cornerSize: Dp;
  readonly contentPadding: PaddingValuesRecord;
  readonly itemGap: Dp;
  readonly minWidth: Dp;
  readonly __brand: "ToolbarSegmentConfiguration";
};

/** Sizes are in dp. A number for `contentPadding` applies to all sides. */
const segmentConfiguration = (
  enableMaterial = true,
  backgroundColor: ColorValue = "transparent",
  cornerSize: Dp = 32,
  contentPadding: Dp | PaddingValuesRecord = 8,
  itemGap: Dp = 4,
  minWidth: Dp = 72,
): ToolbarSegmentConfiguration =>
  ({
    enableMaterial,
    backgroundColor,
    cornerSize,
    contentPadding:
      typeof contentPadding === "number"
        ? {
            start: contentPadding,
            top: contentPadding,
            end: contentPadding,
            bottom: contentPadding,
          }
        : contentPadding,
    itemGap,
    minWidth,
  }) as ToolbarSegmentConfiguration;

export const ToolbarDefaults = {
  contentConfiguration: segmentConfiguration,
  supportingConfiguration: segmentConfiguration,
} as const;
