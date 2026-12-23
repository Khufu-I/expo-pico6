# expo-pico6

PICO OS 6 Spatial UI for Expo, built on `@expo/ui`. Android / PICO only. Requires Expo SDK 58 (React Native 0.88).

## Setup

1. Copy `patches/` into your app, and add `patch-package` with `"postinstall": "patch-package"`.
2. In the app's `package.json`:
   ```json
   "expo": { "autolinking": { "android": { "buildFromSource": ["expo-ui"] } } }
   ```
3. In `app.json`: `"plugins": ["expo-pico6"]`
4. `npx expo prebuild --platform android --clean && npx expo run:android`

Prebuild stops with an explanation if step 1 or 2 is missing.

Plugin options: `bomVersion`, `defaultWindowSize`, `materialBackground`, `architectures`, `editorAssetPath`.

## API

- Components: `SpatialModelView`, `StereoImage`, `Subwindow`, `Toolbar`, `SpatialPopup`, `TabBar`
- Modifiers: `zOffset`, `backgroundMaterial`, `rotate3D`, `scale3D`
  - Order matters: put `zOffset` before `backgroundMaterial`, or only the content moves forward, not its background.
  - `rotate3D` with a positive angle around `Y` moves the right edge away, where the window can hide it. Use `NegY` to bring it forward.
- Runtime: `DynamicBundleHost`. It evaluates code with `new Function`, with no sandbox. Development use only.
- Assets: `cacheAsset`, `clearAssetCache`

## Differences from the design document

| Design | Here | Why |
| --- | --- | --- |
| `zOffset(Dp)` in Kotlin | calls `offset(z: Dp)` | The name in SDK 6.3.4. JS keeps `zOffset`, as Expo already uses `offset`. |
| `rotate3D(Rotation3D)` | calls `rotate3D(degree, axis, pivot)` | The overload in SDK 6.3.4 |
| React Native 0.87 | 0.88 | No Expo SDK ships 0.87 |
| Stock `expo-modules-core` | patched | Requires `AppCompatActivity`; PICO's launch activity is a `FragmentActivity` |
| Stock `@expo/ui` | patched, built from source | PICO replaces parts of Compose with its own fork, which lacks `KeyboardType.PasswordVisible` |
| Stock Material3 | calls rewritten at build time | Material3 calls 13 Compose methods the fork lacks. See `compose-compat-gradle-plugin`. |

Re-check the last three rows whenever you upgrade Expo or the PICO SDK.

## Device checks

Run `example/` on a headset or the PICO emulator:

1. The app launches.
2. The static screen shows depth, material, the model and the subwindow correctly.
3. The dynamic screen's stress button does 50 swaps, each under 150 ms, with flat memory (`adb shell dumpsys meminfo com.example.pico6`).
