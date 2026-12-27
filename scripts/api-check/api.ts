/** A parameter, prop or value, in a form that reads the same in Kotlin and TypeScript. */
export type Member = {
  /** Source text, shown in the comparison. */
  readonly text: string;
  readonly optional?: boolean;
  readonly nullable?: boolean;
  readonly default?: string;
};

/** Members by name, of each `Component`, `modifier(parameters)`, enum or other export. */
export type Api = Map<string, Map<string, Member>>;

/** The value of a default without its unit, or nothing when it isn't a plain value. */
export const plainValue = (text = ""): string | undefined =>
  /^`?(true|false|-?\d+(?:\.\d+)?|[A-Z]\w*\.[A-Z]\w*)(?:\.dp|\.sp|f)?`?$/.exec(
    text,
  )?.[1];
