import path from "node:path";
import type { Symbol as CheckerSymbol, Type } from "typescript/sync";
import { API, isUnionType, SymbolFlags } from "typescript/sync";

import type { Api, Member } from "./api.ts";

/** Reads the exports of `@expo-pico6/ui` with the TypeScript compiler. */
export function readTypeScript(root: string): Api {
  const directory = path.join(root, "packages/ui");
  const config = path.join(directory, "tsconfig.json");
  using compiler = new API({ cwd: root });
  const project = compiler
    .createSnapshot({ openProjects: [config] })
    .getConfiguredProject(config);
  const index = project?.program.getSourceFile(
    path.join(directory, "src/index.ts"),
  );
  if (!project || !index) throw new Error(`Can't open ${config}`);
  const { checker } = project;
  const exported = checker.getSymbolAtLocation(index);
  if (!exported) throw new Error("src/index.ts has no exports");

  /** A prop, whose default is in its `@default` tag, or a parameter. */
  const member = (symbol: CheckerSymbol, type: Type): [string, Member] => {
    const node = symbol.valueDeclaration?.resolve(project) as
      | { initializer?: { getText(): string }; questionToken?: unknown }
      | undefined;
    const tag = symbol
      .getJsDocTags(checker)
      .find(({ name }) => name === "default")?.text;
    const value =
      node?.initializer?.getText() ??
      (Array.isArray(tag) ? tag.map(({ text }) => text).join("") : tag)?.trim();
    const optional =
      (symbol.flags & SymbolFlags.Optional) !== 0 ||
      node?.initializer !== undefined ||
      node?.questionToken !== undefined;
    const text = checker.typeToString(type).replace(/ \| undefined$/, "");
    return [
      symbol.name,
      {
        text: `${symbol.name}${optional ? "?" : ""}: ${text}${value ? ` = ${value}` : ""}`,
        optional,
        nullable: /\bnull\b/.test(text),
        ...(value && { default: value }),
      },
    ];
  };

  const api: Api = new Map();
  const symbols = checker.getExportsOfModule(exported).map((symbol) => ({
    name: symbol.name,
    target:
      symbol.flags & SymbolFlags.Alias
        ? checker.getAliasedSymbol(symbol)
        : symbol,
  }));

  for (const { name, target } of symbols) {
    const type = checker.getTypeOfSymbol(target);
    if (!type || !(target.flags & SymbolFlags.Value)) continue;
    const signatures = checker.getSignaturesOfType(type, 0);
    const modifiers = signatures.filter((signature) => {
      const result = checker.getReturnTypeOfSignature(signature);
      return result && checker.typeToString(result) === "ModifierConfig";
    });
    for (const signature of modifiers) {
      const list = signature.getParameters().flatMap((parameter) => {
        const type = checker.getTypeOfSymbol(parameter);
        return type ? [member(parameter, type)] : [];
      });
      api.set(`${name}(${list.map(([key]) => key).join(", ")})`, new Map(list));
    }
    if (modifiers.length === 0) {
      const properties = checker.getPropertiesOfType(type);
      api.set(
        name,
        new Map(
          properties
            // Classes have one, which is JavaScript's.
            .filter((property) => property.name !== "prototype")
            .map((property) => [property.name, { text: property.name }]),
        ),
      );
    }
  }

  const components: Api = new Map();
  for (const { name, target } of symbols) {
    const type = checker.getDeclaredTypeOfSymbol(target);
    if (!type || !name.endsWith("Props")) continue;
    // A union has props for each overload, with `never` for those of the others.
    const variants = isUnionType(type) ? type.getTypes() : [type];
    const props = variants
      .flatMap((variant) => checker.getPropertiesOfType(variant))
      .flatMap((property) => {
        const type = checker.getTypeOfSymbol(property);
        return type && !/^(never|undefined)$/.test(checker.typeToString(type))
          ? [member(property, type)]
          : [];
      });
    // `TabBarItemProps` belongs to `TabBar.Item`.
    const base = name.slice(0, -"Props".length);
    const owner = [...api.keys()].find(
      (key) =>
        api.get(key)?.has(base.slice(key.length)) && base.startsWith(key),
    );
    components.set(
      owner ? `${owner}.${base.slice(owner.length)}` : base,
      new Map(props),
    );
  }
  return new Map([...api, ...components]);
}
