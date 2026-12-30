/** A point in an augment: 0 is left and top, 1 is right and bottom. */
export type AugmentContentAlignment = {
  readonly x: number;
  readonly y: number;
  readonly __brand: "AugmentContentAlignment";
};

const makeAlignment = (x: number, y: number): AugmentContentAlignment =>
  ({ x, y }) as AugmentContentAlignment;

export const AugmentContentAlignment = Object.assign(makeAlignment, {
  TopLeft: makeAlignment(0, 0),
  TopRight: makeAlignment(1, 0),
  TopCenter: makeAlignment(0.5, 0),
  Center: makeAlignment(0.5, 0.5),
  BottomCenter: makeAlignment(0.5, 1),
  BottomLeft: makeAlignment(0, 1),
  BottomRight: makeAlignment(1, 1),
  CenterLeft: makeAlignment(0, 0.5),
  CenterRight: makeAlignment(1, 0.5),
});
