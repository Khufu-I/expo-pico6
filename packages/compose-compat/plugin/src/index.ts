import {
  type ConfigPlugin,
  createRunOncePlugin,
  withAndroidManifest,
  withProjectBuildGradle,
} from "expo/config-plugins";
import fs from "node:fs";
import path from "node:path";

import pkg from "../../package.json";
import { upsertBlock } from "./generatedBlock";

export { upsertBlock };

const TAG = pkg.name;

/** Version of PICO's Compose fork that BOM 6.3.4 is built against (see its published POMs). */
const COMPOSE_FORK = "2.2.3";

export function projectGradleBlock(): string {
  const swaps = [
    ["androidx.compose.ui:ui", "com.pico.spatial.ui:ui"],
    ["androidx.compose.ui:ui-graphics", "com.pico.spatial.ui:ui-graphics"],
    ["androidx.compose.ui:ui-text", "com.pico.spatial.ui:ui-text"],
    [
      "androidx.compose.foundation:foundation",
      "com.pico.spatial.ui.foundation:foundation",
    ],
  ]
    .flatMap(([from, to]) => [
      [from, to],
      [`${from}-android`, `${to}-android`],
    ])
    .map(
      ([from, to]) =>
        `      substitute module('${from}') using module('${to}:${COMPOSE_FORK}') because 'PICO ships a fork of these classes'`,
    )
    .join("\n");
  return `
allprojects {
  repositories {
    maven {
      url 'https://artifact.bytedance.com/repository/Volcengine'
      content { includeGroupByRegex 'com\\\\.pico\\\\..*' }
    }
  }
  // PICO's Compose fork contains the same classes as AndroidX Compose. Having both fails with
  // duplicate classes, so every module, @expo/ui included, is built against the fork.
  configurations.configureEach {
    resolutionStrategy.dependencySubstitution {
${swaps}
    }
  }
}`;
}

const withComposeFork: ConfigPlugin = (config) =>
  withProjectBuildGradle(config, (c) => {
    if (c.modResults.language !== "groovy")
      throw new Error(`[${TAG}] Only Groovy build.gradle is supported.`);
    c.modResults.contents = upsertBlock(
      c.modResults.contents,
      "repositories",
      projectGradleBlock(),
    );
    return c;
  });

/** Fails prebuild early instead of at compile time when `@expo/ui` is not set up for the fork. */
const withComposePreflight: ConfigPlugin = (config) =>
  withAndroidManifest(config, (c) => {
    const root = c.modRequest.projectRoot;
    const uiRoot = path.dirname(
      require.resolve("@expo/ui/package.json", { paths: [root] }),
    );
    const textField = fs.readFileSync(
      path.join(
        uiRoot,
        "android/src/main/java/expo/modules/ui/textfield/TextFieldShared.kt",
      ),
      "utf8",
    );
    if (/KeyboardType\.PasswordVisible\b/.test(textField)) {
      throw new Error(
        `[${TAG}] @expo/ui is not patched, so it does not compile against PICO's Compose fork. Run: ` +
          `patch-package --patch-dir node_modules/${TAG}/patches`,
      );
    }
    const app = JSON.parse(
      fs.readFileSync(path.join(root, "package.json"), "utf8"),
    );
    const fromSource = [
      ...(app.expo?.autolinking?.buildFromSource ?? []),
      ...(app.expo?.autolinking?.android?.buildFromSource ?? []),
    ] as string[];
    if (!fromSource.some((p) => new RegExp(`^(?:${p})$`).test("expo-ui"))) {
      throw new Error(
        `[${TAG}] Add "expo-ui" to expo.autolinking.android.buildFromSource in package.json so that @expo/ui ` +
          `is compiled against PICO's Compose fork.`,
      );
    }
    return c;
  });

const withComposeCompat: ConfigPlugin = (config) =>
  withComposeFork(withComposePreflight(config));

export default createRunOncePlugin(withComposeCompat, TAG, pkg.version);
