export type WindowSizeBehaviors = string & {
  readonly __brand: "WindowSizeBehaviors";
};

export const WindowSizeBehaviors = {
  /** Fits the content. */
  Adaptive: "Adaptive" as WindowSizeBehaviors,
  /** Fits the content in height only. */
  MatchContainerWidth: "MatchContainerWidth" as WindowSizeBehaviors,
  /** Fits the content in width only. */
  MatchContainerHeight: "MatchContainerHeight" as WindowSizeBehaviors,
} as const;
