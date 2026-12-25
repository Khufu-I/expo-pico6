# Upgrading

## Expo or React Native

1. Regenerate both patches if `expo-modules-core` or `@expo/ui` changed. Their file names contain the version they were made for.
2. Check whether Material3 calls new Compose methods that the fork lacks. The build doesn't detect this: it appears as `NoSuchMethodError` at runtime.
3. Check that prebuild still recognizes `MainApplication.kt`.
4. Set the Kotlin version in `packages/compose-compat/compose-compat-gradle-plugin/build.gradle` to the one `expo-modules-core/expo-module-gradle-plugin` uses.

To regenerate a patch, edit the package in `node_modules`, then run for example:

```sh
npx patch-package @expo/ui --patch-dir packages/compose-compat/patches
```

## PICO Spatial SDK

Update these together:

- `DEFAULT_BOM` in `packages/runtime/plugin/src/index.ts`
- `COMPOSE_FORK` in `packages/compose-compat/plugin/src/index.ts`, to the version the new BOM is built against
- the fallback version in each package's `android/build.gradle`

Then check whether any [workaround](../packages/compose-compat/README.md#workarounds) can be removed.

After any upgrade, run the [device checks](../Contributing.md#device-checks).
