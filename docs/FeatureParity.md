# PICO Spatial SDK Feature Parity

This document tracks feature parity between `expo-pico6` and **PICO Spatial SDK `6.3.4`** (`com.pico.spatial:bom:6.3.4`), organized by the SDK's Gradle modules and Kotlin package structure.

It is intended to guide AI-assisted implementation against [`packages/ui/docs/ApiDesign.md`](../packages/ui/docs/ApiDesign.md) and [`docs/Architecture.md`](./Architecture.md). Features that cannot be implemented cleanly under the current API design rules are flagged for **Human Review** (`HR-#`) so the required guidelines can be decided once and reused.

## Legend

### Status

| Status          | Meaning                                                                                                          |
| --------------- | ---------------------------------------------------------------------------------------------------------------- |
| **Implemented** | Wrapped and exported in `@expo-pico6/ui`, or handled internally by `@expo-pico6/runtime` where no JS API applies |
| **Partial**     | Implemented with missing overloads, members, defaults, or runtime-only internal usage                            |
| **Outstanding** | Not yet implemented                                                                                              |
| **N/A**         | Kotlin/Compose-internal annotations, compiler/preview helpers, or patterns explicitly excluded by `ApiDesign.md` |

### Difficulty

Difficulty is rated against the existing Expo Modules bridge and [`ApiDesign.md`](../packages/ui/docs/ApiDesign.md):

| Difficulty    | Criteria                                                                                                                         |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| **Low**       | Maps directly to existing `ApiDesign.md` patterns (branded enum, value class, plain-data modifier, simple view, sync `Function`) |
| **Medium**    | Uses existing patterns with extra complexity (multi-overload props/slots, `SharedObject`, `@MainThread` queuing, Compose state)  |
| **High**      | Needs new bridge patterns, runtime/manifest integration, high-frequency event streaming, or large interdependent API surfaces    |
| **Very High** | Requires major architectural design (full 3D ECS scene graph, multi-container RN surfaces, or binary/ML graph runtime)           |

## Human Review Queue (New API Design Rules Needed)

Before AI agents implement any feature marked `⚠️ HR-#` below, a human should decide the rule and add it to [`packages/ui/docs/ApiDesign.md`](../packages/ui/docs/ApiDesign.md) (or [`docs/Architecture.md`](./Architecture.md)):

| ID        | Topic                                           | Why a New Rule Is Needed                                                                                                                                                                                                                                                                                                                                                              |
| --------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **HR-1**  | **CompositionLocals & Imperative Managers**     | SDK exposes managers via `Local*` CompositionLocals (`LocalSpatialNavigator`, `LocalStageImmersionManager`, `LocalVolumeViewPointManager`, etc.). Decide whether JS uses React hooks (`use...`), module-level functions, or `SharedObject` handles.                                                                                                                                   |
| **HR-2**  | **Multi-Container & Stage DSL**                 | `@expo-pico6/runtime` currently hardcodes a single `DefaultWindowContainer`. Supporting `Stage`, `DefaultStage`, multiple `WindowContainer`s, `Immersion`, and `openWindowContainer`/`openStage` needs an architecture for registering/mounting multiple React Native surfaces in `MainApplication` and deciding what lives in `runtime` vs `ui`.                                     |
| **HR-3**  | **Stateful Compose Holders (`remember*State`)** | `ApiDesign.md` covers stateless records (`rememberSpatialPopupPositionProvider`), not mutable/imperative Compose state holders (`ExpandableViewState`, `SnackbarHostState`, `DatePickerState`, `SpatialScrollBehavior`, `ScrollIndicatorState`). Decide between `SharedObject` + hook, ref methods, or controlled React props.                                                        |
| **HR-4**  | **Callback & DSL Modifiers**                    | `ApiDesign.md` excludes lambda modifier overloads (`scale3D { ... }`), but spatial gestures (`detectSpatial*Gesture`), hover effects (`spatialHoverEffect { ... }`), `layout3D`, `Augment`, and `WindowParamsModifier` fundamentally depend on callbacks/DSLs. Decide on wrapper components vs event-backed modifiers vs gesture-handler integration.                                 |
| **HR-5**  | **`ui:design` Overlap with `@expo/ui`**         | `com.pico.spatial.ui.design` duplicates ~25 Material3/`@expo/ui` component names (`Button`, `Text`, `TextField`, `Slider`, `Switch`, `Checkbox`, `AlertDialog`, etc.) alongside PICO-specific ones (`Coachmark`, `SideNavigation`, `Sheet`, `WheelPicker`, `TitleBar`). Decide which components to wrap and how to handle naming collisions with `@expo/ui`.                          |
| **HR-6**  | **Compose UI Primitive Types**                  | Many `ui:design` and `ui:foundation` APIs accept Compose `Color`, `Shape`, `TextStyle`, `Brush`, `PaddingValues`, `Arrangement`, `Painter`/`ImageVector`, and `State<T>`. Define standard bridge representations and reuse of `@expo/ui` types.                                                                                                                                       |
| **HR-7**  | **Math Library Forwarding vs Pure TS**          | `ApiDesign.md` Principle 5 ("Forward to Kotlin") works for `Rotation3D`, but forwarding every `Vector3`/`Matrix4`/`Quat`/`Transform` operation across the bridge in 3D loops may be too slow, and JS lacks Kotlin operator overloads (`+`, `-`, `*`). Decide whether `com.pico.spatial.core.math` stays native-forwarded or moves to pure TS, and standardize operator method names.  |
| **HR-8**  | **3D Scene Graph / ECS Architecture**           | `SpatialView` + `com.pico.spatial.core.ecs.*` (~40 components, `Entity`, `Scene`, `System`, `AttachmentPanel`) is an imperative 60–90fps 3D engine. Decide between imperative `SharedObject` wrappers vs a declarative React reconciler/JSX tree, how `AttachmentPanel` hosts React Native views in 3D, and how `Resource.close()` / native disposal works in JS.                     |
| **HR-9**  | **Per-Frame Native Callbacks & Systems**        | Custom `System` subclasses (`SceneUpdateContext`), `SceneEvents.Update`, and `AudioStreamDataCallback` run synchronously on native render/audio threads and cannot block on the JS thread. Decide whether to omit, run via JSI/worklets, or expose declarative native presets.                                                                                                        |
| **HR-10** | **Streaming Sensors, `Flow`, & Package Split**  | `sense` and `tracking` expose Kotlin `Flow`s and 90Hz pose data (HMD, 26 hand joints × 2, eye gaze, body joints, controllers, spatial meshes) plus Android runtime permissions. Decide on event/hook/polling bridge rules (throttling or TypedArray/JSI) and whether `core`, `sense`, `tracking`, and `ml` belong in `@expo-pico6/ui` or separate `@expo-pico6/*` workspace packages. |
| **HR-11** | **Binary Buffers, Media Surfaces, & SpatialML** | `RawMeshBufferWriter`, `SurfaceRenderTexture`, `CypressMediaPlayer`, and `SpatialML` (`securemr`/`readback` `Tensor`s and `PipelineArithmeticScope` DSL) require zero-copy `ArrayBuffer`/`TypedArray` transfer, Android `Surface` interop, and graph-builder conventions.                                                                                                             |

## Module Overview (BOM `6.3.4` — latest)

| Spatial SDK Artifact                     | In `build.gradle`?    | Packages | Symbols | Implemented / Partial | Target `expo-pico6` Package(s)   |
| ---------------------------------------- | --------------------- | -------- | ------- | --------------------- | -------------------------------- |
| `com.pico.spatial.ui:platform`           | Yes (`runtime`, `ui`) | 6        | 79      | 4 / 0                 | `ui`, `runtime`                  |
| `com.pico.spatial.ui:foundation`         | Yes (`runtime`, `ui`) | 15       | 128     | 15 / 4                | `ui`, `runtime`                  |
| `com.pico.spatial.ui:design`             | Yes (`runtime`, `ui`) | 9        | 193     | 13 / 2                | `ui`                             |
| `com.pico.spatial.foundation:foundation` | Transitive            | 6        | 22      | 0 / 1                 | `ui` (or new `core` pkg — HR-10) |
| `com.pico.spatial.core:core`             | Yes (`ui`)            | 17       | 243     | 2 / 2                 | `ui` (or new `core` pkg — HR-10) |
| `com.pico.spatial.sense:sense`           | No                    | 5        | 16      | 0 / 0                 | TBD (`HR-10`)                    |
| `com.pico.spatial.tracking:tracking`     | No                    | 7        | 39      | 0 / 0                 | TBD (`HR-10`)                    |
| `com.pico.spatial.ml:securemr`           | No                    | 1        | 17      | 0 / 0                 | TBD (`HR-10`)                    |
| `com.pico.spatial.ml:readback`           | No                    | 1        | 5       | 0 / 0                 | TBD (`HR-10`)                    |
| **Total**                                | —                     | **67**   | **742** | **34 / 9**            | —                                |

---

## 1. `com.pico.spatial.ui:platform`

### `com.pico.spatial.ui.platform`

| Feature / API                                                                                                                                                                                                                                | Status          | Difficulty | Human Review  | Notes                                                                                                                                                                                                      |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | ---------- | ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Material`                                                                                                                                                                                                                                   | **Implemented** | Low        | —             | [`src/ui/platform/Material.ts`](../packages/ui/src/ui/platform/Material.ts)                                                                                                                                |
| `MaterialHighlight`                                                                                                                                                                                                                          | **Implemented** | Low        | —             | [`src/ui/platform/MaterialHighlight.ts`](../packages/ui/src/ui/platform/MaterialHighlight.ts)                                                                                                              |
| `ViewPoint`                                                                                                                                                                                                                                  | **Implemented** | Low        | —             | [`src/ui/platform/ViewPoint.ts`](../packages/ui/src/ui/platform/ViewPoint.ts)                                                                                                                              |
| `ScaledType`, `HandController`, `SpatialSoundEffect`                                                                                                                                                                                         | **Implemented** | Low        | —             | [`src/ui/platform/`](../packages/ui/src/ui/platform/).                                                                                                                                                     |
| `LengthUnit`                                                                                                                                                                                                                                 | **Implemented** | Low        | —             | [`src/ui/platform/LengthUnit.ts`](../packages/ui/src/ui/platform/LengthUnit.ts).                                                                                                                           |
| `HandControllerHapticType`                                                                                                                                                                                                                   | **Implemented** | Low        | —             | [`src/ui/platform/HandControllerHapticType.ts`](../packages/ui/src/ui/platform/HandControllerHapticType.ts). `coerceToValidRange()` is omitted: its result is `internal`, and PICO applies it on playback. |
| Unit conversions (`Centimeter2Meter`, `convertFromMeters`, `convertToMeters`, `centimeters2Meters`, `meters2Centimeters`)                                                                                                                    | **Implemented** | Low        | —             | [`src/ui/platform/lengthConversions.ts`](../packages/ui/src/ui/platform/lengthConversions.ts). `meters`/`centimeters`/`metersToDp`/`centimetersToDp` depend on `PhysicalLengthConverter`.                  |
| `PhysicalLengthConverter`, `LocalPhysicalLengthConverter`, `ProvidePhysicalLengthConverter`, `toMeters`, `toCentimeters`                                                                                                                     | **Outstanding** | Medium     | ⚠️ HR-1       | Requires `CompositionLocal` / density-aware hook convention.                                                                                                                                               |
| Haptics (`ControllerHapticConfiguration`, `SpatialHandControllerHaptic`, `LocalHandControllerHaptic`, `LocalControllerHapticConfiguration`, `toHandController`)                                                                              | **Outstanding** | Medium     | ⚠️ HR-1       | Imperative haptic playback via CompositionLocal.                                                                                                                                                           |
| Spatial UI Sound Effects (`SpatialAudioEffectConfiguration`, `SpatialAudioEffectPlayer`, `LocalSpatialAudioEffectConfiguration`)                                                                                                             | **Outstanding** | Medium     | ⚠️ HR-1       | Imperative sound effect playback via CompositionLocal.                                                                                                                                                     |
| Container/Stage Managers (`SpatialContainerRecenterManager`/`Listener`, `StageImmersionManager`/`Listener`, `StageUpperLimbRenderModelManager`, `VolumeViewPointManager`/`Listener`, `Local*` providers, `LocalIsMaterialBackgroundEnabled`) | **Outstanding** | High       | ⚠️ HR-1, HR-2 | Listener registration + CompositionLocal access tied to window/stage lifecycle.                                                                                                                            |
| `SpatialLocalsForPreview`                                                                                                                                                                                                                    | **N/A**         | —          | —             | Android Studio Compose `@Preview` helper only.                                                                                                                                                             |

### `com.pico.spatial.ui.platform.ability`

| Feature / API         | Status          | Difficulty | Human Review  | Notes                                                                                                                 |
| --------------------- | --------------- | ---------- | ------------- | --------------------------------------------------------------------------------------------------------------------- |
| `UpperLimbRenderMode` | **Implemented** | Low        | —             | [`src/ui/platform/ability/`](../packages/ui/src/ui/platform/ability/). Only useful once Stage/Immersion is supported. |
| `StageParamsUpdater`  | **Outstanding** | High       | ⚠️ HR-1, HR-2 | Updates runtime Stage parameters (`Stage` container).                                                                 |

### `com.pico.spatial.ui.platform.containers`

| Feature / API                                                                                                                                                              | Status          | Difficulty | Human Review  | Notes                                                                                                      |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | ---------- | ------------- | ---------------------------------------------------------------------------------------------------------- |
| `ColorScale`, `OpenStageResult`, `StageStyle`, `SurroundingsEffect`                                                                                                        | **Implemented** | Low        | —             | [`src/ui/platform/containers/`](../packages/ui/src/ui/platform/containers/). Used by Stage/Container APIs. |
| `SpatialNavigator`, `LocalSpatialNavigator`, `openWindowContainer`, `closeWindowContainer`, `minimizeWindowContainer`, `restoreWindowContainer`, `openStage`, `closeStage` | **Outstanding** | High       | ⚠️ HR-1, HR-2 | Opening/closing additional windows or stages requires multi-surface runtime support.                       |
| `WindowContainerParamsUpdater`, `LocalWindowContainerParamsUpdater`                                                                                                        | **Outstanding** | Medium     | ⚠️ HR-1, HR-2 | Dynamically updates current window size/bounds/resize constraints.                                         |
| `SpatialContainerStateManager`, `SpatialContainerScope`, `WindowContainerScope`, `StageScope`, `UpperLimbRenderModeChangeListener`                                         | **Outstanding** | High       | ⚠️ HR-1, HR-2 | Container lifecycle/state scopes tied to `MainApplication` container declarations.                         |

### `com.pico.spatial.ui.platform.resize`

| Feature / API                                                                                | Status          | Difficulty | Human Review | Notes                                                                |
| -------------------------------------------------------------------------------------------- | --------------- | ---------- | ------------ | -------------------------------------------------------------------- |
| `CaptionBarType`, `ContainerResizeRestriction`, `ContainerResizeType`, `VolumeBasePanelType` | **Implemented** | Low        | —            | [`src/ui/platform/resize/`](../packages/ui/src/ui/platform/resize/). |
| `ExpandableView`, `ExpandableViewState`, `rememberExpandableViewState`                       | **Outstanding** | Medium     | ⚠️ HR-3      | Stateful Compose container for expandable spatial panels.            |
| `WindowContainerConstraintsScope`, `SpatialContainerUtils`                                   | **Outstanding** | Medium     | ⚠️ HR-2      | Window sizing constraints and utility helpers.                       |

### `com.pico.spatial.ui.platform.stub` & `com.pico.spatial.ui.platform.stub.delegate`

| Feature / API                                                               | Status          | Difficulty | Human Review | Notes                                                                                                                                          |
| --------------------------------------------------------------------------- | --------------- | ---------- | ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `SpatialLaunchActivity`                                                     | **Implemented** | —          | —            | Subclassed internally by [`PicoSpatialActivity`](../packages/runtime/android/src/main/java/expo/modules/pico6/runtime/PicoSpatialActivity.kt). |
| `SpatialStubActivity`, `SpatialActivityDelegate`, `spatialActivityDelegate` | **Outstanding** | High       | ⚠️ HR-2      | Needed only if supporting custom Android activities or multi-activity container hosts.                                                         |

---

## 2. `com.pico.spatial.ui:foundation`

### `com.pico.spatial.ui.foundation.annotation`

| Feature / API              | Status  | Difficulty | Human Review | Notes                               |
| -------------------------- | ------- | ---------- | ------------ | ----------------------------------- |
| `ExperimentalSpatialUIApi` | **N/A** | —          | —            | Kotlin `@RequiresOptIn` annotation. |

### `com.pico.spatial.ui.foundation.content`

| Feature / API                                                                                                                                 | Status          | Difficulty | Human Review  | Notes                                                                                                                                                            |
| --------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | ---------- | ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SpatialModelView`, `Model`, `SpatialModelScope`, `LoadedModel`, `ModelLoadingState`, `Resizability`, `SpatialAnimationPlayer`                | **Implemented** | —          | —             | Exported in [`packages/ui/src/ui/foundation/content/`](../packages/ui/src/ui/foundation/content/). `SpatialModelScope` only defines `Model`, handled implicitly. |
| `Source`                                                                                                                                      | **Partial**     | Medium     | —             | `Source.assets` / `Source.uri` implemented; `Source.bundle` omitted because `AssetBundle` is not wrapped yet.                                                    |
| `ViewPoint.orientation`                                                                                                                       | **Implemented** | Low        | —             | [`src/ui/foundation/content/orientation.ts`](../packages/ui/src/ui/foundation/content/orientation.ts).                                                           |
| `SpatialView`, `SpatialViewAttachments`, `AttachmentPanelBuilder`, `AttachmentPanelStyle`, `attachmentPanelComponent`, `content`, `panelSize` | **Outstanding** | Very High  | ⚠️ HR-8       | Hosts an arbitrary ECS 3D scene (`initial`/`update`) with embedded Compose/RN `AttachmentPanel`s.                                                                |
| `Entity.loadFrom`, `PhysicallyBasedMaterial.setBaseColor`, `Color.toColor4`                                                                   | **Outstanding** | Medium     | ⚠️ HR-6, HR-8 | Depends on `Entity`/`PhysicallyBasedMaterial` (`core.ecs`) and Compose `Color` mapping.                                                                          |
| `SpatialAccessibilityActionsScope`, `setAccessibilityActions`, `clearAccessibilityActions`                                                    | **Outstanding** | Medium     | ⚠️ HR-8       | `@MainThread` accessibility actions on ECS `Entity` instances.                                                                                                   |

### `com.pico.spatial.ui.foundation.customscoll`

| Feature / API                                            | Status          | Difficulty | Human Review | Notes                                                                              |
| -------------------------------------------------------- | --------------- | ---------- | ------------ | ---------------------------------------------------------------------------------- |
| `SpatialFlingParams`, `SpatialSpringParams`              | **Implemented** | Low        | —            | [`src/ui/foundation/customscoll/`](../packages/ui/src/ui/foundation/customscoll/). |
| `SpatialScrollBehavior`, `rememberSpatialScrollBehavior` | **Outstanding** | Medium     | ⚠️ HR-3      | Stateful Compose scroll behavior; needs integration with `@expo/ui` scroll views.  |

### `com.pico.spatial.ui.foundation.dsl`

| Feature / API                                                                                                                                                                                                                         | Status          | Difficulty | Human Review  | Notes                                                                                                                                                                                                                      |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | ---------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `launch`, `SpatialAppScope`, `DefaultWindowContainer`                                                                                                                                                                                 | **Partial**     | —          | ⚠️ HR-2       | Used internally in [`PicoSpatialHost.kt`](../packages/runtime/android/src/main/java/expo/modules/pico6/runtime/PicoSpatialHost.kt); only `defaultWindowSize` and `materialBackground` are configurable via plugin options. |
| `WindowContainer`, `DefaultStage`, `Stage`, `Immersion`, `ContainerProperties`, `ContainerProxy`, `Form`, `Placement`, `PlacementContext`, `Brightness`, `SurroundingsEffect`, `VolumeAlignment`, `WindowContainerSize`, `WorldScale` | **Outstanding** | Very High  | ⚠️ HR-2       | Declaring stages, volumes, and multiple window containers in Expo apps requires a runtime DSL/config architecture.                                                                                                         |
| `registerComponent`, `unregisterComponent`, `registerSystem`, `unregisterSystem`                                                                                                                                                      | **Outstanding** | Very High  | ⚠️ HR-8, HR-9 | Registers custom ECS `Component` and `System` classes at app startup.                                                                                                                                                      |

### `com.pico.spatial.ui.foundation.effect3d`

| Feature / API                                   | Status          | Difficulty | Human Review | Notes                                                                                              |
| ----------------------------------------------- | --------------- | ---------- | ------------ | -------------------------------------------------------------------------------------------------- |
| `rotate3D` (value overload)                     | **Implemented** | —          | —            | [`src/ui/foundation/effect3d/rotate3D.ts`](../packages/ui/src/ui/foundation/effect3d/rotate3D.ts). |
| `scale3D` (uniform & per-axis value overloads)  | **Implemented** | —          | —            | [`src/ui/foundation/effect3d/scale3D.ts`](../packages/ui/src/ui/foundation/effect3d/scale3D.ts).   |
| `rotate3D { ... }`, `scale3D { ... }` (lambdas) | **N/A**         | —          | —            | Explicitly unsupported in `ApiDesign.md` (modifiers cross the bridge as plain data).               |

### `com.pico.spatial.ui.foundation.geometry`

| Feature / API                                                                | Status          | Difficulty | Human Review | Notes                                                                                                |
| ---------------------------------------------------------------------------- | --------------- | ---------- | ------------ | ---------------------------------------------------------------------------------------------------- |
| `DpOffset3D`, `NormalizedPoint3D`, `Rotation3D`, `RotationAxis3D` (+ `Rect`) | **Implemented** | —          | —            | Exported in [`packages/ui/src/ui/foundation/geometry/`](../packages/ui/src/ui/foundation/geometry/). |
| `AxisRanges`, `IntOffset3D`, `Scale3D`                                       | **Implemented** | Low        | —            | [`src/ui/foundation/geometry/`](../packages/ui/src/ui/foundation/geometry/).                         |
| `toIntOffset3D`, `toOffset3D`, `toRotationAxis3D`, `toVector3`               | **Outstanding** | Low        | ⚠️ HR-7      | `toIntOffset3D`/`toOffset3D` need density; `toVector3`/`toRotationAxis3D` depend on `Vector3`.       |

### `com.pico.spatial.ui.foundation.gesture` & `com.pico.spatial.ui.foundation.gesture.data`

| Feature / API                                                                                                                                                                  | Status          | Difficulty | Human Review  | Notes                                                                                                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------- | ---------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SpatialPointerInfo`, `TargetEntity`, `SpatialTapValue`, `SpatialDragValue`, `SpatialRotateValue`, `SpatialScaleValue`, `SpatialTransformValue`                                | **Outstanding** | Medium     | ⚠️ HR-4, HR-8 | Only gesture detectors use them, and all of them refer to an ECS `Entity`.                                                                                                                |
| `InputDevicePose`, `InteractionKind`                                                                                                                                           | **Implemented** | Low        | —             | [`src/ui/foundation/gesture/data/`](../packages/ui/src/ui/foundation/gesture/data/). `Offset3D` exposes Kotlin's operator methods (`plus`, `minus`, `times`, `div`, `rem`, `unaryMinus`). |
| `detectSpatialTapGesture`, `detectSpatialDragGesture`, `detectSpatialRotateGesture`, `detectSpatialScaleGesture`, `detectSpatialTransformGesture`, `detectSpatialPointerEvent` | **Outstanding** | High       | ⚠️ HR-4       | `PointerInputScope` suspend extensions used inside `Modifier.pointerInput`. Needs a new event/modifier pattern.                                                                           |
| `detectTapGestures`, `detectDragGestures`, `detectDragGesturesAfterLongPress`, `detectHorizontalDragGestures`, `detectVerticalDragGestures`                                    | **Outstanding** | High       | ⚠️ HR-4       | Spatial-aware replacements for standard Compose pointer gestures.                                                                                                                         |

### `com.pico.spatial.ui.foundation.haptic`

| Feature / API                       | Status      | Difficulty | Human Review | Notes                                                                                                                                                                                               |
| ----------------------------------- | ----------- | ---------- | ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Modifier.controllerHapticFeedback` | **Partial** | Low        | ⚠️ HR-3      | [`src/ui/foundation/haptic/`](../packages/ui/src/ui/foundation/haptic/). Missing: `interactionSource`, which can't cross the bridge. Follow up: decide whether to support it with a `SharedObject`. |

### `com.pico.spatial.ui.foundation.hover`

| Feature / API                                                                                                                                                                       | Status          | Difficulty | Human Review  | Notes                                                                                     |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | ---------- | ------------- | ----------------------------------------------------------------------------------------- |
| `disableSpatialHoverEffect`                                                                                                                                                         | **Implemented** | Low        | —             | [`src/ui/foundation/hover/`](../packages/ui/src/ui/foundation/hover/).                    |
| `spring`, `tween`, `SpatialHoverAnimation`                                                                                                                                          | **Outstanding** | Medium     | ⚠️ HR-4       | Only usable inside the `spatialHoverEffect { ... }` DSL.                                  |
| `CubicBezier`, `LinearEasing`, `toCubicBezier`                                                                                                                                      | **Implemented** | Low        | —             | [`src/ui/foundation/hover/`](../packages/ui/src/ui/foundation/hover/).                    |
| `spatialHoverEffect`, `spatialHoverEffectGroup`, `SpatialHoverEffectScope`, `SpatialHoverEffectRootScope`, `SpatialHoverEffectGroup`, `SpatialHoverEffectContext`, `RectangleShape` | **Outstanding** | High       | ⚠️ HR-4, HR-6 | DSL-based hover effect modifiers with animation specs and Compose `Shape`/`Color` inputs. |

### `com.pico.spatial.ui.foundation.layout`

| Feature / API                                                                          | Status          | Difficulty | Human Review | Notes                                                                                                                                                                                                         |
| -------------------------------------------------------------------------------------- | --------------- | ---------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `offset`                                                                               | **Implemented** | —          | —            | [`src/ui/foundation/layout/offset.ts`](../packages/ui/src/ui/foundation/layout/offset.ts). SDK `6.3.4` only defines `Modifier.offset(z: Dp)`.                                                                 |
| `IntSize3D`                                                                            | **Implemented** | Low        | —            | [`src/ui/foundation/layout/IntSize3D.ts`](../packages/ui/src/ui/foundation/layout/IntSize3D.ts).                                                                                                              |
| `DepthAlignment`                                                                       | **Partial**     | Low        | ⚠️ HR-4      | [`src/ui/foundation/layout/`](../packages/ui/src/ui/foundation/layout/). **Follow-up:** custom `DepthAlignment` implementations aren't supported, as `depthOffset` is a function that can't cross the bridge. |
| `depth`, `depthIn`, `requiredDepth`, `requiredDepthIn`, `padding3D`, `alignDepth`      | **Implemented** | Low        | —            | [`src/ui/foundation/layout/`](../packages/ui/src/ui/foundation/layout/).                                                                                                                                      |
| `Box3D`, `Box3DScope`                                                                  | **Outstanding** | Medium     | —            | 3D layout container composable (`requireNativeView`); `Box3DScope` adds `matchParentSize()` and `align(Alignment)`.                                                                                           |
| `layout3D`, `zOffset { ... }`, `LayoutCoordinates.depth`, `LayoutCoordinates.sizeIn3D` | **Outstanding** | High       | ⚠️ HR-4      | Lambda-based measure/offset modifiers and Compose `LayoutCoordinates` reads cannot cross bridge directly.                                                                                                     |

### `com.pico.spatial.ui.foundation.material`

| Feature / API                 | Status          | Difficulty | Human Review | Notes                                                                                                                  |
| ----------------------------- | --------------- | ---------- | ------------ | ---------------------------------------------------------------------------------------------------------------------- |
| `Modifier.backgroundMaterial` | **Implemented** | —          | —            | [`src/ui/foundation/material/backgroundMaterial.ts`](../packages/ui/src/ui/foundation/material/backgroundMaterial.ts). |

### `com.pico.spatial.ui.foundation.vibrant`

| Feature / API                                                                                                                | Status          | Difficulty | Human Review  | Notes                                                                                                          |
| ---------------------------------------------------------------------------------------------------------------------------- | --------------- | ---------- | ------------- | -------------------------------------------------------------------------------------------------------------- |
| `Vibrant`, `vibrantEffect`                                                                                                   | **Implemented** | Low        | —             | [`src/ui/foundation/vibrant/`](../packages/ui/src/ui/foundation/vibrant/). `Vibrant` has 12 values in `6.3.4`. |
| `withVibrant`, `obtainVibrant`, `containsVibrant`, `takeOrElse`, `animateColorVibrantAsState`, `observeCurrentVibrantEffect` | **Outstanding** | Medium     | ⚠️ HR-1, HR-6 | Extensions on Compose `Color` and reactive `@Composable` state helpers.                                        |

### `com.pico.spatial.ui.foundation.window`

| Feature / API                                    | Status          | Difficulty | Human Review  | Notes                                                                        |
| ------------------------------------------------ | --------------- | ---------- | ------------- | ---------------------------------------------------------------------------- |
| `AugmentContentAlignment`, `WindowSizeBehaviors` | **Implemented** | Low        | —             | [`src/ui/foundation/window/`](../packages/ui/src/ui/foundation/window/).     |
| `Augment`, `WindowParamsModifier`                | **Outstanding** | High       | ⚠️ HR-2, HR-4 | Window-attached ornament/augment composable and window-level param modifier. |

---

## 3. `com.pico.spatial.ui:design`

### `com.pico.spatial.ui.design`

| Feature / API                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Status          | Difficulty    | Human Review        | Notes                                                                                                                                                                             |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | ------------- | ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PicoTheme`, `ColorScheme`, `Typography`, `defaultColorScheme`, `systemColorScheme`, `vibrantColorScheme`, `LocalContentColor`, `LocalDisableAlpha`, `LocalTextStyle`, `ProvideTextStyle`, `PicoIndication`, `SpatialUIProvider`                                                                                                                                                                                                                                                                                                                                    | **Partial**     | Medium        | ⚠️ HR-1, HR-5, HR-6 | `PicoTheme` is applied internally in `PicoSpatialHost.kt` with defaults; not yet customizable from JS.                                                                            |
| **Core Controls Overlapping `@expo/ui`**: `Button`, `IconButton`, `ToggleButton`, `ToggleIconButton`, `Text`, `Icon`, `Link`, `Checkbox`, `TriStateCheckbox`, `Switch`, `Slider`, `SegmentSlider`, `SymbolSlider`, `Divider`, `HorizontalDivider`, `VerticalDivider`, `ListItem`, `TextField`, `TextArea`, `SearchField`, `Chip`, `ButtonChip`, `ToggleableChip`, `RemovableChip`, `Badge`, `DotBadge`, `NumberBadge`, `CircularProgressIndicator`, `SymbolicCircularProgressIndicator`, `LinearProgressIndicator` (plus `*Colors`, `*Defaults`, `*Size`, `Option`) | **Outstanding** | Medium (each) | ⚠️ HR-5, HR-6       | Large surface (~30 components + ~40 defaults/colors types). Needs a policy decision on overlap with `@expo/ui/jetpack-compose` and Compose `Color`/`TextStyle`/`Painter` mapping. |
| **PICO-Specific Controls**: `TitleBar`, `SideNavigation` / `SideNavigationItem` / `SideNavigationSection`, `SegmentControl` / `SegmentItem`, `Stepper`, `NumberField`, `PageControl` / `ProgressPageControl`                                                                                                                                                                                                                                                                                                                                                        | **Outstanding** | Medium        | ⚠️ HR-5, HR-6       | Distinct PICO spatial design components; straightforward `requireNativeView` + slot pattern once `HR-6` is settled.                                                               |
| **Stateful Pickers & Scroll Indicators**: `DatePicker` (`rememberDatePickerState`), `DateRangePicker` (`rememberDateRangePickerState`), `Timepicker`, `WheelPicker` (`rememberWheelState`), `ScrollIndicator` (`rememberScrollIndicatorState`)                                                                                                                                                                                                                                                                                                                      | **Outstanding** | Medium–High   | ⚠️ HR-3, HR-5, HR-6 | Require Compose state-holder convention (`HR-3`) and Compose styling types (`HR-6`).                                                                                              |

### `com.pico.spatial.ui.design.arrangement`

| Feature / API               | Status          | Difficulty | Human Review | Notes                                                             |
| --------------------------- | --------------- | ---------- | ------------ | ----------------------------------------------------------------- |
| `Arrangement.fixedSpacedBy` | **Outstanding** | Low        | ⚠️ HR-6      | Depends on how `@expo/ui` represents Compose `Arrangement` props. |

### `com.pico.spatial.ui.design.calendar`

| Feature / API        | Status          | Difficulty | Human Review | Notes                                                                |
| -------------------- | --------------- | ---------- | ------------ | -------------------------------------------------------------------- |
| `formatWithSkeleton` | **Implemented** | Low        | —            | [`src/ui/design/calendar/`](../packages/ui/src/ui/design/calendar/). |

### `com.pico.spatial.ui.design.menu`

| Feature / API                                                                                                                                                                 | Status          | Difficulty | Human Review  | Notes                                                                                           |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | ---------- | ------------- | ----------------------------------------------------------------------------------------------- |
| `Menu`, `SubMenu`, `MenuItem`, `BasicMenuItem`, `rememberMenuPositionProvider`, `rememberSubMenuPositionProvider`, `MenuItemColors`, `MenuItemDefaults`, `MenuItemTextStyles` | **Outstanding** | Medium     | ⚠️ HR-5, HR-6 | Multi-slot popup menu; follows `SpatialPopup` + `rememberSpatialPopupPositionProvider` pattern. |

### `com.pico.spatial.ui.design.stereoImage`

| Feature / API                 | Status          | Difficulty | Human Review | Notes                                                                                                                                                                                                                    |
| ----------------------------- | --------------- | ---------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `DeviceCrop`, `TextureLayout` | **Implemented** | —          | —            | [`packages/ui/src/ui/design/stereoImage/`](../packages/ui/src/ui/design/stereoImage/).                                                                                                                                   |
| `StereoImage`                 | **Partial**     | —          | —            | [`src/ui/design/stereoImage/StereoImage.tsx`](../packages/ui/src/ui/design/stereoImage/StereoImage.tsx). `assetUri` overloads implemented (with `file://` + `onError`); `ImageBitmap` overloads omitted per `README.md`. |

### `com.pico.spatial.ui.design.text`

| Feature / API                                                      | Status          | Difficulty | Human Review  | Notes                                                        |
| ------------------------------------------------------------------ | --------------- | ---------- | ------------- | ------------------------------------------------------------ |
| `TextFieldFeedBackOptionAction`, `TextSelectionAndToolbarProvider` | **Outstanding** | Medium     | ⚠️ HR-1, HR-5 | Custom text selection toolbar provider for PICO text fields. |

### `com.pico.spatial.ui.design.tokens`

| Feature / API                                  | Status          | Difficulty | Human Review | Notes                                                             |
| ---------------------------------------------- | --------------- | ---------- | ------------ | ----------------------------------------------------------------- |
| `MotionTokens`, `SpringEasingArgs`, `toSpring` | **Outstanding** | Low        | —            | Motion token constants; useful once animations/hover are wrapped. |

### `com.pico.spatial.ui.design.windows`

| Feature / API                                                                                                                     | Status          | Difficulty | Human Review  | Notes                                                                                                                     |
| --------------------------------------------------------------------------------------------------------------------------------- | --------------- | ---------- | ------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `Subwindow`, `SubwindowPlacement`                                                                                                 | **Implemented** | —          | —             | [`src/ui/design/windows/Subwindow.tsx`](../packages/ui/src/ui/design/windows/Subwindow.tsx)                               |
| `Toolbar`, `ToolbarDefaults`, `ToolbarSegmentConfiguration`                                                                       | **Implemented** | —          | —             | [`src/ui/design/windows/Toolbar.tsx`](../packages/ui/src/ui/design/windows/Toolbar.tsx)                                   |
| `SpatialPopup`, `rememberSpatialPopupPositionProvider`                                                                            | **Implemented** | —          | —             | [`src/ui/design/windows/SpatialPopup.tsx`](../packages/ui/src/ui/design/windows/SpatialPopup.tsx).                        |
| `TabBar` (`TabBar.Item` for `TabBarScope.item`)                                                                                   | **Implemented** | —          | —             | [`src/ui/design/windows/TabBar.tsx`](../packages/ui/src/ui/design/windows/TabBar.tsx). `TabBarDefaults` not yet exported. |
| `SpatialPopupDefaults`                                                                                                            | **N/A**         | —          | —             | All of its members are `internal` in `6.3.4`.                                                                             |
| `TabBarDefaults`                                                                                                                  | **Outstanding** | Low        | —             | Constant defaults objects; follow `ToolbarDefaults` pattern.                                                              |
| `AlertDialog`, `BasicAlertDialog`, `DatePickerDialog`, `DatePickerDialogDefaults`                                                 | **Outstanding** | Medium     | ⚠️ HR-3, HR-5 | Spatial dialogs; `DatePickerDialog` also depends on `DatePickerState`.                                                    |
| `Sheet`, `BasicSheet`, `HeadImageSheet`                                                                                           | **Outstanding** | Medium     | ⚠️ HR-6       | Multi-slot spatial sheets; fits `SlotContent` pattern well.                                                               |
| `CoachmarkBox`, `SimpleCoachmark`, `RichCoachmark`, `ImageCoachmark`, `CoachmarkDefaults`, `CoachmarkDirection`, `CoachmarkScope` | **Outstanding** | Medium     | ⚠️ HR-6       | Guided spatial tooltips with anchor/direction; fits `SlotContent` + enum pattern.                                         |
| `SnackbarHost`, `SnackbarHostState`, `LocalSnackbarHostState`, `SnackbarAction`, `SnackbarDuration`, `SnackbarResult`             | **Outstanding** | Medium     | ⚠️ HR-1, HR-3 | Imperative `suspend fun showSnackbar(...)` via CompositionLocal state holder.                                             |

### `com.pico.spatial.ui.design.windows.popup`

| Feature / API                              | Status          | Difficulty | Human Review | Notes                                                                                      |
| ------------------------------------------ | --------------- | ---------- | ------------ | ------------------------------------------------------------------------------------------ |
| `HorizontalPlacement`, `VerticalPlacement` | **Implemented** | —          | —            | [`packages/ui/src/ui/design/windows/popup/`](../packages/ui/src/ui/design/windows/popup/). |

---

## 4. `com.pico.spatial.foundation:foundation`

### `com.pico.spatial.core.math`

| Feature / API                                                                                                                      | Status          | Difficulty | Human Review | Notes                                                                                                                                                      |
| ---------------------------------------------------------------------------------------------------------------------------------- | --------------- | ---------- | ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Quat`                                                                                                                             | **Partial**     | Low–Medium | ⚠️ HR-7      | [`src/core/math/Quat.ts`](../packages/ui/src/core/math/Quat.ts) has values + `identity` only; missing operators, interpolation (`slerp`), and conversions. |
| `Vector2`, `Vector3`, `Vector4`, `Int3`, `Bool3`, `Color3`, `Color4`, `EulerAngles`, `Matrix3`, `Matrix4`, `Rotation`, `Transform` | **Outstanding** | Medium     | ⚠️ HR-7      | Core 3D math primitives. Decide native-forwarding vs pure TS and operator naming before implementing all 12 types.                                         |

### `com.pico.spatial.core.platform`

| Feature / API  | Status          | Difficulty | Human Review | Notes                                                                                    |
| -------------- | --------------- | ---------- | ------------ | ---------------------------------------------------------------------------------------- |
| `SpatialBuild` | **Implemented** | Low        | —            | [`src/core/platform/SpatialBuild.ts`](../packages/ui/src/core/platform/SpatialBuild.ts). |

### `com.pico.spatial.core.annotation`, `com.pico.spatial.foundation.annotation`, `com.pico.spatial.core.json.annotations`, `com.pico.spatial.core.json.api`

| Feature / API                                                                         | Status  | Difficulty | Human Review | Notes                                                             |
| ------------------------------------------------------------------------------------- | ------- | ---------- | ------------ | ----------------------------------------------------------------- |
| `RequiredFullSpace`, `ExperimentalFoundationApi`                                      | **N/A** | —          | —            | Kotlin annotations.                                               |
| `JsonField`, `JsonType`, `Deserializer`, `JsonContract`, `JsonModel`, `JsonNameStyle` | **N/A** | —          | —            | Internal Kotlin JSON serialization infrastructure for SDK models. |

---

## 5. `com.pico.spatial.core:core`

> **Note:** Nearly all of `com.pico.spatial.core:core` is the 3D Entity-Component-System (ECS) engine used inside `SpatialView` or `Stage`. Implementing it cleanly requires resolving **HR-8** (ECS architecture & resource disposal), **HR-9** (per-frame callbacks), and **HR-10** (package split).

### `com.pico.spatial.audio`

| Feature / API                | Status          | Difficulty | Human Review | Notes                                                                 |
| ---------------------------- | --------------- | ---------- | ------------ | --------------------------------------------------------------------- |
| `SpatialAudioTrackExtension` | **Outstanding** | High       | ⚠️ HR-11     | Extends Android `AudioTrack` with spatialization; no JS `AudioTrack`. |

### `com.pico.spatial.core.annotation`

| Feature / API            | Status  | Difficulty | Human Review | Notes              |
| ------------------------ | ------- | ---------- | ------------ | ------------------ |
| `ExperimentalSpatialApi` | **N/A** | —          | —            | Kotlin annotation. |

### `com.pico.spatial.core.container`

| Feature / API                                                                                                                                                                                          | Status          | Difficulty | Human Review  | Notes                                                                |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------- | ---------- | ------------- | -------------------------------------------------------------------- |
| `SpaceState`, `SpatialContainerType`, `SpatialContainerState`, `SpatialContainerStateEvent`                                                                                                            | **Implemented** | Low        | —             | [`src/core/container/`](../packages/ui/src/core/container/).         |
| `SpatialContainer`, `SpatialContainerStateObservable`, `SpatialContainerStateObserver`, `SpatialContainerStateOwner`, `enforceFullSpace`, `enforceSelfFullSpace`, `getSpaceState`, `getSelfSpaceState` | **Outstanding** | High       | ⚠️ HR-1, HR-2 | Full-space / home-space transitions and container state observation. |
| `SpatialViewContent`, `SpatialViewEntityCollection`, `SpatialViewEntityManager`, `SpatialViewEventManager`                                                                                             | **Outstanding** | Very High  | ⚠️ HR-8       | Core backing APIs for `SpatialView`.                                 |

### `com.pico.spatial.core.coordinate`

| Feature / API                     | Status          | Difficulty | Human Review  | Notes                                                                 |
| --------------------------------- | --------------- | ---------- | ------------- | --------------------------------------------------------------------- |
| `SpatialCoordinateSpaceConverter` | **Outstanding** | Medium     | ⚠️ HR-7, HR-8 | Converts positions/poses between view, entity, and world coordinates. |

### `com.pico.spatial.core.ecs`

| Feature / API                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Status          | Difficulty     | Human Review   | Notes                                                                                         |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | -------------- | -------------- | --------------------------------------------------------------------------------------------- |
| Core ECS Runtime (`Entity`, `ModelEntity`, `AnchorEntity`, `Component`, `Scene`, `EntityQueryCondition`, `BoundingBox`, `SpatialCoordinateSpace`, `ViewCoordinateSpace`, `Axis`, `LoadType`, `ModelFormat`)                                                                                                                                                                                                                                                                                    | **Outstanding** | Very High      | ⚠️ HR-8        | Foundation of the entire 3D scene graph (`SharedObject` vs declarative JSX).                  |
| Custom Systems & Update Loop (`System`, `SceneUpdateContext`, `ExtraComponentDataSyncer`, `EventSource`)                                                                                                                                                                                                                                                                                                                                                                                       | **Outstanding** | Very High      | ⚠️ HR-8, HR-9  | Runs on native render loop; cannot invoke JS synchronously per frame.                         |
| Transform, Hierarchy & Visibility (`TransformComponent`, `OpacityControllerComponent`, `SortAsUIElementComponent`, `DrawOrderGroup`, `DrawOrderGroupComponent`, `LookAtComponent`, `LookAtForwardDirection`, `LookAtTargetType`)                                                                                                                                                                                                                                                               | **Outstanding** | High           | ⚠️ HR-8        | Standard scene components; straightforward once `HR-8` defines component API.                 |
| Models, BlendShapes, Skeletons & Gaussian Splatting (`ModelComponent`, `BlendShapeControllerComponent`, `SkeletonPoseComponent`, `GaussianSplattingComponent`)                                                                                                                                                                                                                                                                                                                                 | **Outstanding** | High           | ⚠️ HR-8        | Rendering & skeletal deformation components.                                                  |
| Lighting & Shadows (`DirectionalLightComponent`, `PointLightComponent`, `SpotLightComponent`, `DynamicShadowComponent`, `GroundShadowComponent`, `ImageBasedLightComponent`, `ImageBasedLightReceiverComponent`, `ImageBasedLightSource`, `EnvironmentLightingSettingsComponent`, `StageEnvironmentLightingComponent`, `PostProcessingConfig`, `AntiAliasingMode`)                                                                                                                             | **Outstanding** | High           | ⚠️ HR-8        | Scene lighting, IBL, shadows, and post-processing configuration.                              |
| Physics & Collisions (`PhysicsWorldComponent`, `RigidBodyComponent`, `CollisionComponent`, `PhysicsForceComponent`, `PhysicsVelocityComponent`)                                                                                                                                                                                                                                                                                                                                                | **Outstanding** | High           | ⚠️ HR-8        | Rigid-body simulation and collision components (pairs with `ecs.simulation`).                 |
| Interaction, Hover & Accessibility (`InteractableComponent`, `HoverEffectComponent`, `AccessibilityComponent`)                                                                                                                                                                                                                                                                                                                                                                                 | **Outstanding** | High           | ⚠️ HR-8        | Makes 3D entities respond to spatial gestures, hover, and accessibility.                      |
| UI Attachments (`AttachmentPanelComponent`)                                                                                                                                                                                                                                                                                                                                                                                                                                                    | **Outstanding** | Very High      | ⚠️ HR-8        | Renders a Compose / React Native surface inside a 3D entity.                                  |
| Anchors, Portals, Particles, Audio, Video, Capture (`AnchorComponent`, `PortalComponent`, `PortalWorldComponent`, `PortalCrossableComponent`, `ParticleComponent`, `AmbientAudioComponent`, `ChannelAudioComponent`, `ObjectAudioComponent`, `AudioMixerGroupsComponent`, `AudioResourceLibraryComponent`, `AnimationResourceLibraryComponent`, `VideoComponent`, `VideoPlayerComponent`, `SceneCaptureComponent`, `SceneCaptureMode`, `SceneCaptureFilterMode`, `SceneCaptureCameraPoseMode`) | **Outstanding** | High–Very High | ⚠️ HR-8, HR-11 | Subsystem components; each pairs with its dedicated `com.pico.spatial.core.ecs.*` subpackage. |

### `com.pico.spatial.core.ecs.anchor`

| Feature / API  | Status          | Difficulty | Human Review   | Notes                                                           |
| -------------- | --------------- | ---------- | -------------- | --------------------------------------------------------------- |
| `AnchorTarget` | **Outstanding** | Medium     | ⚠️ HR-8, HR-10 | Links `AnchorEntity` to plane/world/head/hand tracking targets. |

### `com.pico.spatial.core.ecs.animation`

| Feature / API                                                                                                                                                               | Status          | Difficulty | Human Review | Notes                                                                                       |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | ---------- | ------------ | ------------------------------------------------------------------------------------------- |
| `AnimationPlayConfig`, `AnimationTransitionMode`                                                                                                                            | **Implemented** | —          | —            | [`packages/ui/src/core/ecs/animation/`](../packages/ui/src/core/ecs/animation/)             |
| `AnimationPlaybackController`                                                                                                                                               | **Partial**     | Medium     | ⚠️ HR-8      | Implemented for `SpatialModelView`; `entity` property is omitted until `Entity` is wrapped. |
| `SpatialAnimation`, `TweenAnimation`, `OrbitAnimation`, `EaseType`, `CustomTimingCurve`, `RepeatMode`, `AnimationBindTarget`, `MaterialTarget`, `Skeleton`, `SkeletonJoint` | **Outstanding** | High       | ⚠️ HR-8      | Procedural/skeletal animations and bind targets for ECS entities.                           |

### `com.pico.spatial.core.ecs.audio`

| Feature / API                                                                                                                                                                                                                                              | Status          | Difficulty | Human Review   | Notes                                                                            |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | ---------- | -------------- | -------------------------------------------------------------------------------- |
| `AudioPlayerController`, `AudioResourceConfig`, `AmbientOrientationMode`, `AmbisonicsType`, `AudioChannelLayout`, `AudioChannelLayoutType`, `AudioFormat`, `AudioGroupResourcePlayMode`, `AudioInterpolatorType`, `Directivity`, `DistanceAttenuationMode` | **Outstanding** | High       | ⚠️ HR-8        | Spatial/ambisonic/object audio playback controllers and enums.                   |
| `AudioStreamPlayerController`, `AudioStreamConfig`, `AudioStreamBufferData`, `AudioStreamDataCallback`                                                                                                                                                     | **Outstanding** | Very High  | ⚠️ HR-9, HR-11 | Real-time PCM audio streaming callback; cannot run synchronously over JS bridge. |

### `com.pico.spatial.core.ecs.event`

| Feature / API                                                                                                                                             | Status          | Difficulty | Human Review  | Notes                                                                                    |
| --------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | ---------- | ------------- | ---------------------------------------------------------------------------------------- |
| `Event`, `EventSubscriber`, `AnimationEvents`, `AudioEvents`, `CollisionEvents`, `ComponentEvents`, `EntityEvents`, `SceneEvents`, `TimelinePlayerEvents` | **Outstanding** | High       | ⚠️ HR-8, HR-9 | Scene event bus; `SceneEvents.Update` fires every frame and needs careful bridge design. |

### `com.pico.spatial.core.ecs.light`

| Feature / API                                                              | Status          | Difficulty | Human Review | Notes                                                        |
| -------------------------------------------------------------------------- | --------------- | ---------- | ------------ | ------------------------------------------------------------ |
| `ShadowClippingPlaneType`, `ShadowFaceCullingMode`, `ShadowProjectionType` | **Implemented** | Low        | —            | [`src/core/ecs/light/`](../packages/ui/src/core/ecs/light/). |

### `com.pico.spatial.core.ecs.particle`

| Feature / API                                                                                                                                                                           | Status          | Difficulty | Human Review | Notes                                                                               |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | ---------- | ------------ | ----------------------------------------------------------------------------------- |
| Particle system (`ParticleSimulation`, `ParticleMaterial`, `ParticleEmitterShape`, `ParticleColorGradient`, `ParticleFloatCurve`, `Particle*Property` / `*VaryingProperty`, + 20 enums) | **Outstanding** | High       | ⚠️ HR-8      | Large (~32 types) but mostly structured data/enums attached to `ParticleComponent`. |

### `com.pico.spatial.core.ecs.portal`

| Feature / API                                            | Status          | Difficulty | Human Review | Notes                                                 |
| -------------------------------------------------------- | --------------- | ---------- | ------------ | ----------------------------------------------------- |
| `PortalBackgroundMode`, `PortalPlane`, `PortalPlaneType` | **Outstanding** | Medium     | ⚠️ HR-8      | Portal rendering types paired with `PortalComponent`. |

### `com.pico.spatial.core.ecs.resource`

| Feature / API                                                                                                                                                                                                                                                                                                                                                                                                              | Status          | Difficulty     | Human Review   | Notes                                                                                                                                                                                                 |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | -------------- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AnimationResource`                                                                                                                                                                                                                                                                                                                                                                                                        | **Partial**     | Medium         | ⚠️ HR-8        | [`src/core/ecs/resource/AnimationResource.ts`](../packages/ui/src/core/ecs/resource/AnimationResource.ts) wraps `getName` and `repeat`; missing `group`, `sequence`, `generate`, `toGlobal`, `close`. |
| Base & Bundles (`Resource`, `ResourceLoadingException`, `AssetBundle`)                                                                                                                                                                                                                                                                                                                                                     | **Outstanding** | High           | ⚠️ HR-8        | `AssetBundle` unblocks `Source.bundle` and loading `.bundle` scenes compiled by Spatial Tools.                                                                                                        |
| Meshes & Geometry (`MeshResource`, `MeshModel`, `MeshInstancesResource`, `BoxOption`, `SphereOption`, `CapsuleOption`, `Primitive*Topology`, `PrimitiveType`, `JointInfluence`, `GaussianSplattingResource`)                                                                                                                                                                                                               | **Outstanding** | High           | ⚠️ HR-8        | Procedural/loaded meshes, GPU instancing, and Gaussian splats.                                                                                                                                        |
| Raw Mesh Buffers (`RawMesh`, `RawMeshBufferWriter`, `RawMeshDescriptor`, `RawMeshDescriptorBuilder`, `RawMeshStreamAttribute`, `RawMeshStreamLayout`, `MeshIndexSizeType`, `MeshVertexAttribute`, `MeshVertexAttributeType`)                                                                                                                                                                                               | **Outstanding** | Very High      | ⚠️ HR-8, HR-11 | Binary vertex/index buffer writing; needs `TypedArray` / `ArrayBuffer` bridge guideline.                                                                                                              |
| Materials & Textures (`Material`, `PhysicallyBasedMaterial`, `UnlitMaterial`, `VideoMaterial`, `PortalMaterial`, `ShaderGraphMaterial`, `MaterialConverter`, `MaterialDataConverter`, `MaterialTextureParameter`, `MaterialTextureSampler`, `TextureResource`, `RenderTextureDescriptor`, `SurfaceRenderTexture`, `Texture*`, `Sampler*`, `BlendingMode`, `MaterialCullingMode`, `PolygonFillMode`, `ImageBasedLighting*`) | **Outstanding** | High–Very High | ⚠️ HR-8, HR-11 | PBR/Unlit/Video/ShaderGraph materials and textures; `SurfaceRenderTexture` requires Android `Surface` interop.                                                                                        |
| Physics & Audio Resources (`ShapeResource`, `PhysicsMaterialResource`, `AudioResource`, `AudioAsset`, `AudioGroupResource`, `AudioMixerGroupResource`)                                                                                                                                                                                                                                                                     | **Outstanding** | High           | ⚠️ HR-8        | Collision shapes, physics materials, and audio resources.                                                                                                                                             |

### `com.pico.spatial.core.ecs.simulation`

| Feature / API                                                                                                                                                                                                                                                                                                                                         | Status          | Difficulty  | Human Review | Notes                                                                            |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | ----------- | ------------ | -------------------------------------------------------------------------------- |
| Physics simulation types (`CollisionCastHitMode`, `CollisionCastHitResults`, `CollisionCastResult`, `CollisionContact`, `CollisionDetectionMode`, `CollisionFilter`, `CollisionGroup`, `CollisionInfoDetailLevel`, `CollisionResponseMode`, `KinematicCollisionReportMode`, `MassProperties`, `RigidBodyMode`, `SimulationClock`, `SolverIterations`) | **Outstanding** | Medium–High | ⚠️ HR-8      | Raycasts/shape casts, collision filtering, and rigid-body physics configuration. |

### `com.pico.spatial.core.ecs.timeline`

| Feature / API              | Status          | Difficulty | Human Review | Notes                                                                                        |
| -------------------------- | --------------- | ---------- | ------------ | -------------------------------------------------------------------------------------------- |
| `TimelinePlayerController` | **Outstanding** | Medium     | ⚠️ HR-8      | Playback controller for Spatial Editor timelines (similar to `AnimationPlaybackController`). |

### `com.pico.spatial.core.ecs.video`

| Feature / API                                                                                                                       | Status          | Difficulty | Human Review   | Notes                                                                                           |
| ----------------------------------------------------------------------------------------------------------------------------------- | --------------- | ---------- | -------------- | ----------------------------------------------------------------------------------------------- |
| `DisplayMode`, `VideoDimensionMode`, `VideoTextureSampleMode`, `TextureUsageFlag`, `VideoBlurConfig`, `CypressMediaPlayerErrorCode` | **Implemented** | Low        | —              | [`src/core/ecs/video/`](../packages/ui/src/core/ecs/video/).                                    |
| `CypressMediaPlayer`, `CypressMediaPlayerCallback`                                                                                  | **Outstanding** | High       | ⚠️ HR-8, HR-11 | Native media player for `VideoPlayerComponent` / `VideoMaterial` (DRM/stereo/surface playback). |

### `com.pico.spatial.core.unit`

| Feature / API | Status          | Difficulty | Human Review | Notes                                                            |
| ------------- | --------------- | ---------- | ------------ | ---------------------------------------------------------------- |
| `Size`        | **Implemented** | Low        | —            | [`src/core/unit/Size.ts`](../packages/ui/src/core/unit/Size.ts). |

---

## 6. `com.pico.spatial.sense:sense`

> **Note:** Not currently added to `build.gradle`. Requires **HR-10** (package split, `Flow` subscription pattern, and runtime permission guidelines).

### `com.pico.spatial.sense.base`

| Feature / API                                                                            | Status          | Difficulty | Human Review | Notes                                                              |
| ---------------------------------------------------------------------------------------- | --------------- | ---------- | ------------ | ------------------------------------------------------------------ |
| `Anchor`, `AnchorUpdate`, `AnchorUpdateSubscriber`, `SemanticLabelType`, `TrackingState` | **Outstanding** | Medium     | ⚠️ HR-10     | Base anchor types, semantic labels, and update subscription model. |

### `com.pico.spatial.sense.plane`

| Feature / API                                             | Status          | Difficulty | Human Review | Notes                                                     |
| --------------------------------------------------------- | --------------- | ---------- | ------------ | --------------------------------------------------------- |
| `PlaneAnchor`, `PlaneOrientation`, `PlaneTrackingManager` | **Outstanding** | High       | ⚠️ HR-10     | Real-time detected horizontal/vertical planes & geometry. |

### `com.pico.spatial.sense.mesh`

| Feature / API                       | Status          | Difficulty | Human Review    | Notes                                                                                               |
| ----------------------------------- | --------------- | ---------- | --------------- | --------------------------------------------------------------------------------------------------- |
| `MeshAnchor`, `MeshTrackingManager` | **Outstanding** | Very High  | ⚠️ HR-10, HR-11 | Real-time scene reconstruction meshes with per-vertex semantics; large binary vertex/index buffers. |

### `com.pico.spatial.sense.world`

| Feature / API                                                | Status          | Difficulty | Human Review | Notes                                                       |
| ------------------------------------------------------------ | --------------- | ---------- | ------------ | ----------------------------------------------------------- |
| `WorldAnchor`, `WorldTrackingManager`, `WorldTrackingResult` | **Outstanding** | High       | ⚠️ HR-10     | Persistent spatial anchors (create, persist, load, remove). |

### `com.pico.spatial.sense.keyboard`

| Feature / API                                                               | Status          | Difficulty  | Human Review | Notes                              |
| --------------------------------------------------------------------------- | --------------- | ----------- | ------------ | ---------------------------------- |
| `PICOKeyboardAnchor`, `PICOKeyboardCategory`, `PICOKeyboardTrackingManager` | **Outstanding** | Medium–High | ⚠️ HR-10     | Tracked physical keyboard anchors. |

---

## 7. `com.pico.spatial.tracking:tracking`

> **Note:** Not currently added to `build.gradle`. All providers deliver high-frequency (up to 90Hz) pose streams and require **HR-10** (package split, polling vs throttled event stream vs JSI buffer, and runtime permissions).

### `com.pico.spatial.tracking`

| Feature / API  | Status          | Difficulty | Human Review | Notes                                                |
| -------------- | --------------- | ---------- | ------------ | ---------------------------------------------------- |
| `DataProvider` | **Outstanding** | Medium     | ⚠️ HR-10     | Base lifecycle (`State`) for all tracking providers. |

### `com.pico.spatial.tracking.hmd`

| Feature / API                                       | Status          | Difficulty  | Human Review | Notes                    |
| --------------------------------------------------- | --------------- | ----------- | ------------ | ------------------------ |
| `HMDPose`, `HMDTrackingData`, `HMDTrackingProvider` | **Outstanding** | Medium–High | ⚠️ HR-10     | Head 6DoF pose tracking. |

### `com.pico.spatial.tracking.hand`

| Feature / API                                                                                                       | Status          | Difficulty | Human Review | Notes                                                   |
| ------------------------------------------------------------------------------------------------------------------- | --------------- | ---------- | ------------ | ------------------------------------------------------- |
| `HandTrackingProvider`, `HandTrackingData`, `HandPose`, `HandJoint`, `HandAim`, `AimPose`, `HandPinch`, `PinchPose` | **Outstanding** | High       | ⚠️ HR-10     | 26 joints per hand + aim/pinch poses at high frequency. |

### `com.pico.spatial.tracking.controller`

| Feature / API                                                                                                                           | Status          | Difficulty | Human Review | Notes                                                      |
| --------------------------------------------------------------------------------------------------------------------------------------- | --------------- | ---------- | ------------ | ---------------------------------------------------------- |
| `ControllerTrackingProvider`, `ControllerTrackingData`, `ControllerPose`, `ControllerAction`, `ControllerActionData`, `ThumbstickValue` | **Outstanding** | High       | ⚠️ HR-10     | 6DoF controller poses, buttons, triggers, and thumbsticks. |

### `com.pico.spatial.tracking.eye`

| Feature / API                                       | Status          | Difficulty  | Human Review | Notes                                                      |
| --------------------------------------------------- | --------------- | ----------- | ------------ | ---------------------------------------------------------- |
| `EyePose`, `EyeTrackingData`, `EyeTrackingProvider` | **Outstanding** | Medium–High | ⚠️ HR-10     | Eye gaze pose tracking (requires eye-tracking permission). |

### `com.pico.spatial.tracking.body`

| Feature / API                                                                                                                                                  | Status          | Difficulty | Human Review | Notes                        |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | ---------- | ------------ | ---------------------------- |
| `BodyTrackingProvider`, `BodyTrackingData`, `BodyPose`, `BodyJoint`, `BodyTrackingStartInfo`, `BodyTrackingState`, `BodyTrackingStatus`, `BodyTrackingMessage` | **Outstanding** | High       | ⚠️ HR-10     | Full-body skeleton tracking. |

### `com.pico.spatial.tracking.motion`

| Feature / API                                                                                                                                                                                                                                                                         | Status          | Difficulty | Human Review | Notes                                                                  |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | ---------- | ------------ | ---------------------------------------------------------------------- |
| `MotionTrackingProvider`, `MotionTrackingData`, `MotionTrackingPose`, `MotionTrackingStartInfo`, `MotionTrackerBatteryInfo`, `MotionTrackerBatteryChargingState`, `MotionTrackerConnectionInfo`, `MotionTrackerConnectionState`, `MotionTrackerIdCollection`, `MotionTrackerKeyEvent` | **Outstanding** | High       | ⚠️ HR-10     | External PICO Motion Tracker pucks (poses, battery, connection, keys). |

---

## 8. `com.pico.spatial.ml:securemr` & `com.pico.spatial.ml:readback`

> **Note:** Not currently added to `build.gradle`. SpatialML is PICO's protected camera/VST + on-device ML graph runtime.

### `com.pico.spatial.ml.securemr`

| Feature / API                                                                                                                                                                                                                                                                                                                                                                   | Status          | Difficulty | Human Review    | Notes                                                                                            |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | ---------- | --------------- | ------------------------------------------------------------------------------------------------ |
| `SpatialMLInstance`, `SpatialMLSession`, `Pipeline`, `PipelineArithmeticScope`, `PipelinePackageBundle`, `PipelinePackageManifest`, `PipelinePackagePipeline`, `loadPipelinePackageFromAssets`, `Tensor`, `GlobalTensor`, `PipelineTensor`, `PipelineTensorLocal`, `PipelineTensorPlaceholder`, `PipelineTensorSlice`, `BaseHandle`, `SceneGraphProperty`, `SpatialMLException` | **Outstanding** | Very High  | ⚠️ HR-10, HR-11 | Protected graph-based ML runtime with Kotlin DSL (`PipelineArithmeticScope`) and tensor handles. |

### `com.pico.spatial.ml.readback`

| Feature / API                                                                                                                 | Status          | Difficulty | Human Review    | Notes                                                                                 |
| ----------------------------------------------------------------------------------------------------------------------------- | --------------- | ---------- | --------------- | ------------------------------------------------------------------------------------- |
| `TensorContent`, `readbackContent`, `readbackContentSuspend`, `readbackAsTextureResource`, `readbackAsTextureResourceSuspend` | **Outstanding** | High       | ⚠️ HR-10, HR-11 | Reads tensor outputs back to binary buffers (`TypedArray`) or ECS `TextureResource`s. |

---

## AI-Ready Backlog (No New Rules Needed)

These outstanding features follow [`packages/ui/docs/ApiDesign.md`](../packages/ui/docs/ApiDesign.md) as written today and can be implemented immediately without waiting on human review:

1. **3D Layout Modifiers & Container (`com.pico.spatial.ui.foundation.layout`)**
   - `Box3D` and `Box3DScope` (**Medium**)
2. **Missing Constants & Helpers (`ui:design.windows`, `ui:foundation.content`, `foundation`)**
   - `TabBarDefaults` (**Low**)
   - `MotionTokens`, `SpringEasingArgs` (`com.pico.spatial.ui.design.tokens`) (**Low**)
