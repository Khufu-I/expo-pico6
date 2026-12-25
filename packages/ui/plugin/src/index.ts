import path from "node:path";
import withPicoRuntime, {
  type RuntimePluginProps,
  upsertBlock,
} from "@expo-pico6/runtime";
import {
  type ConfigPlugin,
  createRunOncePlugin,
  withAppBuildGradle,
  withSettingsGradle,
} from "expo/config-plugins";

import pkg from "../../package.json";

export type UiPluginProps = RuntimePluginProps & {
  /** Path (relative to the app root) of a PICO Spatial Tools module compiling `.bundle` assets. */
  editorAssetPath?: string;
};

/** Keeps spatial model and texture files uncompressed in the APK. */
const withSpatialAssets: ConfigPlugin<UiPluginProps> = (
  config,
  { editorAssetPath },
) =>
  withAppBuildGradle(config, (c) => {
    const editor = editorAssetPath
      ? `\ndependencies {\n  implementation project(':editor-asset')\n}`
      : "";
    c.modResults.contents = upsertBlock(
      c.modResults.contents,
      "assets",
      `
android {
  androidResources { noCompress += ['bundle', 'ktx'] }
}${editor}`,
    );
    return c;
  });

const withEditorAsset: ConfigPlugin<UiPluginProps> = (
  config,
  { editorAssetPath },
) => {
  if (!editorAssetPath) return config;
  return withSettingsGradle(config, (c) => {
    const rel = path.relative(
      c.modRequest.platformProjectRoot,
      path.resolve(c.modRequest.projectRoot, editorAssetPath),
    );
    c.modResults.contents = upsertBlock(
      c.modResults.contents,
      "editor-asset",
      `include ':editor-asset'\nproject(':editor-asset').projectDir = new File(rootDir, '${rel}')`,
    );
    return c;
  });
};

// biome-ignore lint/suspicious/noConfusingVoidType: `void` lets the plugin be called without options.
const withPicoUi: ConfigPlugin<UiPluginProps | void> = (config, props) => {
  const p = props ?? {};
  config = withPicoRuntime(config, p);
  config = withSpatialAssets(config, p);
  return withEditorAsset(config, p);
};

export default createRunOncePlugin(withPicoUi, pkg.name, pkg.version);
