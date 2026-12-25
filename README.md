# expo-pico6

Add PICO OS 6 support to Expo, built on `@expo/ui`. Requires Expo SDK 58 (React Native 0.88).

## Packages

| Folder                                                           | Package                      | Purpose                                                            |
| ---------------------------------------------------------------- | ---------------------------- | ------------------------------------------------------------------ |
| [`packages/ui`](./packages/ui/README.md)                         | `@expo-pico6/ui`             | Spatial components and modifiers. The package apps install.        |
| [`packages/runtime`](./packages/runtime/README.md)               | `@expo-pico6/runtime`        | Launches an Expo app in a PICO window.                             |
| [`packages/compose-compat`](./packages/compose-compat/README.md) | `@expo-pico6/compose-compat` | Makes Expo and Material3 work with PICO's fork of Jetpack Compose. |
| [`apps/example`](./apps/example/README.md)                       | not published                | Demo app, also used for device checks.                             |

Each package depends on the one below it. No package is published yet.

## Development

```sh
npm install      # needs Node 22.18 or later; also applies the patches and builds the packages
npm run example  # prebuilds if needed, then runs on a headset or emulator
```

`npm run build`, `npm run typecheck` and `npm test` run in every package.

## Documentation

- [Architecture](./docs/Architecture.md): what belongs in which package, and how to publish them
- [Upgrading](./docs/Upgrading.md): what to re-check when Expo or the PICO Spatial SDK changes
- [Contributing](./Contributing.md): coding style, commits, pull requests and device checks
