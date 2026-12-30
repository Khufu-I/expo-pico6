import type { ColorValue } from "react-native";

import type { Dp } from "../../unit/Dp.ts";
import { MotionTokens } from "../tokens/MotionTokens.ts";

/** Sizes are in dp. */
export const TabBarDefaults = {
  ItemsCountLimit: 7,
  /** From the top of the window. */
  TabBarTopOffset: -88 as Dp,
  OnlyMainHeight: 64 as Dp,
  /** With `supportContent`. */
  MainExpandHeight: 88 as Dp,
  ExpandedContentHeight: 56 as Dp,
  ItemMinWidth: 64 as Dp,
  ItemNormalHeight: 48 as Dp,
  /** With `supportContent`. */
  ItemExpandHeight: 72 as Dp,
  TabBarPadding: 4 as Dp,
  ItemSpace: 4 as Dp,
  ItemVerticalPadding: 14 as Dp,
  ItemHorizontalPadding: 8 as Dp,
  /** For items wider than `ItemMinWidth`. */
  ItemExpandedHorizontalPadding: 16 as Dp,
  TabBarCornerRadius: 32 as Dp,
  MainContentBackgroundCornerRadius: 28 as Dp,
  ItemCornerRadius: 24 as Dp,
  ItemTextHeight: 18 as Dp,
  MainContentMinSize: 20 as Dp,
  TabBarContainerBgColor: "#CACACA" as ColorValue,
  HoverDelayMillis: MotionTokens.durationMedium4,
  ExpandedAlphaShowDelayMillis: 1200,
  ExpandedAlphaHideDelayMillis: 800,
} as const;
