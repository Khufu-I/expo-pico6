/** Written before the check. Delete a line once its component matches the SDK. */
const notAlignedYet = [
  "StereoImage.uri isn't in PICO's SDK",
  "StereoImage.assetUri is missing here",
  "StereoImage.deviceCrop is missing here",
  "Toolbar.contentConfiguration is missing here",
  "Toolbar.supportingConfiguration is missing here",
  "Toolbar.supportingContent is missing here",
  "SpatialPopup.onDismissRequest should be required",
  "SpatialPopup.popupPositionProvider is missing here",
  "SpatialPopup.cornerRadius is missing here",
  "SpatialPopup.defaultMinWidth is missing here",
  "SpatialPopup.defaultMinHeight is missing here",
  "SpatialPopup.properties is missing here",
  "TabBar.items isn't in PICO's SDK",
  "TabBar.selectedKey isn't in PICO's SDK",
  "TabBar.onSelect isn't in PICO's SDK",
  "TabBar.extraContentHeight is missing here",
  "TabBar.children is missing here",
];

/**
 * Accepted differences, with the reason. Only add one that the package's README explains, or that a
 * maintainer has approved in review.
 */
export const differences: Readonly<Record<string, string>> = {
  "rotate3D(block) is missing here": "lambdas can't cross the native bridge",
  "scale3D(block) is missing here": "lambdas can't cross the native bridge",
  "StereoImage.bitmap is missing here":
    "an `ImageBitmap` can't cross the native bridge",
  "StereoImage.onError isn't in PICO's SDK":
    "decoding and downloading can fail",
  "Z_OFFSET_WARNING_DP isn't in PICO's SDK":
    "the limit of this package's own `offset` warning",
  ...Object.fromEntries(notAlignedYet.map((line) => [line, "not aligned yet"])),
};
