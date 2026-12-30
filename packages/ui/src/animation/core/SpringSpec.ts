/** Compose's `SpringSpec<T>`. Structurally compatible with `@expo/ui`'s `spring` when `T` is `number`. */
export type SpringSpec<T = number> = {
  readonly $type: "spring";
  readonly dampingRatio: number;
  readonly stiffness: number;
  readonly visibilityThreshold?: T;
};
