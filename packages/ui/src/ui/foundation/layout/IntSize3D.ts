/** The size of a layout in whole pixels. */
export type IntSize3D = {
  readonly width: number;
  readonly height: number;
  readonly depth: number;
  readonly __brand: "IntSize3D";
};

export const IntSize3D = (
  width: number,
  height: number,
  depth: number,
): IntSize3D => ({ width, height, depth }) as IntSize3D;
