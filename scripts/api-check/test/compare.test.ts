import assert from "node:assert/strict";
import { test } from "node:test";

import type { Api, Member } from "../api.ts";
import { compare } from "../compare.ts";
import { readKotlin } from "../kotlin.ts";

const sdk = readKotlin(`
/** A comment with a { brace. */
enum class Material {
    None,
    Thick,
}

object CardDefaults {
    val CornerRadius = 20.dp
}

@Composable
fun Card(
    onClose: (() -> Unit)?,
    cornerRadius: Dp = CardDefaults.CornerRadius,
    content: @Composable () -> Unit,
) {}

internal fun Modifier.hidden() = this

fun Modifier.tilt(degree: Float, style: Material = Material.Thick) = this

fun Modifier.tilt(block: () -> Float) = this
`);

const problems = (api: Record<string, Record<string, Partial<Member>>>) => {
  const ours: Api = new Map(
    Object.entries(api).map(([subject, members]) => [
      subject,
      new Map(
        Object.entries(members).map(([name, member]) => [
          name,
          { text: name, ...member },
        ]),
      ),
    ]),
  );
  return [...compare(sdk, ours).values()]
    .flat()
    .flatMap(({ problem }) => problem ?? []);
};

test("accepts a matching API", () => {
  assert.deepEqual(
    problems({
      Card: {
        onClose: { nullable: true },
        cornerRadius: { optional: true, default: "20" },
        children: { optional: true },
      },
      Material: { None: {}, Thick: {} },
      CardDefaults: { CornerRadius: {} },
    }),
    [],
  );
});

test("reports what differs", () => {
  assert.deepEqual(
    problems({
      Card: {
        onClose: {},
        cornerRadius: { optional: true, default: "8" },
        title: {},
      },
      "tilt(degree, style)": { degree: { optional: true }, style: {} },
      Material: { None: {}, Thin: {} },
      hidden: {},
    }),
    [
      "Card.onClose should accept null",
      "Card.cornerRadius should default to 20",
      "Card.children is missing here",
      "Card.title isn't in PICO's SDK",
      "tilt(degree, style).degree should be required",
      "tilt(degree, style).style should be optional",
      "Material.Thick is missing here",
      "Material.Thin isn't in PICO's SDK",
      "hidden isn't in PICO's SDK",
      "tilt(block) is missing here",
    ],
  );
});
