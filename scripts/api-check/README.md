# API check

`npm run api:check` compares what `@expo-pico6/ui` exports with the Kotlin sources of the PICO Spatial SDK version it's built with. It fails on any difference that [`differences.ts`](./differences.ts) doesn't list, and on anything listed there that no longer differs.

```
SpatialPopup
✗ SpatialPopup.onDismissRequest should accept null
    PICO: onDismissRequest: (() -> Unit)?
    here: onDismissRequest: () => void
✓ SpatialPopup.cornerRadius
    PICO: cornerRadius: Dp = 20
    here: cornerRadius?: number = 20
```

`✗` has to be fixed and `~` is a listed difference. To see something that matches, name it: `npm run api:check -- SpatialPopup`.

- **Components, modifiers and enums:** names, whether parameters are optional or accept `null`, and defaults that are plain values. Other types and defaults are only shown.
- **Everything else that's exported:** only that the SDK has the name.

It needs `unzip`, which macOS, Linux and Git Bash have. Behind a proxy, set `NODE_USE_ENV_PROXY=1`.
