# Example app

Design proposal for the [Expo example app](../README.md) on PICO OS 6. The images are generated concept renders. Dimensions, materials and interaction feedback still need validation on device.

![Animated fox in the main window, with navigation on the left, properties on the right and a floating toolbar below](example-app/overview.png)

Open directly into **Clip playback** with the fox running. A developer can pause mid-stride, turn the model to inspect its pose, then switch to **Model sizing** to see how the same asset fits a fixed viewport. The browser stays in place throughout.

## Browse without leaving the preview

Follow the light appearance in the [PICO Side Navigation design guide](https://developer.picoxr.com/document/spatial-design/side-navigation/). Use dark labels, small colored icon circles and a subtle selection fill. Let the environment tint the translucent material.

Replace the collection tabs and card grid with a persistent [SideNavigation](https://developer.picoxr.com/document/spatial-ui/side-navigation/). Put the gallery title and a `SearchField` above the scrolling sections. Use `SideNavigationSection` for groups and `SideNavigationItem` for each sample. Keep [TabBar](https://developer.picoxr.com/document/spatial-ui/tabbar/) available as a future navigation demo.

Search across titles, categories, hints and API names. Typing `DeviceCrop` should narrow the list to Stereo images while the current preview keeps running. Preserve the query and scroll position when opening a result. Offer **Clear search** when nothing matches.

Start with the [registered samples](../src/gallery/registry.ts). Each row describes the intended experience, including proposed extensions.

| Collection  | Sample               | Try in the preview                                   | Adjust in Properties                      |
| ----------- | -------------------- | ---------------------------------------------------- | ----------------------------------------- |
| Spatial UI  | Glass & depth        | Compare glass against the room                       | Material, highlight, depth, yaw and scale |
| Spatial UI  | Model sizing         | Inspect the fox from different angles                | Fit mode, scale and rotation              |
| Spatial UI  | Stereo images        | Compare mono, side-by-side and top-and-bottom images | Texture layout and crop                   |
| Spatial UI  | Subwindow & toolbar  | Move a panel between sides                           | Placement, spacing, tilt and viewpoints   |
| Spatial UI  | Spatial popup        | Compare outside clicks with explicit dismissal       | Position and dismissal behavior           |
| Spatial SDK | Clip playback        | Switch clips, pause, scrub and blend                 | Fit, scale, rotation and autoplay         |
| Spatial SDK | Rotation composition | Rotate a panel and inspect its quaternion            | Axis, angle, pivot and depth              |
| Examples    | Live bundles         | Load a bundle or time 50 swaps                       | Keep execution controls in the sample     |

Introduce expandable categories only as working demos arrive. Group Spatial UI by foundations, controls, layout, navigation, windows, effects and media. Group Spatial SDK by geometry, entities, components, models, animation, interaction, physics and lighting. Reserve Examples for dynamic bundles, combined demos and performance tests.

## Give the preview room

Follow the [PICO Spatial UI 6.3.x theme guide](https://developer.picoxr.com/document/spatial-ui/theme/?v=6.3.x) for surface density. Use Regular for the main window, both subwindows and the toolbar. Use Thick for menus. Reserve Thickest for small floating controls such as text selection tools. The guide notes that some system surfaces may still render white. Check the native result before adding any extra layers.

Use `DefaultWindowContainer` and `PicoTheme` for the main window. Let each sample draw directly in the largest region. An extra glass card around the materials sample would make it harder to tell which surface changed.

Use `backgroundMaterial` for functional surfaces and `SpatialPopup` for temporary choices. Follow the [PICO design guidelines](https://developer.picoxr.com/document/spatial-design/pico-design-guidelines/) for typography, rounded geometry and spacing. Reserve accent color for selection and interactive states. Follow the default Spatial UI guidelines for gaze, hover and pinch feedback. Keep the window stationary when switching samples.

## Inspect a spatial property

![Rotation 3D inspector with Y selected, 30 degrees, center pivot, 24 dp depth and auto rotate off](example-app/inspector.png)

Open a right-side [Subwindow](https://developer.picoxr.com/document/spatial-ui/subwindow/) at the native defaults of 360 dp wide, main-window height and the default gap. Closing it preserves the current values. The inspector and preview share one set of sample properties.

Try **Rotation 3D** in the rotation sample.

1. Select Y, set the angle to 30° and keep the pivot centered.
2. Change the pivot to Left. The left edge now stays fixed as the panel turns.
3. Move depth to 24 dp. Only the sample moves. The inspector gap stays unchanged.
4. Enable automatic rotation or drag the angle slider to resume manual control.
5. Choose **Reset defaults** to restore the sample and its controls together.

For the Subwindow & toolbar demo, let the sample use the panel and toolbar positions it demonstrates. Move conflicting app controls inline so two panels never compete for the same space.

## Keep common actions within reach

Place a native [Toolbar](https://developer.picoxr.com/document/spatial-design/augment/) beneath the main window. Give each icon an accessible label. Keep playback and other sample-specific actions beside the preview.

| Action    | Behavior                                                                               |
| --------- | -------------------------------------------------------------------------------------- |
| Reset     | Restore only the active sample. Preserve the search query.                             |
| Code      | Toggle the left `Subwindow` without resizing the preview.                              |
| Inspector | Hide or reopen Properties without restarting the sample.                               |
| Focus     | Collapse the sidebar and expand the preview. Keep the toolbar available to exit focus. |

## Code view

Choose **Code** in the toolbar to open the current sample’s source in a left-side `Subwindow`. Keep the preview at full size and Properties on the right so developers can adjust a value and see what changes in both the code and the preview.

![Code in a separate left panel, full-height rotation preview in the center and Properties on the right](example-app/code-left-panel.png)
Offer two views, **Expo (TSX)** and **Spatial SDK (Kotlin)**. Keep the inspector usable while reading code. Changing the angle from 30° to 60° should update the panel and the argument to `rotate3D` immediately. For the centered pose shown above, the Expo excerpt is

```
<Column
  modifiers={[
    offset(24),
    rotate3D(30, RotationAxis3D.Y, NormalizedPoint3D.Center),
  ]}
/>
```

## Required components

The [runtime host](../../../packages/runtime/android/src/main/java/expo/modules/pico6/runtime/PicoSpatialHost.kt) supplies the window and theme. The remaining native components and modifiers belong to [`@expo-pico6/ui`](../../../packages/ui/src/index.ts).

| Priority | PICO component or API    | Use in the example app                                       | Repository status   |
| -------- | ------------------------ | ------------------------------------------------------------ | ------------------- |
| P0       | `DefaultWindowContainer` | Main application window                                      | Provided by runtime |
| P0       | `PicoTheme`              | Shared colors, typography and interaction states             | Provided by runtime |
| P0       | `SideNavigation`         | Persistent component browser                                 | Needs binding       |
| P0       | `SideNavigationSection`  | Group samples by collection                                  | Needs binding       |
| P0       | `SideNavigationItem`     | Select a sample and highlight the active row                 | Needs binding       |
| P0       | `SearchField`            | Filter the catalog by name or API                            | Needs binding       |
| P0       | `SpatialModelView`       | Load the fox asset in the preview                            | Implemented         |
| P0       | `Model`                  | Display the loaded fox                                       | Implemented         |
| P0       | `Subwindow`              | Properties on the right and optional code viewer on the left | Implemented         |
| P0       | `Toolbar`                | Reset, Code, Inspector and Focus actions                     | Implemented         |
| P0       | `backgroundMaterial`     | Apply native materials to custom surfaces                    | Implemented         |
| P1       | `Slider`                 | Adjust angle, depth and scale continuously                   | Needs binding       |
| P1       | `Switch`                 | Toggle autoplay and automatic rotation                       | Needs binding       |
| P1       | `SegmentControl`         | Group mutually exclusive axis or language choices            | Needs binding       |
| P1       | `SegmentItem`            | Select X, Y or Z, or choose TSX or Kotlin                    | Needs binding       |
| P1       | `SpatialPopup`           | Show temporary choices for pivot and model sizing            | Implemented         |

## Implementation order

| Priority | Deliverable                                                                                                     | Completion check                                                                                           |
| -------- | --------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| P0       | Bind native side navigation, sections, items and search. Reuse `Subwindow`, `Toolbar` and `backgroundMaterial`. | Launch into the animated fox, search for another sample and adjust it without returning to a gallery page. |
| P1       | Bind native sliders, switches and segmented controls. Use existing popup support for choices.                   | Adjust rotation continuously, switch axes and reset without stale values.                                  |
| P2       | Persist viewing history. Generate equivalent TSX and Kotlin excerpts from sample state.                         | Reopen a recently viewed example and verify both code views follow inspector edits.                        |

Run the [device checks](../../../Contributing.md#device-checks) with the sidebar and inspector visible. Also check focus mode, narrow windows, popup dismissal and panel placement on both sides.
