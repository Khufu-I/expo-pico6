# @expo-pico6/runtime

Launches an Expo app in a PICO OS 6 window. It contains no spatial components, so other libraries can use it to support PICO.

Apps that use [`@expo-pico6/ui`](../ui/README.md) get this package and its plugin automatically.

## What it does

- **`PicoSpatialActivity`**: PICO requires the launch activity to extend its own `SpatialLaunchActivity`, so it can't be a `ReactActivity`. This class forwards lifecycle, back button, permission and result events to React Native.
- **`PicoSpatialHost`**: `mainApp` declares the default window. `ReactSurfaceHost` mounts a React Native surface in it.
- **Config plugin**: during prebuild, sets the window metadata and theme in the manifest, adds the PICO Spatial SDK to Gradle, generates `MainActivity` and calls `launch(::mainApp)` in `MainApplication`. It also applies the [`compose-compat`](../compose-compat/README.md) plugin.

There is no JavaScript API.

## Setup without `@expo-pico6/ui`

Follow the [`@expo-pico6/ui` setup](../ui/README.md#setup), installing and listing `@expo-pico6/runtime` instead.

## Plugin options

| Option               | Default         | Purpose                                                                            |
| -------------------- | --------------- | ---------------------------------------------------------------------------------- |
| `bomVersion`         | `6.3.4`         | PICO Spatial SDK version. Must match the Compose fork version in `compose-compat`. |
| `defaultWindowSize`  | `1280x720`      | Window size in dp                                                                  |
| `materialBackground` | `true`          | System frosted glass behind the window                                             |
| `experimentalApi`    | `false`         | Allows the experimental APIs of PICO Spatial SDK, which throw otherwise            |
| `architectures`      | `["arm64-v8a"]` | ABIs to build. Add `x86_64` for an x86 emulator.                                   |

## Patch: `expo-modules-core`

- **Why:** Expo requires an `AppCompatActivity`, but PICO's launch activity is a `FragmentActivity`. Without the patch, the app crashes on resume.
- **Remove when:** `expo-modules-core` accepts a `FragmentActivity`.

Prebuild fails if the patch is missing.
