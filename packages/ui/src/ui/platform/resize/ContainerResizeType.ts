export type ContainerResizeType = string & {
  readonly __brand: "ContainerResizeType";
};

export const ContainerResizeType = {
  /** PICO OS decides. */
  Automatic: "Automatic" as ContainerResizeType,
  /** No smaller than the content's minimum size. */
  ContentMinSize: "ContentMinSize" as ContainerResizeType,
  /** Between the content's minimum and maximum size. */
  ContentSize: "ContentSize" as ContainerResizeType,
} as const;
