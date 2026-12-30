export type HandController = string & { readonly __brand: "HandController" };

export const HandController = {
  Left: "Left" as HandController,
  Right: "Right" as HandController,
  Unknown: "Unknown" as HandController,
} as const;
