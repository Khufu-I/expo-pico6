class Auto {
  readonly type = "Auto" as const;
}

class FixedImpl {
  readonly type = "Fixed" as const;
  /** Distance to the near plane. */
  readonly zNear: number;
  /** Distance to the far plane. */
  readonly zFar: number;

  constructor(zNear = 0.01, zFar = 10) {
    this.zNear = zNear;
    this.zFar = zFar;
  }
}

type FixedVariant = ((zNear?: number, zFar?: number) => FixedImpl) &
  (abstract new (
    ...args: never[]
  ) => FixedImpl);

const Fixed = Object.defineProperty(
  (zNear = 0.01, zFar = 10): FixedImpl => new FixedImpl(zNear, zFar),
  Symbol.hasInstance,
  { value: (v: unknown): v is FixedImpl => v instanceof FixedImpl },
) as FixedVariant;

/** Between which distances from the light shadows are rendered. */
export type ShadowClippingPlaneType = Auto | FixedImpl;

export const ShadowClippingPlaneType = { Auto: new Auto(), Fixed } as const;
