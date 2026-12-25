import assert from "node:assert/strict";
import { test } from "node:test";

import {
  addLaunchToMainApplication,
  mainActivitySource,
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
