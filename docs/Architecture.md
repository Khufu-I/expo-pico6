# Architecture

```
@expo-pico6/ui              components, modifiers, spatial assets
  └─ @expo-pico6/runtime          activity, window, manifest
       └─ @expo-pico6/compose-compat    Compose fork workarounds
```

## Where code belongs

| Change                                              | Package          |
| --------------------------------------------------- | ---------------- |
| Component, modifier or asset handling               | `ui`             |
| App launch, window settings, React Native lifecycle | `runtime`        |
| Anything needed only because PICO forks Compose     | `compose-compat` |
| Demos and development tools                         | `apps/example`   |

The base packages change for different reasons: `compose-compat` follows Compose and PICO Spatial SDK versions, while `runtime` follows Expo and React Native.

## Package layout

| Path                            | Contents                                                             |
| ------------------------------- | -------------------------------------------------------------------- |
| `android/`                      | Kotlin library, autolinked by Expo                                   |
| `plugin/`                       | Expo config plugin, loaded through `app.plugin.ts`                   |
| `patches/`                      | Patches for other packages, applied with `patch-package --patch-dir` |
| `src/`                          | TypeScript API (`ui` only)                                           |
| `compose-compat-gradle-plugin/` | Build-time bytecode rewrite (`compose-compat` only)                  |
| `test/`                         | Node tests                                                           |

Each patch exists once, in the package that needs it. A package's config plugin checks its own patches and applies the plugin of the package below it.

Android libraries need distinct namespaces: `expo.modules.pico6`, `expo.modules.pico6.runtime` and `expo.modules.pico6.compat`.

## Publishing

All packages are `private` for now. To publish them:

1. Own the `expo-pico6` organization on npm.
2. Remove `"private": true` from the package.
3. Publish `compose-compat`, then `runtime`, then `ui`, with `npm publish --workspace packages/<name> --access public`. `ui` can't be installed until the other two are published.
