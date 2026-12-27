export type Rect = {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
  readonly __brand: "Rect";
};

const makeRect = (
  left: number,
  top: number,
  right: number,
  bottom: number,
): Rect => ({ left, top, right, bottom }) as Rect;

export const Rect = Object.assign(makeRect, { Zero: makeRect(0, 0, 0, 0) });
