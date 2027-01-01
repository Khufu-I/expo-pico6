# Contributing to @expo-pico6/ui

Follow this guide together with the repository's [Contributing.md](../../Contributing.md) when changing `packages/ui`.

## API Changes

Follow the [API Design Guide](./docs/ApiDesign.md), including its checklist, when adding or changing an API.

## Pull Request Descriptions

When a pull request adds, changes or removes public API, show the PICO Spatial SDK code and the equivalent `@expo-pico6/ui` code in its description, so reviewers can compare them:

````md
### PICO Spatial SDK (Kotlin)

```kotlin
Box(
  modifier = Modifier.backgroundMaterial(
    enable = true,
    style = Material.Thick,
    highlight = MaterialHighlight.Visible,
  )
)
```

[API reference](link to the API's page in the PICO Spatial SDK docs)

### `@expo-pico6/ui` (TypeScript)

```tsx
<Box
  modifiers={[
    backgroundMaterial(true, Material.Thick, MaterialHighlight.Visible),
  ]}
/>
```
````

- Both examples do the same thing, with the same values and in the same order, and use the API as it is after the pull request.
- Check the Kotlin against the PICO Spatial SDK version pinned in [`android/build.gradle`](./android/build.gradle), and link the API reference for that version. Don't write signatures from memory.
- Cover each API the pull request changes. Use a pair of examples per use case if one pair can't show them all.
- If the two differ in more than syntax, explain why in the description, and list the difference in [`README.md`](./README.md).
- When removing an API that PICO Spatial SDK doesn't have, show what to use instead.
- Mark breaking changes with **Breaking:**.

### When the APIs differ

Start from the difference, and give the reason. For example (all differences are listed in [`README.md`](./README.md#differences-from-pico-spatial-sdk-634)):

`@expo/ui` passes modifiers as an array.

```kotlin
Box(modifier = Modifier.offset(24.dp).backgroundMaterial(style = Material.Thick))
```

```tsx
<Box modifiers={[offset(24), backgroundMaterial(true, Material.Thick)]} />;
```

Leave the examples out when the public API and its behaviour stay the same, such as for refactoring, tests and docs.
