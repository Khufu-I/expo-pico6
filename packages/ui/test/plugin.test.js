const assert = require('node:assert/strict');
const { test } = require('node:test');
const { upsertBlock, projectGradleBlock } = require('../plugin/build/compose-compat');
const { addLaunchToMainApplication, mainActivitySource } = require('../plugin/build/runtime');

test('generated blocks are idempotent and replaceable', () => {
  const once = upsertBlock('a', 'x', 'one');
  assert.equal(upsertBlock(once, 'x', 'one'), once);
  const changed = upsertBlock(once, 'x', 'two');
  assert.ok(changed.includes('two') && !changed.includes('one'));
});

test('substitutes every forked Compose artifact', () => {
  assert.equal(projectGradleBlock().match(/substitute module/g).length, 8);
});

test('launches the spatial app once, after React Native is loaded', () => {
  const src = 'package a.b\n\nclass X {\n  loadReactNative(this)\n  ApplicationLifecycleDispatcher.onApplicationCreate(this)\n}';
  const out = addLaunchToMainApplication(src);
  assert.ok(out.indexOf('launch(::mainApp)') > out.indexOf('loadReactNative'));
  assert.equal(addLaunchToMainApplication(out), out);
  assert.throws(() => addLaunchToMainApplication('package a'), /Unrecognized/);
});

test('MainActivity keeps its package', () => {
  assert.match(mainActivitySource('package a.b'), /^package a\.b\n[\s\S]*class MainActivity : PicoSpatialActivity\(\)/);
});
