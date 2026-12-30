class AutoImpl {
  readonly type = "Auto" as const;
  readonly maximumDistance: number;

  constructor(maximumDistance = 5) {
    this.maximumDistance = maximumDistance;
  }
}

class FixedImpl {
  readonly type = "Fixed" as const;
  /** Distance to the near plane. */
  readonly zNear: number;
  /** Distance to the far plane. */
  readonly zFar: number;
  readonly orthographicWidth: number;
  readonly orthographicHeight: number;

  constructor(
    zNear = 0.01,
    zFar = 10,
    orthographicWidth = 10,
    orthographicHeight = 10,
  ) {
    this.zNear = zNear;
    this.zFar = zFar;
    this.orthographicWidth = orthographicWidth;
    this.orthographicHeight = orthographicHeight;
  }
}

type AutoVariant = ((maximumDistance?: number) => AutoImpl) &
  (abstract new (
    ...args: never[]
  ) => AutoImpl);

type FixedVariant = ((
  zNear?: number,
  zFar?: number,
  orthographicWidth?: number,
  orthographicHeight?: number,
) => FixedImpl) &
  (abstract new (
    ...args: never[]
  ) => FixedImpl);

const Auto = Object.defineProperty(
  (maximumDistance = 5): AutoImpl => new AutoImpl(maximumDistance),
  Symbol.hasInstance,
  { value: (v: unknown): v is AutoImpl => v instanceof AutoImpl },
) as AutoVariant;

const Fixed = Object.defineProperty(
  (
    zNear = 0.01,
    zFar = 10,
    orthographicWidth = 10,
    orthographicHeight = 10,
  ): FixedImpl =>
    new FixedImpl(zNear, zFar, orthographicWidth, orthographicHeight),
  Symbol.hasInstance,
  { value: (v: unknown): v is FixedImpl => v instanceof FixedImpl },
) as FixedVariant;

/** The area that shadows are rendered for: around the camera, or fixed. */
export type ShadowProjectionType = AutoImpl | FixedImpl;

export const ShadowProjectionType = { Auto, Fixed } as const;
