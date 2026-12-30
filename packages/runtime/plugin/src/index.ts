import fs from "node:fs";
import path from "node:path";
import withComposeCompat, { upsertBlock } from "@expo-pico6/compose-compat";
import {
  AndroidConfig,
  type ConfigPlugin,
  createRunOncePlugin,
  withAndroidManifest,
  withAppBuildGradle,
  withGradleProperties,
  withMainActivity,
  withMainApplication,
} from "expo/config-plugins";

import pkg from "../../package.json";

export { upsertBlock };

export type RuntimePluginProps = {
  /** PICO Spatial SDK BOM version. */
  bomVersion?: string;
  /** Default window size in dp, as `WIDTHxHEIGHT`. */
  defaultWindowSize?: `${number}x${number}`;
  /** Render the system frosted-glass background behind the window. */
  materialBackground?: boolean;
  /** Allow the experimental APIs of PICO Spatial SDK, which throw otherwise. */
  experimentalApi?: boolean;
  /** ABIs to build. PICO headsets are arm64; add x86_64 for an x86 emulator. */
  architectures?: string[];
};

const TAG = pkg.name;

const DEFAULT_BOM = "6.3.4";

const withGradle: ConfigPlugin<RuntimePluginProps> = (config, props) => {
  const bom = props.bomVersion ?? DEFAULT_BOM;
  config = withAppBuildGradle(config, (c) => {
    c.modResults.contents = upsertBlock(
      c.modResults.contents,
      "dependencies",
      `
dependencies {
  implementation(platform("com.pico.spatial:bom:${bom}"))
  implementation("com.pico.spatial.core:core")
  implementation("com.pico.spatial.ui:platform")
  implementation("com.pico.spatial.ui:foundation")
  implementation("com.pico.spatial.ui:design")
}`,
    );
    return c;
  });
  return withGradleProperties(config, (c) => {
    const set = (key: string, value: string) => {
      const found = c.modResults.find(
        (p) => p.type === "property" && p.key === key,
      );
      if (found?.type === "property") found.value = value;
      else c.modResults.push({ type: "property", key, value });
    };
    set(
      "reactNativeArchitectures",
      (props.architectures ?? ["arm64-v8a"]).join(","),
    );
    set("picoSpatial.bomVersion", bom);
    return c;
  });
};

type MetaData = {
  $: {
    "android:name": string;
    "android:value"?: string;
    "android:resource"?: string;
  };
};

const withSpatialManifest: ConfigPlugin<RuntimePluginProps> = (config, props) =>
  withAndroidManifest(config, (c) => {
    const activity = AndroidConfig.Manifest.getMainActivityOrThrow(
      c.modResults,
    ) as AndroidConfig.Manifest.ManifestActivity & { "meta-data"?: MetaData[] };
    activity.$["android:theme"] = "@style/Theme.PicoSpatialApp";
    // A spatial window has no screen orientation to lock.
    delete activity.$["android:screenOrientation"];
    const meta: Record<string, string> = {
      "pico.spatial.windowcontainer.id": "Main",
      "pico.spatial.windowcontainer.style": "1", // planar
      "pico.spatial.windowcontainer.defaultsize":
        props.defaultWindowSize ?? "1280x720",
      "pico.spatial.windowcontainer.resizetype": "1", // content min size
      "pico.spatial.windowcontainer.worldscaletype": "1", // dynamic
      "pico.spatial.windowcontainer.materialbackground":
        (props.materialBackground ?? true) ? "1" : "0",
    };
    const others = (activity["meta-data"] ?? []).filter(
      (m) => !(m.$["android:name"] in meta),
    );
    activity["meta-data"] = [
      ...others,
      ...Object.entries(meta).map(([name, value]) => ({
        $: { "android:name": name, "android:value": value },
      })),
    ];
    setExperimentalApi(c.modResults, props.experimentalApi ?? false);
    return c;
  });

const EXPERIMENTAL_API = "pico.spatial.use_experimental_api";

export function setExperimentalApi(
  manifest: AndroidConfig.Manifest.AndroidManifest,
  enabled: boolean,
): void {
  const app = AndroidConfig.Manifest.getMainApplicationOrThrow(manifest);
  if (enabled)
    AndroidConfig.Manifest.addMetaDataItemToMainApplication(
      app,
      EXPERIMENTAL_API,
      "1",
    );
  else
    AndroidConfig.Manifest.removeMetaDataItemFromMainApplication(
      app,
      EXPERIMENTAL_API,
    );
}

export function addLaunchToMainApplication(src: string): string {
  if (src.includes("launch(::mainApp)")) return src;
  const anchor = "ApplicationLifecycleDispatcher.onApplicationCreate(this)";
  if (!src.includes(anchor))
    throw new Error(
      `[${TAG}] Unrecognized MainApplication.kt: "${anchor}" not found.`,
    );
  return src
    .replace(anchor, `${anchor}\n    launch(::mainApp)`)
    .replace(
      /^(package .*)$/m,
      "$1\n\nimport com.pico.spatial.ui.foundation.dsl.launch\nimport expo.modules.pico6.runtime.mainApp",
    );
}

export function mainActivitySource(packageLine: string): string {
  return `${packageLine}

import expo.modules.pico6.runtime.PicoSpatialActivity

/** PICO OS starts the default window through this activity; the UI is declared in \`mainApp\`. */
class MainActivity : PicoSpatialActivity()
`;
}

const withBootstrap: ConfigPlugin = (config) => {
  config = withMainApplication(config, (c) => {
    c.modResults.contents = addLaunchToMainApplication(c.modResults.contents);
    return c;
  });
  return withMainActivity(config, (c) => {
    const line = c.modResults.contents.match(/^package .*$/m)?.[0];
    if (!line)
      throw new Error(`[${TAG}] No package declaration in MainActivity.`);
    c.modResults.contents = mainActivitySource(line);
    return c;
  });
};

/** Fails prebuild early instead of crashing on launch when `expo-modules-core` is not patched. */
const withRuntimePreflight: ConfigPlugin = (config) =>
  withAndroidManifest(config, (c) => {
    const root = c.modRequest.projectRoot;
    const expoPkg = require.resolve("expo/package.json", { paths: [root] });
    const core = path.dirname(
      require.resolve("expo-modules-core/package.json", {
        paths: [path.dirname(expoPkg)],
      }),
    );
    const appContext = fs.readFileSync(
      path.join(
        core,
        "android/src/main/java/expo/modules/kotlin/AppContext.kt",
      ),
      "utf8",
    );
    if (/is AppCompatActivity\b/.test(appContext)) {
      throw new Error(
        `[${TAG}] expo-modules-core is not patched. PICO's launch activity is a FragmentActivity, and the ` +
          `stock package crashes on resume unless it gets an AppCompatActivity. Run: ` +
          `patch-package --patch-dir node_modules/${TAG}/patches`,
      );
    }
    return c;
  });

// biome-ignore lint/suspicious/noConfusingVoidType: `void` lets the plugin be called without options.
const withPicoRuntime: ConfigPlugin<RuntimePluginProps | void> = (
  config,
  props,
) => {
  const p = props ?? {};
  config = withComposeCompat(config);
  config = withRuntimePreflight(config);
  config = withGradle(config, p);
  config = withSpatialManifest(config, p);
  return withBootstrap(config);
};

export default createRunOncePlugin(withPicoRuntime, TAG, pkg.version);
