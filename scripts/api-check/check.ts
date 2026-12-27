import { execFile } from "node:child_process";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";

import { compare } from "./compare.ts";
import { differences } from "./differences.ts";
import { readKotlin } from "./kotlin.ts";
import { readTypeScript } from "./typescript.ts";

const REPOSITORY =
  "https://artifact.bytedance.com/repository/Volcengine/com/pico/spatial";
const root = path.resolve(import.meta.dirname, "../..");

/** Reads a version from the file that pins it. */
async function pinned(file: string, pattern: RegExp): Promise<string> {
  const version = pattern.exec(await readFile(path.join(root, file), "utf8"));
  if (!version?.[1]) throw new Error(`No version in ${file}`);
  return version[1];
}

/** The Kotlin sources of an SDK library, downloaded once. */
async function sources(library: string, version: string): Promise<string> {
  const cache = path.join(root, "node_modules/.cache/pico-sdk");
  const name = `${path.basename(library)}-${version}-sources.jar`;
  const jar = path.join(cache, `${path.dirname(library)}-${name}`);
  if (!(await stat(jar).catch(() => undefined))) {
    const response = await fetch(`${REPOSITORY}/${library}/${version}/${name}`);
    if (!response.ok) throw new Error(`${response.status} for ${response.url}`);
    await mkdir(cache, { recursive: true });
    await writeFile(jar, Buffer.from(await response.arrayBuffer()));
  }
  const { stdout } = await promisify(execFile)(
    "unzip",
    ["-p", jar, "*com/pico/*.kt"],
    { maxBuffer: 2 ** 26 },
  );
  return stdout;
}

const [sdkVersion, composeVersion] = await Promise.all([
  pinned("packages/ui/android/build.gradle", /bomVersion'\) \?: '([^']+)'/),
  pinned(
    "packages/compose-compat/plugin/src/index.ts",
    /COMPOSE_FORK = "([^"]+)"/,
  ),
]);
const kotlin = await Promise.all([
  ...[
    "core/core",
    "foundation/foundation",
    "ui/design",
    "ui/foundation",
    "ui/platform",
  ].map((library) => sources(library, sdkVersion)),
  sources("ui/ui-graphics-android", composeVersion),
]);
const comparison = compare(readKotlin(kotlin.join("\n")), readTypeScript(root));

const problems = new Set(
  [...comparison.values()].flat().flatMap(({ problem }) => problem ?? []),
);
const accepted = new Map(Object.entries(differences));
const open = problems.difference(new Set(accepted.keys()));
const outdated = new Set(accepted.keys()).difference(problems);

const requested = process.argv.slice(2);
for (const [subject, rows] of comparison) {
  const [subjectName = ""] = subject.split("(");
  if (
    !requested.includes(subjectName) &&
    !rows.some(({ problem = "" }) => open.has(problem))
  ) {
    continue;
  }
  console.log(`\n${subject}`);
  for (const { name, sdk = "(none)", ours = "(none)", problem } of rows) {
    const reason = accepted.get(problem ?? "");
    const mark = !problem ? "✓" : reason ? "~" : "✗";
    console.log(`${mark} ${problem ?? name}${reason ? ` (${reason})` : ""}`);
    console.log(`    PICO: ${sdk}\n    here: ${ours}`);
  }
}
if (outdated.size > 0) {
  console.log("\nNo longer different, so delete from differences.ts:");
  for (const difference of outdated) console.log(`  ${difference}`);
}
if (open.size > 0 || outdated.size > 0) process.exitCode = 1;
else console.log(`\n✓ The API matches PICO Spatial SDK ${sdkVersion}`);
