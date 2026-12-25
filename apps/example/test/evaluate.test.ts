import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";

import * as React from "react";
import * as jsxRuntime from "react/jsx-runtime";

import { evaluateBundle } from "../src/dynamic/evaluate.ts";

// Metro provides `require`, which evaluate.ts uses to load sucrase on first use.
globalThis.require = createRequire(import.meta.url);

/** Calls a function component directly, without a renderer. */
const render = (component: React.ComponentType) =>
  (component as () => React.ReactElement<Record<string, unknown>>)();

const modules = { react: React, "react/jsx-runtime": jsxRuntime };

test("evaluates a CommonJS bundle", () => {
  const C = evaluateBundle(
    `const { jsx } = require('react/jsx-runtime'); module.exports = () => jsx('a', { id: 'x' });`,
    modules,
  );
  assert.equal(render(C).props.id, "x");
});

test("transforms JSX with ES imports on the device", () => {
  const C = evaluateBundle(
    `import { useState } from 'react';\nexport default function App() { return <a id="y">{typeof useState}</a>; }`,
    modules,
    "jsx",
  );
  const el = render(C);
  assert.equal(el.props.id, "y");
  assert.equal(el.props.children, "function");
});

test("rejects modules outside the allowlist, including inherited names", () => {
  for (const id of ["fs", "react-native", "constructor", "__proto__"]) {
    assert.throws(
      () => evaluateBundle(`require(${JSON.stringify(id)})`, modules),
      /not allowed/,
    );
  }
});

test("rejects bundles that do not export a component", () => {
  assert.throws(
    () => evaluateBundle(`exports.value = 1`, modules),
    /must export a component/,
  );
  assert.throws(
    () => evaluateBundle(`module.exports = null`, modules),
    /must export a component/,
  );
});

test("accepts memo components", () => {
  assert.ok(
    evaluateBundle(
      `module.exports = require('react').memo(() => null)`,
      modules,
    ),
  );
});
