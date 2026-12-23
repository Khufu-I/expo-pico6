# Technical Design Document: expo-pico6

## 1. Overview & Scope

`expo-pico6` is a standalone Expo module and Config Plugin that extends React Native and `@expo/ui` to render native PICO OS 6 Spatial UI 3D interfaces and execute dynamically loaded JS/JSX UI bundles inside Hermes at runtime.

**Target Platform:** PICO OS 6 only, targeting PICO Spatial SDK BOM 6.3.4, Expo SDK 58 and React Native 0.88.2 (bundled Hermes 260318099.0.5).

**In Scope:**

- Zero-manual-edit `expo prebuild` via an Expo Config Plugin.
- 1:1 TypeScript-to-Compose bridge over `@expo/ui` for Spatial UI 3D modifiers (`zOffset`, `backgroundMaterial`, `rotate3D`, `scale3D`) and components (`PicoTheme` host, `Subwindow`, `SpatialModelView`, `StereoImage`, `Toolbar`, `SpatialPopup`, `TabBar`).
- On-device dynamic JS/JSX evaluation and hot-swapping inside Hermes, for local development only.

**Out of Scope (Phase 1):** Multi-Stage / multi-ReactSurface orchestration, raw JSI ECS / RawMesh bindings, and SpatialML / perception modules.

## 2. Package Architecture

| Path | Responsibility |
| --- | --- |
| `plugin/src/index.ts` | Expo Config Plugin configuring Gradle repositories/BOM, `AndroidManifest.xml`, `MainActivity`, and `MainApplication` spatial bootstrap. Stops prebuild if a required patch or setting is missing. |
| `android/build.gradle` | Enables Kotlin Compose compiler plugin, links `:expo-ui`, and imports `com.pico.spatial:bom:6.3.4`. |
| `android/.../ExpoPico6Module.kt` | Registers `ExpoUIView` components and unprefixed `ModifierRegistry` spatial modifiers. |
| `android/.../PicoSpatialHost.kt` | Hosts `DefaultWindowContainer` inside `SpatialAppScope`, wraps root in `PicoTheme`, and mounts `ReactHost`'''s `ReactSurface` inside Compose `AndroidView`. |
| `android/.../PicoSpatialActivity.kt` | Extends PICO'''s `SpatialLaunchActivity` and forwards activity events to React Native. |
| `compose-compat-gradle-plugin/` | Rewrites the Material3 calls that PICO'''s Compose fork does not support. |
| `patches/` | Required `patch-package` patches for `@expo/ui` and `expo-modules-core`. |
| `src/components/` & `src/modifiers/` | 1:1 TypeScript wrappers matching PICO Spatial UI signatures. |
| `src/runtime/DynamicBundleHost.tsx` | Hermes `new Function` evaluator, allowlisted `require`, error boundary, and hot-swap controller. |

## 3. Layer 1: Expo Config Plugin (`expo prebuild`)

Running `npx expo prebuild` must yield a buildable PICO OS 6 Android project with no manual edits under `android/`. The app must first copy `patches/`, run `patch-package`, and add `expo-ui` to `expo.autolinking.android.buildFromSource` in `package.json`.

**Gradle Configuration** (`withProjectBuildGradle`, `withAppBuildGradle`, `withGradleProperties`):

- Adds the PICO Maven repository and replaces AndroidX Compose `ui`, `ui-graphics`, `ui-text` and `foundation` with PICO'''s Compose fork 2.2.3 across every module.
- Injects PICO Spatial SDK BOM 6.3.4 and required modules:

```groovy
implementation(platform("com.pico.spatial:bom:6.3.4"))
implementation("com.pico.spatial.core:core")
implementation("com.pico.spatial.ui:platform")
implementation("com.pico.spatial.ui:foundation")
implementation("com.pico.spatial.ui:design")
```

- In `expo-pico6/android/build.gradle`, enables `buildFeatures { compose true }` and links `@expo/ui` using the standard Expo fallback. In practice `@expo/ui` must be built from source, so that it compiles against PICO'''s fork:

```groovy
if (findProject(':expo-ui') != null) {
  implementation project(':expo-ui')
} else {
  implementation 'expo.modules.ui:expo.modules.ui:+'
}
```

- Sets the build architectures (`arm64-v8a` by default).
- Optionally wires an `:editor-asset` Gradle module for apps that compile `.bundle` assets via PICO Spatial Tools.

**Manifest Configuration** (`withAndroidManifest`):

- Adds PICO OS 6 Spatial Mode manifest metadata so the app launches into the spatial shell rather than a flat 2D Android activity.
- Sets the spatial theme and removes the screen orientation lock.

**Spatial Application Bootstrap** (`withMainApplication`, `withMainActivity`):

- Because PICO'''s platform layer manages `WindowContainer` activities and injects spatial CompositionLocals (depth bounds, `LocalPhysicalLengthConverter`, frosted-glass backdrop), `launch(::mainApp)` must run from the Application layer, not a `ReactActivity` subclass.
- `MainApplication` retains React Native'''s `ReactApplication` (`reactHost`) initialization and invokes `launch(::mainApp)`.
- `mainApp` declares a planar `DefaultWindowContainer` wrapped in `PicoTheme`, creating and mounting a `ReactSurface` from `application.reactHost` inside a Compose `AndroidView`.
- `MainActivity` extends `PicoSpatialActivity`, because PICO requires the launch activity to extend `SpatialLaunchActivity`. It forwards lifecycle, back, intent, permission and activity-result events to `reactHost`.

## 4. Layer 2: `@expo/ui` Jetpack Compose Bridge

PICO Spatial UI uses the standard Kotlin Compose compiler and `androidx.compose.ui.Modifier`, integrating directly with `@expo/ui`'''s `ModifierRegistry` and `ExpoUIView` DSL.

### 4.1 Module & Modifier Registration (`ExpoPico6Module.kt`)

- Modifiers are registered in `OnCreate` and unregistered in `OnDestroy`.
- Each `ExpoUIView` pairs an `@OptimizedComposeProps` data class (implementing `ComposeProps`) with a `@Composable` renderer. Views that accept modifiers have a `modifiers: ModifierList` field.

```kotlin
private val MODIFIERS = listOf("zOffset", "backgroundMaterial", "rotate3D", "scale3D")

class ExpoPico6Module : Module() {
  override fun definition() = ModuleDefinition {
    Name("ExpoPico6")

    OnCreate {
      ModifierRegistry.register("zOffset") { map, _, ctx, _ ->
        val record = recordFromMap<ZOffsetRecord>(map, ctx)
        Modifier.offset(z = record.z.dp)
      }
      ModifierRegistry.register("backgroundMaterial") { map, _, ctx, _ ->
        val record = recordFromMap<BackgroundMaterialRecord>(map, ctx)
        Modifier.backgroundMaterial(
          enable = record.enable,
          style = record.toMaterial(),      // Material.Thin | Regular | Thick | Thickest
          highlight = record.toHighlight(), // MaterialHighlight.Automatic | Hidden | Visible
        )
      }
      ModifierRegistry.register("rotate3D") { map, _, ctx, _ ->
        val record = recordFromMap<Rotate3DRecord>(map, ctx)
        Modifier.rotate3D(degree = record.degree, axis = record.axis(), pivot = record.pivot())
      }
      ModifierRegistry.register("scale3D") { map, _, ctx, _ ->
        val record = recordFromMap<Scale3DRecord>(map, ctx)
        Modifier.scale3D(record.scaleX, record.scaleY, record.scaleZ, record.pivot())
      }
    }

    OnDestroy {
      MODIFIERS.forEach(ModifierRegistry::unregister)
    }

    ExpoUIView<SpatialModelViewProps>("SpatialModelView") {
      val onLoad by Event<Unit>()
      val onSuccess by Event<ModelLoadedEvent>()
      val onError by Event<ErrorEvent>()
      Content { props ->
        SpatialModelViewContent(props, { onLoad(Unit) }, { onSuccess(it) }, { onError(it) })
      }
    }

    ExpoUIView<SubwindowProps>("Subwindow") {
      Content { props -> SubwindowContent(props) }
    }

    ExpoUIView<StereoImageProps>("StereoImage") {
      val onError by Event<ErrorEvent>()
      Content { props -> StereoImageContent(props) { onError(it) } }
    }

    // Toolbar, SpatialPopup, TabBar and the asset cache functions are registered the same way.
  }
}
```

### 4.2 1:1 Native-to-JS Surface Mapping

| Category | PICO Spatial UI API (6.3.4) | Bridge Mechanism | Key Props & Constraints |
| --- | --- | --- | --- |
| Z-Depth | `Modifier.offset(z: Dp)` | `ModifierRegistry` (`zOffset`) | `z: number` (dp). Clipped if exceeding `WindowContainer` Z-bounds. Place before `backgroundMaterial`, so the background moves with the content. |
| Frosted Glass | `Modifier.backgroundMaterial(enable, style, highlight)` | `ModifierRegistry` (`backgroundMaterial`) | `enable?: boolean` (true); `style?: 'Thin' \| 'Regular' \| 'Thick' \| 'Thickest'` ('''Regular'''); `highlight?: 'Automatic' \| 'Hidden' \| 'Visible'` ('''Automatic'''). |
| 3D Rotation | `Modifier.rotate3D(degree, axis, pivot)` | `ModifierRegistry` (`rotate3D`) | `{ degree: number, axis: RotationAxis3DInput, pivot?: NormalizedPoint3DInput }`. Positive `Y` moves the right edge away from the viewer; `NegY` brings it forward. |
| 3D Scale | `Modifier.scale3D(...)` | `ModifierRegistry` (`scale3D`) | `{ scaleX, scaleY, scaleZ, pivot? }`. |
| 3D Model | `SpatialModelView` + `SpatialAnimationPlayer` | `ExpoUIView` | `source` (`asset://` prebundled, `file://`, or `https://`, which is downloaded and cached); `onLoad`, `onSuccess`, `onError` callbacks; animation controls. Needs an explicit size. |
| Stereo Media | `StereoImage` | `ExpoUIView` | `uri`, `textureLayout: 'SideBySide' \| 'TopAndBottom'`. |
| Subwindow | `Subwindow` | `ExpoUIView` + `Children()` | `placement`, `offset` (default 24 dp), `rotation3D` (`pivot.z` ignored), `followViewpoints`. Fixed 360 dp width; height matches main window. |
| Chrome | `Toolbar`, `SpatialPopup` | `ExpoUIView` + `Children()` | `SpatialPopup` exposes `disableMaterialBackground`; `Toolbar` exposes `followViewpoints`. |
| Tabs | `TabBar` | `ExpoUIView` | Takes up to 7 `items` as data, not children; exposes `followViewpoints`. |

### 4.3 SDK 6.3.4 Lifecycle & Asset Requirements

**Why 6.3.4 is required:** 6.3.4 introduces `StereoImage`, `SpatialAnimationPlayer`, `SpatialModelView` status callbacks (`onLoad`/`onSuccess`/`onError`), and `MaterialHighlight` (which changes the JVM signature of `Modifier.backgroundMaterial`, requiring compilation against 6.3.4). It also fixes async resource retention when `SpatialModelView` is removed mid-load and moves Entity disablement to `onStop`.

**Dynamic 3D model loading:** Because dynamic JS bundles cannot modify the APK'''s compiled `editor-asset.bundle`, `ExpoPico6Module` provides an async download/cache helper (`cacheAsset`) returning a local `file://` URI. `SpatialModelView` also downloads `https://` sources itself, canceling in-flight downloads on unmount through its `LaunchedEffect`.

## 5. Layer 3: TypeScript API (`expo-pico6`)

```tsx
import { Host, Column, Text } from '@expo/ui/jetpack-compose';
import { paddingAll, size } from '@expo/ui/jetpack-compose/modifiers';
import {
  Subwindow,
  SpatialModelView,
  zOffset,
  backgroundMaterial,
} from 'expo-pico6';

export function SampleSpatialCard() {
  return (
    <Host matchContents>
      <Column
        modifiers={[
          zOffset(24),
          backgroundMaterial({ style: 'Regular', highlight: 'Automatic' }),
          paddingAll(16),
        ]}
      >
        <Text>Interactive 3D Preview</Text>
        <SpatialModelView
          source={{ uri: 'file:///cache/rover.usdz' }}
          onSuccess={() => console.log('Loaded')}
          onError={(e) => console.error(e.message)}
          modifiers={[size(240, 240)]}
        />
      </Column>

      <Subwindow
        placement="Default"
        offset={24}
        rotation3D={{ degree: 12, axis: 'NegY', pivot: 'Left' }}
      >
        <Column modifiers={[paddingAll(24)]}>
          <Text>Inspector Panel</Text>
        </Column>
      </Subwindow>
    </Host>
  );
}
```

## 6. Layer 4: On-Device Dynamic JS/JSX Execution in Hermes

### 6.1 Execution Pipeline

**Payload Format:**

- **Preferred (Zero on-device transpile):** Plain JS (CommonJS factory) using `react/jsx-runtime`, transpiled off-device if authored in TSX/JSX.
- **On-Device JSX:** Sucrase'''s JSX and import transforms run on the device when raw `.jsx` strings must be evaluated directly. Sucrase loads on first use, so plain JS bundles skip it.

**Scoped `new Function` Evaluation:**

- Hermes'''s `eval()` sees global scope only; therefore, dynamic bundles must be evaluated via `new Function('require', 'exports', 'module', code)` so dependencies are injected explicitly.
- `require(id)` resolves strictly against a frozen allowlist (`react`, `react/jsx-runtime`, `@expo/ui/jetpack-compose`, `@expo/ui/jetpack-compose/modifiers`, `expo-pico6`). Unknown specifiers throw immediately.
- The allowlist is not a security sandbox: bundles can still reach globals such as `fetch`. Only trusted code should run, and nothing blocks evaluation in release builds.

**Mount, Hot-Swap & Disposal:**

- `DynamicBundleHost` stores `{ Component, revision }` in state and wraps rendering in a React `ErrorBoundary`.
- Loading a new bundle increments `revision`, unmounting the previous Compose subtree (triggering effect cleanup for `SpatialModelView` and `Subwindow`) and mounting the new tree under the single persistent `@expo/ui` `<Host>`.
- If a bundle fails to load, the previous one stays mounted.

### 6.2 Performance & Safety Guardrails

- **Hermes Version Floor (RN 0.87+ / Hermes 0.15+):** Earlier Hermes V1 builds attach ~512 KB of debug metadata per runtime evaluation, which risks unbounded memory growth across repeated hot-swaps. React Native 0.88.2 is above this floor.
- **Single `<Host>` Rule:** Dynamic bundles render inside `DynamicBundleHost`'''s single `<Host>`. A `<Host>` inside a bundle only renders its children.
- **No Per-Frame JS Animations:** Drive model animation via native `SpatialAnimationPlayer`, not JS `setState` loops. `SpatialSpringParams` is not exposed yet.
- **Defensive Native Parsing:** Records supply safe defaults for missing props. Behavior with malformed values has not been tested.

## 7. Risks, Mitigations & Validation Plan

### Key Risks & Mitigations

- **Compose / Kotlin Version Skew:** PICO ships its own Compose fork (2.2.3, based on 1.10.4) containing the same classes as AndroidX Compose, so pinning one version cannot resolve the conflict. *Mitigation:* Substitute the fork through Gradle `dependencySubstitution`, patch and build `@expo/ui` from source, and rewrite the 13 Compose methods that Material3 calls and the fork lacks.
- **Launch Activity Type:** PICO'''s launch activity is a `FragmentActivity`, while `expo-modules-core` requires an `AppCompatActivity`. *Mitigation:* Patch `expo-modules-core` to accept a `FragmentActivity`.
- **Upgrades:** The patches and Material3 rewrites match specific versions. *Mitigation:* Recheck all three whenever Expo or the PICO SDK is upgraded.
- **Planar Z-Clipping:** Large `zOffset` values in a planar `DefaultWindowContainer` incur clipping overhead. *Mitigation:* Warn in dev mode above 60 dp (~40 mm at default viewing distance).
- **Fixed Subwindow Dimensions:** `Subwindow` enforces 360 dp width and main-window height. *Mitigation:* Export `SUBWINDOW_WIDTH_DP = 360` as a read-only TS constant.
- **Foreground Vibrant vs. Background Material:** Keep Vibrant styles (`Vibrant.Light`, `Vibrant.Darkest`) strictly separated from `backgroundMaterial` in TS types so callers cannot pass invalid tokens.

### Phased Validation Gates (PICO Emulator / Device)

- **Gate 1 ''” Clean Prebuild:** `npx expo prebuild --clean` compiles cleanly against `com.pico.spatial:bom:6.3.4` and launches into PICO'''s spatial shell (not a flat 2D activity).
  - **Status: passed** on the PICO emulator.
- **Gate 2 ''” Spatial Fidelity:** Static test screen renders `backgroundMaterial`, `zOffset(24)`, `rotate3D`, `Subwindow`, and a cached model in `SpatialModelView` with verified Z-separation and hit-testing.
  - **Status: partly passed.** Depth, rotation, the subwindow and an animated `.glb` model work on the emulator. Hit-testing and a `.usdz` model are still to be tested.
- **Gate 3 ''” Live Dynamic Swap:** Pushing 50 sequential dynamic JS bundles into `DynamicBundleHost` updates Spatial UI in under 150 ms per swap with flat native and Hermes heap memory in Android Studio Profiler.
  - **Status: partly passed.** 50 swaps averaged 16.7 ms with a 19.3 ms maximum, measured from the JS call to the next frame. Memory has not been measured.

A physical headset has not been tested. `StereoImage`, `Toolbar`, `SpatialPopup` and `scale3D` compile, but the example app does not use them.
