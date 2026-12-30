# Contributing

## Commits

Keep different kinds of change in separate commits. Don't make the commit description too verbose.

- **Logic and formatting.** Reformatted lines bury the behaviour change in the diff. What auto format does to the lines you already touched is fine, reformatting untouched code is a commit of its own
- **Logic and refactoring.** Moving code and changing what it does at the same time makes the commit hard to read
- **Moving and editing.** A pure move can be reviewed by comparing the two sides, a move that renames or requalifies on the way cannot. Make the edits where the code lives, then move it unchanged
- **Logic and dependency changes.** A package version bump is a separate commit

These practices are described in more detail in [What makes a good git commit](https://www.simplethread.com/what-makes-a-good-git-commit/).

## Pull Requests

If a change spans multiple commits, open a pull request stack rather than a single pull request with all commits. Create one pull request per commit, with the first targeting `main` and each subsequent pull request targeting the branch of the one before it. After opening a pull request, verify that all pull request checks pass. If any check fails, analyze the root cause and fix it.

For changes in `packages/ui`, also follow its [Contributing guide](./packages/ui/Contributing.md), which requires PICO Spatial SDK and `@expo-pico6/ui` code examples in the pull request description when the public API changes.

## Repository Layout

[Architecture](./docs/Architecture.md) explains which package a change belongs in. Update a package's `README.md` in the same pull request as its behaviour, including why any new patch or override exists and when it can be removed.

When a commit implements a PICO Spatial SDK feature, update the [feature parity doc](./docs/FeatureParity.md) in the same commit. Set the feature's status, remove it from the backlog, and note anything left out as a follow-up in its row.

## Coding Style

Run `npm run format` to format the code, and `npm run lint` to check the formatting, lint rules and import order. [Biome](https://biomejs.dev) covers TypeScript, JSON and Markdown, and [ktlint](https://ktlint.github.io) covers Kotlin, configured in `.editorconfig`. ktlint needs Java on your `PATH`. To run only one of them, add `:ts` or `:kotlin` to the command, such as `npm run lint:ts`.

### Kotlin

Use Kotlin instead of Java, targeting the latest Kotlin version supported by the build toolchain. Write elegant, easy-to-understand code that makes good use of modern Kotlin idioms and standard library features—prefer `val` over `var`, use `data class`, `sealed interface`, and `enum class` to model domain types cleanly, and rely on null safety (`?.`, `?:`, `requireNotNull`) rather than `!!`. Favor clear, straightforward control flow over cleverness.

### TypeScript

Use TypeScript instead of JavaScript, targeting the latest TypeScript version supported by the project with strict type checking enabled. Write elegant, easy-to-understand code using modern TypeScript and standard JavaScript features where they improve clarity and safety—prefer ES modules (`import`/`export` and dynamic `import()`) over CommonJS `require`/`module.exports` (except where a tool entrypoint requires CommonJS), and use `const`, `readonly`, discriminated unions, `satisfies`, `as const`, `Object.hasOwn`, optional chaining, and nullish coalescing. Avoid `any`; use `unknown` and narrow types explicitly.

In Node.js code (scripts, plugins, and tests), import built-in modules with the `node:` prefix (`node:fs/promises`, `node:path`, `node:test`, `node:assert/strict`) and prefer modern async/promise-based Node.js APIs (such as `node:fs/promises` with `async`/`await`, built-in `fetch`, and native Node test/TypeScript support) over legacy callback or synchronous variants whenever asynchronous execution is supported.

## Verification

Before opening or updating a pull request, run:

- `npm run lint`
- `npm run build`
- `npm run typecheck` (needs the build, as packages use each other's types)
- `npm test`

## Device Checks

Run [`apps/example`](./apps/example/README.md) on a headset or the PICO emulator:

1. The app launches.
2. The static screen shows depth, material, the model and the subwindow correctly.
3. The dynamic screen's stress button does 50 swaps, each under 150 ms, with flat memory (`adb shell dumpsys meminfo com.example.pico6`).
