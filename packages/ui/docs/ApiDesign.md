# API Design Guide

`@expo-pico6/ui` wraps PICO Spatial SDK APIs so developers can follow the official PICO Spatial SDK documentation and write nearly identical TypeScript. It is a wrapper: behaviour comes from the SDK, not from this package.

## Principles

1. **Match PICO names, order, and defaults.** Function names, component names, parameter names, parameter order, and default values should match the PICO Spatial SDK version pinned in [`android/build.gradle`](../android/build.gradle).
2. **Use function parameters for modifiers.** Mirror PICO's Kotlin modifier signatures with positional parameters instead of wrapping arguments in a custom options object.
3. **Use named types instead of raw strings.** Whenever PICO defines an enum, sealed class, or class with companion constants, export a matching named type and value in TypeScript rather than accepting plain string literals. Enums and value classes use different patterns, see [Named Types Pattern](#named-types-pattern).
4. **Cover the full enum surface.** Include every non-experimental value defined by the pinned PICO SDK version (for example `Material.None`, not just the blurred styles).
5. **Forward to Kotlin.** TypeScript only holds values and calls the PICO API. Anything PICO computes, such as `Rotation3D.rotateBy`, is a call into the native module, so results always match the SDK. See [Member Functions and Extensions](#member-functions-and-extensions).
6. **Keep values cheap to send.** Send each value in the simplest form Kotlin can use directly, usually a single number, string or boolean. See [Bridge Values](#bridge-values).
7. **Document every intentional deviation.** Only diverge where Expo or `@expo/ui` forces it, and record it in [`README.md`](../README.md).
8. **Skip experimental APIs.** Don't wrap PICO Spatial SDK APIs or values that are marked experimental, such as those requiring `@OptIn(ExperimentalSpatialUIApi::class)`. They can change or disappear between SDK versions. Wrap them once PICO makes them stable.

## Named Types Pattern

### Enums

For a plain `enum class` with no properties or extensions, use a **branded `as const` object** rather than a TypeScript `enum` or a plain string union:

```ts
// src/ui/platform/Material.ts
export type Material = string & { readonly __brand: "Material" };
export const Material = {
  None: "None" as Material,
  Thin: "Thin" as Material,
  Regular: "Regular" as Material,
  Thick: "Thick" as Material,
  Thickest: "Thickest" as Material,
} as const;
```

Why this pattern:

- **Matches PICO docs 1:1:** Callers write `Material.Thick`, just like Kotlin.
- **Rejects raw strings:** TypeScript rejects `"Thick"` and rejects passing a value from a different branded type (such as `MaterialHighlight.Hidden` where `Material` is expected).
- **Compatible with the toolchain:** `as` assertions are erasable syntax, so they work with type stripping, `tsc --declaration`, and Biome. TypeScript `enum` does not work with type stripping.
- **Zero bridge overhead:** At runtime `Material.Thick === "Thick"`, so values serialize directly over the Expo native bridge without conversion.

#### Enums with Properties or Extensions

When a Kotlin `enum class` defines fields (such as `.value` or `.code`) or extension properties (such as `ViewPoint.Right.orientation`), a string primitive cannot carry those members. Use **frozen singleton objects** instead:

```ts
// src/core/ecs/video/DisplayMode.ts
export type DisplayMode = {
  readonly name: string;
  readonly value: number;
  readonly __brand: "DisplayMode";
};

const mode = (name: string, value: number): DisplayMode =>
  Object.freeze({ name, value }) as DisplayMode;

export const DisplayMode = {
  NONE: mode("NONE", 0),
  MONO: mode("MONO", 1),
  STEREO: mode("STEREO", 2),
  UNKNOWN: mode("UNKNOWN", -1),
} as const;
```

- Reference equality (`mode === DisplayMode.STEREO`) and property access (`DisplayMode.STEREO.value`) match Kotlin 1:1.
- For native-computed extension properties (such as `ViewPoint.Right.orientation`), define a **non-enumerable getter** with `Object.defineProperty` so it is only evaluated when read and is never serialized across the bridge.
- On the Kotlin side, accept a 1-field `@OptimizedRecord` (`@Field val value: Int` or `@Field val name: String`) so `requireNativeView` components work without a JS wrapper. When Kotlin returns an enum to JS, return its name or value and map it back to the singleton.

### Value Classes

`NormalizedPoint3D` and `RotationAxis3D` are classes, not enums: `NormalizedPoint3D.Left` is a preset instance, and callers can also construct their own. Use a **branded object type with a callable factory**, and attach the companion constants to the factory:

```ts
// src/ui/foundation/geometry/NormalizedPoint3D.ts
export type NormalizedPoint3D = {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly __brand: "NormalizedPoint3D";
};

const makePoint = (x: number, y: number, z: number): NormalizedPoint3D =>
  ({ x, y, z }) as NormalizedPoint3D;

export const NormalizedPoint3D = Object.assign(makePoint, {
  Center: makePoint(0.5, 0.5, 0.5),
  Left: makePoint(0, 0.5, 0.5),
  // ...the remaining companion constants
});
```

Callers write `NormalizedPoint3D.Left` or `NormalizedPoint3D(0.25, 0.5, 0.5)`, just like Kotlin. Both serialize to the `{ x, y, z }` record the native module expects.

### Sealed Classes

For a Kotlin `sealed class` or `sealed interface`:

- Export singleton variants (`data object` / `object`) as pre-instantiated class instances, compared with `===`.
- Export parameterized variants (`data class` / `class`) as **callable factories with `Symbol.hasInstance`** pointing to an internal class, so callers construct them without `new` (matching Kotlin and value classes) and still narrow them with `instanceof`:

```ts
class DimmingImpl {
  readonly type = "Dimming" as const;
  readonly dimming: number;
  constructor(dimming: number) {
    this.dimming = dimming;
  }
}

const Dimming = Object.defineProperty(
  (dimming: number): DimmingImpl => new DimmingImpl(dimming),
  Symbol.hasInstance,
  {
    value: (v: unknown): v is DimmingImpl => v instanceof DimmingImpl,
  },
);
```

- Every variant includes a `readonly type` discriminant so Expo serializes it straight into a flat tagged `@OptimizedRecord` on the Kotlin side instead of an `Either`.
- When Kotlin returns a sealed class to JS, return its tagged record and hydrate it back into the singleton or variant instance so `===` and `instanceof` work.

### Member Functions and Extensions

Forward member functions, companion functions, and Kotlin extension functions/properties on package-owned value types (such as `Rotation3D.rotateBy`, `CubicBezierEasing.toCubicBezier`, and `Offset3D.getDistance`) to a synchronous `Function` in the matching Kotlin module (for example [`Rotation3DFunctions.kt`](../android/src/main/java/expo/modules/pico6/ui/foundation/geometry/Rotation3DFunctions.kt)), named after the PICO API it calls:

```kotlin
Function("Rotation3D.rotateBy") { rotation: Rotate3DRecord, other: Rotate3DRecord ->
  rotation.toRotation3D().rotateBy(other.toRotation3D()).toRecord()
}
```

- PICO overloads need one native function each, such as `Rotation3D.rotateByQuat`. The TypeScript method picks the right one.
- Define methods and extension properties on the instance as **non-enumerable** properties (using `describeMethods` or `Object.defineProperty`). Callers write `rotation.rotateBy(other)` or `easing.toCubicBezier()`, just like Kotlin, and the native bridge only copies enumerable properties, so the record stays plain data. Spreading an instance drops its methods.
- For Kotlin operator overloads (`+`, `-`, `*`, `/`, `%`, unary `-`, `..`), expose Kotlin's underlying operator function names (`plus`, `minus`, `times`, `div`, `rem`, `unaryMinus`, `rangeTo`) as non-enumerable methods on value types (or top-level functions for primitives like `rangeTo`), forwarding to Kotlin and hydrating returned value objects. Never invent non-Kotlin names.
- Native results (including module-level token objects such as `MotionTokens`) are plain data. Hydrate them through the value factory so methods are attached before returning them. Read module-level native token objects **lazily on first access** and cache the hydrated result behind enumerable getters—never call native functions eagerly at module import time, as [`package.json`](../package.json) sets `"sideEffects": false` and [`src/index.ts`](../src/index.ts) re-exports the entire package.
- Forward constructors and helpers that compute or validate values, such as `Quat`. Pure data builders that only store values, such as `Rotation3D` and `SpringEasingArgs.toSpring`, stay in TypeScript.

### Bridge Values

Props and modifiers cross the native bridge on every update, so convert as little as possible on the way. Pick the first option that fits:

1. **One primitive.** A number becomes `Float` or `Int`, and an enum its string.
2. **A primitive with a special value.** When PICO or Compose already reserves a value for a special case, send that value instead of adding a second type.
3. **A flat record** of primitives, such as `NormalizedPoint3D`.
4. **A union**, which is `Either` in Kotlin, only when the forms really differ, such as one number for all sides or a record with each side. `Either` tries each type in turn and creates extra objects for every value.

`Dp` uses the second option. `Dp.Unspecified` is `NaN` in Compose, so it is `NaN` in TypeScript too, and Kotlin needs no conversion code:

```ts
// Avoid: needs `Either`, an enum and a conversion function in Kotlin
export type Dp = number | "Unspecified";

// Prefer: `Float` and `.dp` in Kotlin
export type Dp = number;
export const Dp = { Unspecified: Number.NaN } as const;
```

- Take the special value from the SDK instead of inventing one. A made-up value such as `-1` can also be a valid input.
- Check that the value reaches Kotlin unchanged. `NaN` does in props and modifiers, but `JSON.stringify` turns it into `null`.
- In Kotlin records, use the default value itself, such as `val radius: Float = 0f`. Make a field nullable only when leaving it out means something else, such as a default that PICO computes.
- **Interoperating with `@expo/ui` wire types.** When a Compose or PICO type is more general than `@expo/ui`'s counterpart (such as Compose's generic `SpringSpec<T>` vs. `@expo/ui`'s `number`-only `spring`), define the full generic type using the same wire shape (for example `$type: "spring"`) with a default type parameter matching `@expo/ui` (`T = number`). Scalar usage stays structurally assignable to `@expo/ui`, while structured spatial types (such as `Offset3D`) stay type-safe in TypeScript and deserialize into typed Kotlin records in `@expo-pico6/ui`.

## Modifier Pattern

Compare the PICO Spatial SDK signature with its `@expo-pico6/ui` counterpart:

**PICO Spatial SDK (Kotlin)**

```kotlin
fun Modifier.backgroundMaterial(
  enable: Boolean = true,
  style: Material = Material.Regular,
  highlight: MaterialHighlight = MaterialHighlight.Automatic,
): Modifier
```

**`@expo-pico6/ui` (TypeScript)**

```ts
// src/ui/foundation/material/backgroundMaterial.ts
export const backgroundMaterial = (
  enable = true,
  style: Material = Material.Regular,
  highlight: MaterialHighlight = MaterialHighlight.Automatic,
): ModifierConfig => ({
  $type: "backgroundMaterial",
  enable,
  style,
  highlight,
});
```

**Usage**

```tsx
backgroundMaterial(true, Material.Thick, MaterialHighlight.Visible);
```

Because JavaScript does not have Kotlin-style named arguments, callers pass `undefined` to skip a leading optional parameter while keeping the parameter order identical to the PICO docs.

### Overloads

When PICO overloads a modifier, declare one TypeScript overload signature per supported PICO overload. Merging them into a single signature changes their meaning: `scale3D(2)` scales every axis in PICO, but would only scale X if `scaleY` and `scaleZ` defaulted to `1`.

```ts
export function scale3D(
  scale: number,
  pivot?: NormalizedPoint3D,
): ModifierConfig;
export function scale3D(
  scaleX: number,
  scaleY: number,
  scaleZ: number,
  pivot?: NormalizedPoint3D,
): ModifierConfig;
```

Lambda overloads, such as `scale3D { ... }` and `rotate3D { ... }`, aren't supported because modifiers cross the native bridge as plain data.

## Compose UI Primitive Types

PICO's `ui:design` and `ui:foundation` APIs accept standard Jetpack Compose primitive types. Follow these conventions so representations stay consistent across `@expo-pico6/ui` and reuse `@expo/ui` where it fits:

- **`Color`:** Wrap Compose `Color` as a custom branded value class matching Compose / PICO Spatial SDK syntax (`Color(0xFF...)`, `Color(red, green, blue, alpha)`, companion constants like `Color.White`, `Color.Transparent`, `Color.Unspecified`) with PICO's extension methods (`.withVibrant(...)`, `.obtainVibrant()`, `.containsVibrant()`, `.takeOrElse(...)`, `.toColor4()`) attached as non-enumerable methods. Serialize it with a compact flat representation (avoiding `Either`). Existing APIs that accepted React Native's `ColorValue` (such as `ToolbarDefaults`) should be migrated to `Color` once it is added.
- **`Shape`:** Reuse `BuiltinShape` and `Shapes` from `@expo/ui/jetpack-compose/modifiers` in TypeScript. Where PICO specifically requires `RoundedCornerShape` (such as `SpatialHoverEffectScope.clipShape`), narrow the TypeScript parameter to `Extract<BuiltinShape, { type: "rectangle" | "circle" | "roundedCorner" }>`. Because `@expo/ui`'s Kotlin `BuiltinShapeRecord` is `internal`, mirror the same wire schema in a `ShapeRecord` `@OptimizedRecord` in Kotlin with `toComposeShape()` and `toRoundedCornerShape()` helpers.
- **`PaddingValues`:** Accept `Dp | PaddingValuesRecord` in TypeScript, normalizing a single `Dp` into `{ start, top, end, bottom }` on the JS side so Kotlin avoids `Either`, and reuse `@expo/ui`'s public `PaddingValuesRecord` in both TypeScript and Kotlin.
- **`TextStyle`:** Define a `TextStyle` record in `@expo-pico6/ui` matching `@expo/ui`'s `Text` style field names (`fontSize`, `fontWeight`, `fontStyle`, `fontFamily`, `letterSpacing`, `lineHeight`, `textAlign`, `textDecoration`, `shadow`), using our custom `Color` for `color`, `background`, and `shadow.color`. Back it in Kotlin with a `TextStyleRecord` that reuses `@expo/ui`'s public text enums (`TextFontWeight`, `TextFontStyle`, `TextAlignType`, `TextDecorationType`) and `resolveFontFamily`.
- **`Arrangement`:** Reuse `@expo/ui`'s `HorizontalArrangement` and `VerticalArrangement` in both TypeScript and Kotlin. PICO's `Arrangement.fixedSpacedBy` only applies to PICO-owned components (not `@expo/ui`'s `Row` or `Column`).
- **`Painter` / `ImageVector` / `ImageBitmap`:** Accept `PainterSource = ImageSourcePropType | PicoIcon` wherever PICO takes a `Painter`, `ImageVector`, or `ImageBitmap`, resolving React Native sources with `Image.resolveAssetSource`. Export `PicoIcons` as opaque branded frozen objects whose wire form is `{ uri: "pico-icon://Style/Name" }` (so they cannot be passed accidentally to `@expo/ui`'s `Icon`, while crossing the bridge as the same `ImageSource` record without `Either`). Keep `@Composable () -> Unit` icon/image parameters as `ReactNode` slots. On Kotlin, reuse `expo.modules.ui.graphics.ImageSource` and `ExpoUIModule.imageLoader` through a thin `rememberImageSourcePainter` composable helper. (`StereoImage` keeps its `assetUri: string` prop because PICO takes `assetUri` directly.)
- **`Brush`:** Deferred until a concrete non-experimental PICO API requires non-solid gradients; use `Color` for solid colors in the meantime. If gradients are needed later, use a flat tagged `@OptimizedRecord`.
- **`State<T>`:** Do not expose Compose `State<T>` in component props or `*Colors` / `*Defaults` records — pass plain values `T` and let React re-renders drive Compose state updates. Reactive `@Composable` helpers returning `State<T>` (such as `animateColorVibrantAsState` and `observeCurrentVibrantEffect`) are handled separately under `HR-1` / `HR-3`.

## Translating Kotlin-Only Features

| Kotlin / Compose feature                                                      | TypeScript convention                                                                                                                                                                                       |
| ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enum class` (`Material.Thick`)                                               | Branded `as const` string object + type of the same name at its matching `com.pico.spatial.*` path (e.g. `src/ui/platform/Material.ts`)                                                                     |
| `enum class` with properties or extensions (`DisplayMode.STEREO.value`)       | Frozen singleton objects with properties or non-enumerable getters; Kotlin accepts a 1-field `@OptimizedRecord`                                                                                             |
| Class with companion constants (`NormalizedPoint3D.Left`, `RotationAxis3D.Y`) | Branded object type + callable factory with the constants attached at its matching path (e.g. `src/ui/foundation/geometry/NormalizedPoint3D.ts`)                                                            |
| Extension functions/properties on value types (`easing.toCubicBezier()`)      | Non-enumerable methods/getters on the instance via `describeMethods` / `Object.defineProperty`; hydrate plain native results through the factory                                                            |
| `Dp` parameters (`24.dp`)                                                     | `Dp`: a plain `number` in dp (documented in JSDoc), or `Dp.Unspecified`, which is `NaN`. `Float` in Kotlin                                                                                                  |
| `Color` (`Color.White`, `color.withVibrant(...)`)                             | Custom branded `Color` value class with non-enumerable PICO extensions; compact flat wire representation                                                                                                    |
| `Shape` / `RoundedCornerShape`                                                | `@expo/ui`'s `BuiltinShape` / `Shapes` (narrowed to `rectangle \| circle \| roundedCorner` where PICO requires `RoundedCornerShape`); mirrored `ShapeRecord` in Kotlin                                      |
| `PaddingValues`                                                               | `Dp \| PaddingValuesRecord` normalized in TS; reuse `@expo/ui`'s `PaddingValuesRecord` in TS and Kotlin                                                                                                     |
| `TextStyle`                                                                   | `TextStyle` record aligned with `@expo/ui`'s `Text` fields using custom `Color`; Kotlin `TextStyleRecord` reusing `@expo/ui`'s public text enums                                                            |
| `Arrangement`                                                                 | Reuse `@expo/ui`'s `HorizontalArrangement` / `VerticalArrangement` (TS & Kotlin); `fixedSpacedBy` only on PICO-owned components                                                                             |
| `Painter` / `ImageVector` / `ImageBitmap`                                     | `PainterSource = ImageSourcePropType \| PicoIcon`; Kotlin reuses `ImageSource` + `ExpoUIModule.imageLoader` via `rememberImageSourcePainter`. Keep `@Composable () -> Unit` icons as `ReactNode` slots      |
| `Brush`                                                                       | Deferred (use `Color` for solid colors until a non-experimental PICO API requires gradients)                                                                                                                |
| `State<T>` on props / `*Colors`                                               | Plain values `T` (React re-renders drive Compose state; reactive `@Composable` helpers deferred to `HR-1`/`HR-3`)                                                                                           |
| `Set<ViewPoint>`                                                              | `readonly ViewPoint[]` (serializes directly over the native bridge; Kotlin deduplicates into a `Set`)                                                                                                       |
| Default parameters (`backgroundMaterial`)                                     | Single function with matching positional parameters and defaults                                                                                                                                            |
| Overloads (`scale3D`)                                                         | One TypeScript overload signature per supported PICO overload                                                                                                                                               |
| Lambda overloads (`scale3D { ... }`, `rotate3D { ... }`)                      | Not supported                                                                                                                                                                                               |
| Operator overloads (e.g. `offset + other`, `-offset`, `0f..1f`)               | Expose Kotlin's underlying operator function names (`plus`, `minus`, `times`, `div`, `rem`, `unaryMinus`, `rangeTo`) as non-enumerable methods (or top-level functions for primitives) forwarding to Kotlin |
| Trailing `@Composable` content lambdas                                        | `children` for single-slot containers; keep prop names aligned with PICO's slot names for multi-slot components                                                                                             |
| Content lambdas with a parameter (`content: (state) -> Unit`)                 | A function as `children`                                                                                                                                                                                    |
| `sealed class` (`SurroundingsEffect`, `OpenStageResult`)                      | Union type + object with singleton instances (`===`) and callable `Symbol.hasInstance` factories (no `new`, checked with `instanceof`); flat tagged `@OptimizedRecord`                                      |
| Native objects (`LoadedModel`)                                                | Expo shared object, so only an id crosses the bridge. View events can't contain one: send an id and let JS fetch the object                                                                                 |
| `@MainThread` methods (`AnimationPlaybackController`)                         | Queue calls on the main thread without blocking JS. Getters return promises                                                                                                                                 |

## Checklist for Adding or Updating an API

1. Check the exact signature and enum values in the PICO Spatial SDK docs for the pinned `bomVersion`, and that the API is not experimental.
2. Add or update the TypeScript file at the path mirroring `com.pico.spatial.*` (for example `src/ui/platform/Material.ts` or `src/ui/design/windows/Subwindow.tsx`), and re-export it from `src/index.ts`.
3. Add or update the Kotlin `Enumerable`, `@OptimizedRecord` / `@OptimizedComposeProps`, composable or modifier helper at the matching package under `android/src/main/java/expo/modules/pico6/`, and wire its registration extension in `ExpoPico6Module.kt`.
4. For member functions, add the native `Function` extension in the matching Kotlin package (for example `Rotation3DFunctions.kt`) and the method that forwards to it in the matching TypeScript file.
