import { type Api, type Member, plainValue } from "./api.ts";
import type { readKotlin } from "./kotlin.ts";

/** Kotlin parameter names that React spells differently, in every component. */
const PROP_NAMES = new Map([
  ["modifier", "modifiers"],
  ["content", "children"],
]);

export type Row = {
  readonly name: string;
  readonly sdk?: string | undefined;
  readonly ours?: string | undefined;
  /** `Card.onClose should accept null`, which `differences.ts` can accept. */
  readonly problem?: string | undefined;
};

function findProblem(sdk?: Member, ours?: Member): string | undefined {
  if (!ours) return "is missing here";
  if (!sdk) return "isn't in PICO's SDK";
  if (sdk.optional && !ours.optional) return "should be optional";
  if (!sdk.optional && ours.optional) return "should be required";
  if (sdk.nullable && !ours.nullable && !ours.optional) {
    return "should accept null";
  }
  const value = plainValue(sdk.default);
  if (value && ours.default && value !== plainValue(ours.default)) {
    return `should default to ${value}`;
  }
  return undefined;
}

function row(name: string, sdk?: Member, ours?: Member): Row {
  const problem = findProblem(sdk, ours);
  return {
    name,
    sdk: sdk?.text,
    ours: ours?.text,
    problem: problem && `${name} ${problem}`,
  };
}

/** Pairs everything this package exports with the SDK, by component, modifier or enum. */
export function compare(
  { api: sdk, names }: ReturnType<typeof readKotlin>,
  ours: Api,
): Map<string, Row[]> {
  // Overloads of a modifier that this package lacks are differences too.
  const modifier = (subject: string) => /^(.+)\(/.exec(subject)?.[1];
  const modifiers = new Set([...ours.keys()].map(modifier));
  const overloads = [...sdk.keys()].filter(
    (subject) => modifier(subject) && modifiers.has(modifier(subject)),
  );

  return new Map(
    [...new Set([...ours.keys(), ...overloads])].map((subject) => {
      const actual = ours.get(subject);
      const expected = sdk.get(subject);
      if (!actual || (!expected && !names.has(subject))) {
        const [sdk, ours] = [expected, actual].map(
          (members) => members && { text: subject },
        );
        return [subject, [row(subject, sdk, ours)]];
      }

      const wanted = new Map(
        [...(expected ?? [])].map(([name, member]) => [
          (!modifier(subject) && PROP_NAMES.get(name)) || name,
          // Whether children are optional is up to React's types.
          name === "content"
            ? { ...member, optional: actual.get("children")?.optional }
            : member,
        ]),
      );
      const rows = [...new Set([...wanted.keys(), ...actual.keys()])].map(
        (name) => {
          const member = `${subject}.${name}`;
          const ours = actual.get(name);
          // Of a companion object, only the names are known.
          const known = names.has(member) ? ours : undefined;
          return row(member, wanted.get(name) ?? known, ours);
        },
      );
      return [subject, rows];
    }),
  );
}
