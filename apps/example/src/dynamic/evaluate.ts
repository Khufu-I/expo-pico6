import type { ComponentType } from "react";

export type ModuleRegistry = Readonly<Record<string, unknown>>;
export type BundleFormat = "js" | "jsx";

/** `require` limited to a frozen allowlist. */
export function createRequire(
  modules: ModuleRegistry,
): (id: string) => unknown {
  const allowed = Object.freeze({ ...modules });
  return (id) => {
    if (!Object.hasOwn(allowed, id)) {
      throw new Error(
        `Dynamic bundle required "${id}", which is not allowed. Available: ${Object.keys(allowed).join(", ")}`,
      );
    }
    return allowed[id];
  };
}

/** JSX (and ES module syntax) to CommonJS. Loaded on first use, so plain JS bundles don't pay for it. */
export function transformJsx(code: string): string {
  const { transform } = require("sucrase") as typeof import("sucrase");
  return transform(code, {
    transforms: ["jsx", "imports"],
    jsxRuntime: "automatic",
    production: true,
  }).code;
}

/**
 * Evaluates a CommonJS bundle and returns its default export.
 *
 * `new Function` is used because Hermes's `eval` only sees the global scope. The allowlist limits
 * imports, not globals such as `fetch`: this is not a security boundary, so only run trusted code.
 */
export function evaluateBundle(
  code: string,
  modules: ModuleRegistry,
  format: BundleFormat = "js",
): ComponentType<any> {
  const source = format === "jsx" ? transformJsx(code) : code;
  const module = { exports: {} as any };
  const factory = new Function("require", "exports", "module", source);
  factory(createRequire(modules), module.exports, module);
  const component = module.exports?.default ?? module.exports;
  const isComponent =
    typeof component === "function" ||
    (typeof component === "object" &&
      component !== null &&
      "$$typeof" in component);
  if (!isComponent) {
    throw new Error(
      "A dynamic bundle must export a component, as `module.exports` or `exports.default`.",
    );
  }
  return component;
}
