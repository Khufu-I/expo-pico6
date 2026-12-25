# @expo-pico6/compose-compat

Makes Expo and Material3 work with PICO's fork of Jetpack Compose.

PICO Spatial SDK 6.3.4 replaces parts of Compose with its own fork. The fork is based on Compose 1.10, while Expo needs a Material3 built against 1.12. Each workaround below covers part of that gap.

Apps that use [`@expo-pico6/ui`](../ui/README.md) or [`@expo-pico6/runtime`](../runtime/README.md) get this package and its plugin automatically. It has no options and no JavaScript API.

## Workarounds

| Workaround              | Where                           | Why                                                                                                                                       | Remove when                     |
| ----------------------- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| Dependency substitution | `plugin/`                       | The fork contains the same classes as AndroidX `ui`, `ui-graphics`, `ui-text` and `foundation`. Having both fails with duplicate classes. | PICO stops shipping a fork      |
| Bytecode rewrite        | `compose-compat-gradle-plugin/` | Material3 calls 13 Compose methods the fork lacks, which would throw `NoSuchMethodError`.                                                 | The fork reaches Compose 1.12   |
| `LocalLocale`           | `android/`                      | Replacement for one of those methods, called by the rewritten code                                                                        | The fork reaches Compose 1.12   |
| `@expo/ui` patch        | `patches/`                      | `@expo/ui` uses `KeyboardType.PasswordVisible`, which the fork lacks. The patch uses `Password` instead.                                  | The fork adds `PasswordVisible` |

`@expo/ui` must also be built from source, so that it compiles against the fork. Prebuild fails if that setting or the patch is missing.

## Changing the bytecode rewrite

`ComposeCompatVisitorFactory` rewrites only classes in `androidx.compose.material3`. Every rewrite must leave the stack as the original call did, because existing stack frames are copied.

It refers to `ComposeCompat.kt` by class name. If you move or rename that file, update the `COMPAT` constant too: the compiler won't catch a mismatch.

Keep the plugin's folder name unique. Gradle identifies included builds by folder, and React Native already has one named `gradle-plugin`.
