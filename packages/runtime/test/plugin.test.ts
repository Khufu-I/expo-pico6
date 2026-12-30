import assert from "node:assert/strict";
import { test } from "node:test";
import { AndroidConfig } from "expo/config-plugins";

import {
  addLaunchToMainApplication,
  mainActivitySource,
  setExperimentalApi,
} from "../plugin/build/index.js";

test("launches the spatial app once, after React Native is loaded", () => {
  const src =
    "package a.b\n\nclass X {\n  loadReactNative(this)\n  ApplicationLifecycleDispatcher.onApplicationCreate(this)\n}";
  const out = addLaunchToMainApplication(src);
  assert.ok(out.indexOf("launch(::mainApp)") > out.indexOf("loadReactNative"));
  assert.equal(addLaunchToMainApplication(out), out);
  assert.throws(() => addLaunchToMainApplication("package a"), /Unrecognized/);
});

test("MainActivity keeps its package", () => {
  assert.match(
    mainActivitySource("package a.b"),
    /^package a\.b\n[\s\S]*class MainActivity : PicoSpatialActivity\(\)/,
  );
});

test("experimentalApi can be turned on and off again", () => {
  const manifest = {
    manifest: {
      $: { "xmlns:android": "http://schemas.android.com/apk/res/android" },
      queries: [],
      application: [{ $: { "android:name": ".MainApplication" } }],
    },
  };
  const metaData = () =>
    AndroidConfig.Manifest.getMainApplicationMetaDataValue(
      manifest,
      "pico.spatial.use_experimental_api",
    );
  setExperimentalApi(manifest, true);
  assert.equal(metaData(), "1");
  setExperimentalApi(manifest, false);
  assert.equal(metaData(), null);
});
