export type ContainerResizeRestriction = string & {
  readonly __brand: "ContainerResizeRestriction";
};

export const ContainerResizeRestriction = {
  /** Width and height can change independently. */
  NonUniformResizable: "NonUniformResizable" as ContainerResizeRestriction,
  /** Keeps the aspect ratio. */
  UniformResizable: "UniformResizable" as ContainerResizeRestriction,
} as const;
