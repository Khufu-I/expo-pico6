# @expo-pico6/ui

PICO Spatial SDK components and modifiers for Expo, on top of `@expo/ui`.

## Setup

1. Install `@expo-pico6/ui`, `@expo/ui` and `patch-package`.
2. In the app's `package.json`, apply the patches and build `@expo/ui` from source:

   ```json
   "scripts": {
     "postinstall": "patch-package --patch-dir node_modules/@expo-pico6/compose-compat/patches && patch-package --patch-dir node_modules/@expo-pico6/runtime/patches"
   },
   "expo": { "autolinking": { "android": { "buildFromSource": ["expo-ui"] } } }
   ```
3. In `app.json`: `"plugins": ["@expo-pico6/ui"]`. This also applies the `runtime` and `compose-compat` plugins.
4. `npx expo prebuild --platform android --clean && npx expo run:android`

Prebuild stops with an explanation if step 2 is incomplete.

The `postinstall` paths assume a flat `node_modules`. If your package manager nests these packages, copy the patches into your app's `patches/` folder and run plain `patch-package`.

## Plugin options

All options of [`@expo-pico6/runtime`](../runtime/README.md#plugin-options), plus:

| Option            | Default | Purpose                                                                                       |
| ----------------- | ------- | --------------------------------------------------------------------------------------------- |
| `editorAssetPath` | none    | Path, relative to the app root, of a PICO Spatial Tools module that compiles `.bundle` assets |

## API

```tsx
import { Column, Host, Text } from "@expo/ui/jetpack-compose";
import { paddingAll } from "@expo/ui/jetpack-compose/modifiers";
import { backgroundMaterial, Material, offset } from "@expo-pico6/ui";

<Host matchContents>
  <Column
    modifiers={[
      offset(24),
      backgroundMaterial(true, Material.Thick),
      paddingAll(16),
    ]}
  >
    <Text>Floating card</Text>
  </Column>
</Host>;
```

| Component          | Purpose                                                |
| ------------------ | ------------------------------------------------------ |
| `SpatialModelView` | Loads a 3D model. Give it a size in `modifiers`.       |
| `Model`            | Shows the loaded model, inside its `SpatialModelView`  |
| `StereoImage`      | Normal, side-by-side or top-and-bottom stereo image    |
| `Box3D`            | Stacks its children along Z, back to front             |
| `Subwindow`        | Panel beside the main window, 360 dp wide              |
| `Toolbar`          | Floating bar at the bottom center, in one or two parts |
| `SpatialPopup`     | Popup in front of the window, anchored to its parent   |
| `TabBar`           | Floating navigation at the top center, at most 7 items |

| Modifier                   | Purpose                                                       |
| -------------------------- | ------------------------------------------------------------- |
| `offset`                   | Moves content along Z, in dp. Positive is towards the viewer. |
| `depth`, `depthIn`         | Sets or limits the depth, within what the parent allows       |
| `requiredDepth`            | Sets the depth, whatever the parent allows                    |
| `requiredDepthIn`          | Limits the depth, whatever the parent allows                  |
| `padding3D`                | Padding on all sides, including back and front                |
| `alignDepth`               | Aligns content along Z within a deeper parent                 |
| `align`, `matchParentSize` | Aligns or sizes a child of `Box3D` in the XY plane            |
| `backgroundMaterial`       | Frosted glass behind the content                              |
| `vibrantEffect`            | Blends the content with what is behind it                     |
| `rotate3D`, `scale3D`      | 3D transforms around a pivot                                  |

- Order matters: put `offset` before `backgroundMaterial`, or only the content moves forward, not its background.
- `disableSpatialHoverEffect(true)` turns off the hover effects of everything inside.
- `rotate3D` with a positive angle around `RotationAxis3D.Y` moves the right edge away, where the window can hide it. Use a negative angle (or `RotationAxis3D(0, -1, 0)`) to bring it forward.

### Controller haptics

`controllerHapticFeedback` vibrates the hand controller when it presses the content:

```tsx
<Button
  onClick={save}
  modifiers={[controllerHapticFeedback(HandControllerHapticType.Step)]}
>
  <Text>Save</Text>
</Button>;
```

### Tab bar

```tsx
<TabBar>
  <TabBar.Item
    selected={tab === "home"}
    onClick={() => setTab("home")}
    mainContent="Home"
    badge={3}
  />
</TabBar>;
```

### Models

`SpatialModelView` has the same two forms as in PICO Spatial SDK. `children` can be a function of the loading state:

```tsx
<SpatialModelView
  source={Source.assets("fox.glb")}
  modifiers={[size(240, 240)]}
>
  {(state) =>
    state instanceof ModelLoadingState.Success ? (
      <Model model={state.model} />
    ) : (
      <Text>Loading</Text>
    )
  }
</SpatialModelView>;
```

Or it takes callbacks, and `children` that show the model:

```tsx
const [model, setModel] = useState<LoadedModel>();

<SpatialModelView
  source={Source.assets("fox.glb")}
  modifiers={[size(240, 240)]}
  onSuccess={(loaded) => {
    const player = loaded.animationPlayer;
    const [clip] = player.getAnimationResources();
    if (clip) player.playAnimation(clip.repeat(-1));
    setModel(loaded);
  }}
>
  {model && <Model model={model} />}
</SpatialModelView>;
```

- To use `Source.assets("fox.glb")`, pack the file into Android assets with the [`expo-asset` config plugin](https://docs.expo.dev/versions/latest/sdk/asset/): `["expo-asset", { "assets": ["./assets/models/fox.glb"] }]`. It drops the folder from the path.
- With callbacks but no `Model` in `children`, nothing is shown.
- Without callbacks and `children`, the model is shown natively as soon as it loads, without waiting for JS.
- A `LoadedModel` is a reference to the native model, so passing it around is cheap, and animations run without JS.
- PICO destroys a model when its `Model` is removed. To show it again, load it again.

## Differences from PICO Spatial SDK 6.3.4

| Here                                                                              | PICO Spatial SDK                                     | Why                                                                                                                                           |
| --------------------------------------------------------------------------------- | ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `modifiers`                                                                       | `modifier`                                           | `@expo/ui` passes modifiers as an array                                                                                                       |
| No `Source.bundle`                                                                | `Source.bundle`                                      | An `AssetBundle` can't cross the native bridge                                                                                                |
| `state instanceof ModelLoadingState.Success`                                      | `state is ModelLoadingState.Success`                 | TypeScript has no `is` operator. Works for `Error` too. `Loading` is a single object, so compare it with `===`                                |
| `AnimationPlaybackController` getters return promises, and `valid` is `isValid()` | They return values                                   | PICO only allows them on the main thread, and JS runs on another. The other methods are queued there in order. `entity` isn't wrapped         |
| `controllerHapticFeedback(type)`                                                  | Also takes an `interactionSource`                    | An `InteractionSource` can't cross the native bridge                                                                                          |
| `AnimationResource` only has `getName` and `repeat`                               | `group`, `sequence`, `generate`, `toGlobal`, `close` | Not wrapped                                                                                                                                   |
| `locale` as a BCP 47 tag, such as `"en-US"`                                       | `Locale`                                             | JavaScript has no `java.util.Locale` objects                                                                                                  |
| `assetUri` accepts `file://`                                                      | `bitmap: ImageBitmap` overload                       | An `ImageBitmap` can't cross the native bridge                                                                                                |
| `StereoImage` `onError`                                                           | none                                                 | Decoding can fail                                                                                                                             |
| `rangeTo(0, 1)`                                                                   | `0f..1f`                                             | TypeScript has no `..` operator. It is short for `rangeTo` in Kotlin                                                                          |
| `offset.plus(other)`                                                              | `offset + other`                                     | TypeScript has no operator overloading. Uses Kotlin's underlying operator method names (`plus`, `minus`, `times`, `div`, `rem`, `unaryMinus`) |
| `Number.isNaN(dp)`                                                                | `dp.isUnspecified`                                   | `Dp` is a plain number, and `Dp.Unspecified` is `NaN`, which never equals itself                                                              |
| `{ ...offset, z: 1 }`                                                             | `offset.copy(z = 1)`                                 | Values are plain objects, which spread already copies                                                                                         |
| `TabBar.Item`                                                                     | `TabBarScope.item`                                   | React components have capitalized names                                                                                                       |
| String or number as `TabBar.Item` content                                         | `Text`, `NumberBadge`                                | PICO's own components aren't wrapped. Elements are shown as they are                                                                          |
| `convertToMeters(value, LengthUnit.Centimeters)`                                  | `value.convertToMeters(LengthUnit.Centimeters)`      | Extending `Number.prototype` would affect the whole app. The other conversions work the same way                                              |
| `Quat` has only its values and `identity`                                         | Also operators, interpolation and conversions        | Only needed to convert to and from `Rotation3D`                                                                                               |

## Layout

- `src/`: TypeScript API
- `android/`: the `ExpoPico6` native module
- `plugin/`: config plugin for spatial assets
- [`Contributing.md`](./Contributing.md): guide for changing this package, including pull request descriptions
- [`docs/ApiDesign.md`](./docs/ApiDesign.md): guide for wrapping PICO Spatial SDK APIs in this package
