import {
  AndroidConfig,
  type ConfigPlugin,
  createRunOncePlugin,
  withAndroidManifest,
  withAppBuildGradle,
  withGradleProperties,
  withMainActivity,
  withMainApplication,
  withProjectBuildGradle,
  withSettingsGradle,
} from 'expo/config-plugins';
import fs from 'node:fs';
import path from 'node:path';

import pkg from '../../package.json';

export type RuntimePluginProps = {
  /** PICO Spatial SDK BOM version. */
  bomVersion?: string;
  /** Default window size in dp, as `WIDTHxHEIGHT`. */
  defaultWindowSize?: `${number}x${number}`;
  /** Render the system frosted-glass background behind the window. */
  materialBackground?: boolean;
  /** ABIs to build. PICO headsets are arm64; add x86_64 for an x86 emulator. */
  architectures?: string[];
};

export type UiPluginProps = RuntimePluginProps & {
  /** Path (relative to the app root) of a PICO Spatial Tools module compiling `.bundle` assets. */
  editorAssetPath?: string;
};

const DEFAULT_BOM = '6.3.4';
/** Version of PICO's Compose fork that BOM 6.3.4 is built against (see its published POMs). */
const COMPOSE_FORK = '2.2.3';

const TAG = 'expo-pico6';

/** Inserts or replaces a block delimited by generated markers, so prebuild is idempotent. */
export function upsertBlock(src: string, id: string, block: string): string {
  const start = `// @generated begin ${TAG}-${id}`;
  const end = `// @generated end ${TAG}-${id}`;
  const body = `${start}\n${block.trim()}\n${end}`;
  const from = src.indexOf(start);
  if (from === -1) return `${src.trimEnd()}\n\n${body}\n`;
  const to = src.indexOf(end, from);
  if (to === -1) throw new Error(`[${TAG}] Unterminated generated block "${id}".`);
  return src.slice(0, from) + body + src.slice(to + end.length);
}

export function projectGradleBlock(): string {
  const swaps = [
    ['androidx.compose.ui:ui', 'com.pico.spatial.ui:ui'],
    ['androidx.compose.ui:ui-graphics', 'com.pico.spatial.ui:ui-graphics'],
    ['androidx.compose.ui:ui-text', 'com.pico.spatial.ui:ui-text'],
    ['androidx.compose.foundation:foundation', 'com.pico.spatial.ui.foundation:foundation'],
  ]
    .flatMap(([from, to]) => [
      [from, to],
      [`${from}-android`, `${to}-android`],
    ])
    .map(
      ([from, to]) =>
        `      substitute module('${from}') using module('${to}:${COMPOSE_FORK}') because 'PICO ships a fork of these classes'`
    )
    .join('\n');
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
    if (c.modResults.language !== 'groovy') throw new Error(`[${TAG}] Only Groovy build.gradle is supported.`);
    c.modResults.contents = upsertBlock(c.modResults.contents, 'repositories', projectGradleBlock());
    return c;
  });

const withGradle: ConfigPlugin<RuntimePluginProps> = (config, props) => {
  const bom = props.bomVersion ?? DEFAULT_BOM;
  config = withAppBuildGradle(config, (c) => {
    c.modResults.contents = upsertBlock(
      c.modResults.contents,
      'dependencies',
      `
dependencies {
  implementation(platform("com.pico.spatial:bom:${bom}"))
  implementation("com.pico.spatial.core:core")
  implementation("com.pico.spatial.ui:platform")
  implementation("com.pico.spatial.ui:foundation")
  implementation("com.pico.spatial.ui:design")
}`
    );
    return c;
  });
  return withGradleProperties(config, (c) => {
    const set = (key: string, value: string) => {
      const found = c.modResults.find((p) => p.type === 'property' && p.key === key);
      if (found?.type === 'property') found.value = value;
      else c.modResults.push({ type: 'property', key, value });
    };
    set('reactNativeArchitectures', (props.architectures ?? ['arm64-v8a']).join(','));
    set('picoSpatial.bomVersion', bom);
    return c;
  });
};

/** Keeps spatial model and texture files uncompressed in the APK. */
const withSpatialAssets: ConfigPlugin<UiPluginProps> = (config, { editorAssetPath }) =>
  withAppBuildGradle(config, (c) => {
    const editor = editorAssetPath ? `\ndependencies {\n  implementation project(':editor-asset')\n}` : '';
    c.modResults.contents = upsertBlock(
      c.modResults.contents,
      'assets',
      `
android {
  androidResources { noCompress += ['bundle', 'ktx'] }
}${editor}`
    );
    return c;
  });

const withEditorAsset: ConfigPlugin<UiPluginProps> = (config, { editorAssetPath }) => {
  if (!editorAssetPath) return config;
  return withSettingsGradle(config, (c) => {
    const rel = path.relative(
      c.modRequest.platformProjectRoot,
      path.resolve(c.modRequest.projectRoot, editorAssetPath)
    );
    c.modResults.contents = upsertBlock(
      c.modResults.contents,
      'editor-asset',
      `include ':editor-asset'\nproject(':editor-asset').projectDir = new File(rootDir, '${rel}')`
    );
    return c;
  });
};

type MetaData = { $: { 'android:name': string; 'android:value'?: string; 'android:resource'?: string } };

const withSpatialManifest: ConfigPlugin<RuntimePluginProps> = (config, props) =>
  withAndroidManifest(config, (c) => {
    const activity = AndroidConfig.Manifest.getMainActivityOrThrow(
      c.modResults
    ) as AndroidConfig.Manifest.ManifestActivity & { 'meta-data'?: MetaData[] };
    activity.$['android:theme'] = '@style/Theme.PicoSpatialApp';
    // A spatial window has no screen orientation to lock.
    delete activity.$['android:screenOrientation'];
    const meta: Record<string, string> = {
      'pico.spatial.windowcontainer.id': 'Main',
      'pico.spatial.windowcontainer.style': '1', // planar
      'pico.spatial.windowcontainer.defaultsize': props.defaultWindowSize ?? '1280x720',
      'pico.spatial.windowcontainer.resizetype': '1', // content min size
      'pico.spatial.windowcontainer.worldscaletype': '1', // dynamic
      'pico.spatial.windowcontainer.materialbackground': (props.materialBackground ?? true) ? '1' : '0',
    };
    const others = (activity['meta-data'] ?? []).filter((m) => !(m.$['android:name'] in meta));
    activity['meta-data'] = [
      ...others,
      ...Object.entries(meta).map(([name, value]) => ({
        $: { 'android:name': name, 'android:value': value },
      })),
    ];
    return c;
  });

export function addLaunchToMainApplication(src: string): string {
  if (src.includes('launch(::mainApp)')) return src;
  const anchor = 'ApplicationLifecycleDispatcher.onApplicationCreate(this)';
  if (!src.includes(anchor)) throw new Error(`[${TAG}] Unrecognized MainApplication.kt: "${anchor}" not found.`);
  return src
    .replace(anchor, `${anchor}\n    launch(::mainApp)`)
    .replace(
      /^(package .*)$/m,
      '$1\n\nimport com.pico.spatial.ui.foundation.dsl.launch\nimport expo.modules.pico6.mainApp'
    );
}

export function mainActivitySource(packageLine: string): string {
  return `${packageLine}

import expo.modules.pico6.PicoSpatialActivity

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
    if (!line) throw new Error(`[${TAG}] No package declaration in MainActivity.`);
    c.modResults.contents = mainActivitySource(line);
    return c;
  });
};

/** Fails prebuild early instead of crashing on launch when `expo-modules-core` is not patched. */
const withRuntimePreflight: ConfigPlugin = (config) =>
  withAndroidManifest(config, (c) => {
    const root = c.modRequest.projectRoot;
    const expoPkg = require.resolve('expo/package.json', { paths: [root] });
    const core = path.dirname(
      require.resolve('expo-modules-core/package.json', { paths: [path.dirname(expoPkg)] })
    );
    const appContext = fs.readFileSync(
      path.join(core, 'android/src/main/java/expo/modules/kotlin/AppContext.kt'),
      'utf8'
    );
    if (/is AppCompatActivity\b/.test(appContext)) {
      throw new Error(
        `[${TAG}] expo-modules-core is not patched. PICO's launch activity is a FragmentActivity, and the ` +
          `stock package crashes on resume unless it gets an AppCompatActivity. Copy ${TAG}/patches into ` +
          `your app's patches/ folder and run patch-package.`
      );
    }
    return c;
  });

/** Fails prebuild early instead of at compile time when `@expo/ui` is not set up for the fork. */
const withComposePreflight: ConfigPlugin = (config) =>
  withAndroidManifest(config, (c) => {
    const root = c.modRequest.projectRoot;
    const uiRoot = path.dirname(require.resolve('@expo/ui/package.json', { paths: [root] }));
    const textField = fs.readFileSync(
      path.join(uiRoot, 'android/src/main/java/expo/modules/ui/textfield/TextFieldShared.kt'),
      'utf8'
    );
    if (/KeyboardType\.PasswordVisible\b/.test(textField)) {
      throw new Error(
        `[${TAG}] @expo/ui is not patched, so it does not compile against PICO's Compose fork. Copy ` +
          `${TAG}/patches into your app's patches/ folder and run patch-package.`
      );
    }
    const app = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
    const fromSource = [
      ...(app.expo?.autolinking?.buildFromSource ?? []),
      ...(app.expo?.autolinking?.android?.buildFromSource ?? []),
    ] as string[];
    if (!fromSource.some((p) => new RegExp(`^(?:${p})$`).test('expo-ui'))) {
      throw new Error(
        `[${TAG}] Add "expo-ui" to expo.autolinking.android.buildFromSource in package.json so that @expo/ui ` +
          `is compiled against PICO's Compose fork.`
      );
    }
    return c;
  });

const withComposeCompat: ConfigPlugin = (config) => withComposeFork(withComposePreflight(config));

const withPicoRuntime: ConfigPlugin<RuntimePluginProps | void> = (config, props) => {
  const p = props ?? {};
  config = withComposeCompat(config);
  config = withRuntimePreflight(config);
  config = withGradle(config, p);
  config = withSpatialManifest(config, p);
  return withBootstrap(config);
};

const withPicoUi: ConfigPlugin<UiPluginProps | void> = (config, props) => {
  const p = props ?? {};
  config = withPicoRuntime(config, p);
  config = withSpatialAssets(config, p);
  return withEditorAsset(config, p);
};

export default createRunOncePlugin(withPicoUi, pkg.name, pkg.version);
