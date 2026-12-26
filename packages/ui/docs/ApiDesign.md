# API Design Guide

`@expo-pico6/ui` wraps PICO Spatial SDK APIs so developers can follow the official PICO Spatial SDK documentation and write nearly identical TypeScript.

## Principles

1. **Match PICO names, order, and defaults.** Function names, component names, parameter names, parameter order, and default values should match the PICO Spatial SDK version pinned in [`android/build.gradle`](../android/build.gradle).
2. **Use function parameters for modifiers.** Mirror PICO's Kotlin modifier signatures with positional parameters instead of wrapping arguments in a custom options object.
3. **Use named types instead of raw strings.** Whenever PICO defines an enum, sealed class, or companion constants, export a matching named type and value object in TypeScript rather than accepting plain string literals.
4. **Cover the full enum surface.** Include every value defined by the pinned PICO SDK version (for example `Material.None`, not just the blurred styles).
5. **Document every intentional deviation.** Only diverge where Expo or `@expo/ui` forces it (for example `zOffset`, because `@expo/ui` already owns `offset` for `x` and `y`), and record it in [`README.md`](../README.md).

## Named Types Pattern

Use a **branded `as const` object** rather than a TypeScript `enum` or a plain string union:

```ts
// src/types.ts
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
- **Compatible with the toolchain:** `as` assertions are erasable syntax, so they work with Node's native TypeScript runner (`node --test`), `tsc --declaration`, and Biome. TypeScript `enum` does not work with Node's type stripping.
- **Zero bridge overhead:** At runtime `Material.Thick === "Thick"`, so values serialize directly over the Expo native bridge without conversion.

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
// src/modifiers/index.ts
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

## Translating Kotlin-Only Features

| Kotlin / Compose feature                                                        | TypeScript convention                                                                                                                       |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `enum class` / companion constants (`Material.Thick`, `NormalizedPoint3D.Left`) | Branded `as const` object + type of the same name in `src/types.ts`                                                                         |
| `Dp` parameters (`24.dp`)                                                       | Plain `number` in dp (documented in JSDoc)                                                                                                  |
| `Set<ViewPoint>`                                                                | `readonly ViewPoint[]` (serializes directly over the native bridge; Kotlin deduplicates into a `Set`)                                       |
| Modifier overloads with defaults                                                | Single function with matching positional parameters and defaults                                                                            |
| Operator overloads (e.g. `-RotationAxis3D.Y`)                                   | Use PICO-equivalent values (e.g. negative `degree` or explicit coordinates) rather than inventing enum names that do not exist in PICO docs |
| Trailing `@Composable` content lambdas                                          | `children` for single-slot containers; keep prop names aligned with PICO's slot names for multi-slot components                             |

## Checklist for Adding or Updating an API

1. Check the exact signature and enum values in the PICO Spatial SDK docs for the pinned `bomVersion`.
2. Add or update branded types in `src/types.ts` (re-exported by `src/index.ts`).
3. Add or update the modifier in `src/modifiers/index.ts` or component in `src/components/index.tsx`.
4. Add or update the Kotlin `Enumerable`, `@OptimizedRecord` / `@OptimizedComposeProps`, and `ExpoPico6Module` / `SpatialViews` binding.
