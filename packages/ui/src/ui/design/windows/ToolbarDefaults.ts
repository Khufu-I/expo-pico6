import type { PaddingValuesRecord } from "@expo/ui/jetpack-compose";

import { toPaddingValues } from "../../../internal/padding.ts";
import { Color } from "../../graphics/Color.ts";
import type { Dp } from "../../unit/Dp.ts";

export type ToolbarSegmentConfiguration = {
  readonly enableMaterial: boolean;
  readonly backgroundColor: Color;
  readonly cornerSize: Dp;
  readonly contentPadding: PaddingValuesRecord;
  readonly itemGap: Dp;
  readonly minWidth: Dp;
  readonly __brand: "ToolbarSegmentConfiguration";
};

/** Sizes are in dp. A number for `contentPadding` applies to all sides. */
const segmentConfiguration = (
  enableMaterial = true,
  backgroundColor: Color = Color.Transparent,
  cornerSize: Dp = 32,
  contentPadding: Dp | PaddingValuesRecord = 8,
  itemGap: Dp = 4,
  minWidth: Dp = 72,
): ToolbarSegmentConfiguration =>
  ({
    enableMaterial,
    backgroundColor,
    cornerSize,
    contentPadding: toPaddingValues(contentPadding),
    itemGap,
    minWidth,
  }) as ToolbarSegmentConfiguration;

export const ToolbarDefaults = {
  contentConfiguration: segmentConfiguration,
  supportingConfiguration: segmentConfiguration,
} as const;
