import { type Api, type Member, plainValue } from "./api.ts";

type Parameter = {
  readonly name: string;
  readonly type: string;
  readonly value?: string;
};

/** Reads the parameters that follow an opening bracket, up to the one that closes it. */
function parameters(source: string, start: number): Parameter[] {
  const parts = [""];
  let depth = 0;
  for (const [token] of source.slice(start).matchAll(/->|[\s\S]/g)) {
    if (depth === 0 && token === ")") break;
    if ("([{<".includes(token)) depth++;
    else if (")]}>".includes(token)) depth--;
    if (depth === 0 && token === ",") parts.push("");
    else parts[parts.length - 1] += token;
  }
  return parts.flatMap((part) => {
    const text = part
      .replaceAll(/@\w+\s+/g, "")
      .replaceAll(/\s+/g, " ")
      .trim();
    const match = /^(?:\w+ )*(\w+): (.+?)(?: = (.+))?$/.exec(text);
    if (!match) return [];
    const [, name = "", type = "", value] = match;
    return [{ name, type, ...(value && { value }) }];
  });
}

/** Whether a type accepts `null`. A lambda that only returns a nullable type doesn't. */
const isNullable = (type: string) =>
  type.endsWith("?") && !/->[^)]*$/.test(type);

/** Reads the public API from Kotlin sources, which PICO formats with ktfmt. */
export function readKotlin(sources: string): {
  /** Composables, modifiers and enums, which have to match completely. */
  readonly api: Api;
  /** Every declared name, such as `Quat` and `Quat.identity`. */
  readonly names: ReadonlySet<string>;
} {
  const source = sources.replaceAll(/\/\*[\s\S]*?\*\/|\/\/.*/g, "");
  const api: Api = new Map();
  const names = new Set<string>();
  const constants = new Map<string, string>();

  // Theme tokens, such as `RadiusExtraLarge = 20.dp`.
  for (const [, name = "", value = ""] of source.matchAll(
    /^ +(\w+) = (\d+(?:\.\d+)?)\.dp,?$/gm,
  )) {
    constants.set(name, constants.get(name) ?? value);
  }

  const functions: { subject: string; list: Parameter[] }[] = [];
  let owner = "";
  for (const match of source.matchAll(
    /^( *)(.*?)\b(class|interface|object|typealias|fun|va[lr]) +(?:<.*?> +)?(?:([\w.]+)\.)?(\w+)(.*)$/gm,
  )) {
    const [line, indent, prefix = "", kind, receiver, name = "", rest = ""] =
      match;
    // The formatting puts every member of a declaration below it, and indents it.
    if (indent === "" && kind !== "fun" && kind !== "val") owner = name;
    const scope = receiver ?? (indent ? owner : "");
    if (kind === "val") {
      const value =
        /^[^=\n]*(?:\n\s*)?(?:@Composable\s+)?(?:get\(\)\s*)?=\s*([\w.]+)/.exec(
          source.slice(match.index + line.length - rest.length),
        );
      if (value?.[1]) constants.set(`${scope}.${name}`, value[1]);
    }
    if (/\b(private|internal|override)\b/.test(prefix)) continue;
    names.add(name).add(`${scope}.${name}`);

    if (kind === "class" && /\benum\b/.test(prefix)) {
      const [body = ""] = /\{[^;}]*/.exec(source.slice(match.index)) ?? [];
      const entries = body.matchAll(/(?:^\{|,|\n)\s*(\w+)/g);
      api.set(
        name,
        new Map([...entries].map(([, text = ""]) => [text, { text }])),
      );
    }
    if (kind === "fun") {
      const start = match.index + line.length - rest.length + 1;
      const list = parameters(source, start);
      const composable = /@Composable\s[^{}=]*$/.test(
        source.slice(Math.max(0, match.index - 200), match.index + 1),
      );
      if (scope === "Modifier") {
        const overload = list.map((parameter) => parameter.name).join(", ");
        functions.push({ subject: `${name}(${overload})`, list });
      } else if (composable && /^[A-Z]/.test(name)) {
        functions.push({ subject: name, list });
      } else if (scope.endsWith("Scope")) {
        // `TabBarScope.item` is `TabBar.Item` here.
        const member = `${name.charAt(0).toUpperCase()}${name.slice(1)}`;
        functions.push({ subject: `${scope.slice(0, -5)}.${member}`, list });
      }
    }
  }

  const resolve = (value: string): string => {
    const next =
      constants.get(value) ??
      (value.includes(".dimension.")
        ? constants.get(value.split(".").at(-1) ?? "")
        : undefined);
    return next === undefined ? value : resolve(next);
  };

  for (const [subject, overloads] of Map.groupBy(functions, (f) => f.subject)) {
    const members = new Map<string, Member>();
    for (const overload of overloads) {
      const has = (name: string) =>
        overload.list.some((other) => other.name === name);
      for (const { name, type, value } of overload.list) {
        const known = value && (plainValue(resolve(value)) ?? value);
        members.set(name, {
          text: `${name}: ${type}${known ? ` = ${known}` : ""}`,
          // Another overload can be the same one without it.
          optional:
            value !== undefined ||
            overloads.some(
              (short) =>
                short !== overload &&
                short.list.every(
                  (other) => other.name !== name && has(other.name),
                ),
            ),
          nullable: isNullable(type),
          ...(known && { default: known }),
        });
      }
    }
    api.set(subject, members);
  }
  return { api, names };
}
