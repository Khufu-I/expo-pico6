const assert = require('node:assert/strict');
const { test } = require('node:test');
const { createRequire: nodeRequire } = require('node:module');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

// The build is ESM for Metro; compile the two pure modules to CommonJS for Node.
function load(file) {
  const src = readFileSync(path.join(__dirname, '../src', file), 'utf8');
  const { outputText } = ts.transpileModule(src, { compilerOptions: { module: 'CommonJS', target: 'ES2022' } });
  const module = { exports: {} };
  new Function('require', 'exports', 'module', outputText)(
    nodeRequire(path.join(__dirname, '../src', file)), module.exports, module);
  return module.exports;
}
const { evaluateBundle } = load('runtime/evaluate.ts');
const { resolveRotation } = load('geometry.ts');
const React = require('react');
const jsxRuntime = require('react/jsx-runtime');
const modules = { react: React, 'react/jsx-runtime': jsxRuntime };

test('evaluates a CommonJS bundle', () => {
  const C = evaluateBundle(`const { jsx } = require('react/jsx-runtime'); module.exports = () => jsx('a', { id: 'x' });`, modules);
  assert.equal(C().props.id, 'x');
});

test('transforms JSX with ES imports on the device', () => {
  const C = evaluateBundle(`import { useState } from 'react';\nexport default function App() { return <a id="y">{typeof useState}</a>; }`, modules, 'jsx');
  const el = C();
  assert.equal(el.props.id, 'y');
  assert.equal(el.props.children, 'function');
});

test('rejects modules outside the allowlist, including inherited names', () => {
  for (const id of ['fs', 'react-native', 'constructor', '__proto__']) {
    assert.throws(() => evaluateBundle(`require(${JSON.stringify(id)})`, modules), /not allowed/);
  }
});

test('rejects bundles that do not export a component', () => {
  assert.throws(() => evaluateBundle(`exports.value = 1`, modules), /must export a component/);
  assert.throws(() => evaluateBundle(`module.exports = null`, modules), /must export a component/);
});

test('accepts memo components', () => {
  assert.ok(evaluateBundle(`module.exports = require('react').memo(() => null)`, modules));
});

test('resolves axes and pivots to PICO coordinates', () => {
  assert.deepEqual(resolveRotation({ degree: 12, axis: 'NegY', pivot: 'Left' }), {
    degree: 12, axis: { x: 0, y: -1, z: 0 }, pivot: { x: 0, y: 0.5, z: 0.5 } });
  assert.deepEqual(resolveRotation({ degree: 1, axis: 'X' }).pivot, { x: 0.5, y: 0.5, z: 0.5 });
});
