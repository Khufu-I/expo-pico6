type Offset = { readonly x: number; readonly y: number };

/** A curve from (0, 0) to (1, 1) with two control points. */
export type CubicBezier = {
  readonly p1: Offset;
  readonly p2: Offset;
  readonly __brand: "CubicBezier";
};

/** The control points are (a, b) and (c, d). */
export const CubicBezier = (
  a: number,
  b: number,
  c: number,
  d: number,
): CubicBezier => ({ p1: { x: a, y: b }, p2: { x: c, y: d } }) as CubicBezier;

export const LinearEasing = CubicBezier(0, 0, 1, 1);
