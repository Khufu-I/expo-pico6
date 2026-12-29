import { HorizontalPlacement } from "./popup/HorizontalPlacement.ts";
import { VerticalPlacement } from "./popup/VerticalPlacement.ts";

export type PopupPositionProvider = {
  readonly horizontalPlacement: HorizontalPlacement;
  readonly verticalPlacement: VerticalPlacement;
  readonly __brand: "PopupPositionProvider";
};

/** PICO's `MenuDefaults.DefaultMenuOffset`. */
const DEFAULT_MENU_OFFSET_DP = 8;

/** Places a `SpatialPopup` relative to its anchor. Plain data, so it isn't a React hook. */
export const rememberSpatialPopupPositionProvider = (
  horizontalPlacement: HorizontalPlacement = HorizontalPlacement.alignStart(),
  verticalPlacement: VerticalPlacement = VerticalPlacement.above(
    DEFAULT_MENU_OFFSET_DP,
  ),
): PopupPositionProvider =>
  ({ horizontalPlacement, verticalPlacement }) as PopupPositionProvider;
