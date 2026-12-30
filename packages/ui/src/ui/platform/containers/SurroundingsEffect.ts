import type { ColorScale } from "./ColorScale.ts";

class ColorMultiplyImpl {
  readonly type = "ColorMultiply" as const;
  readonly color: ColorScale;

  constructor(color: ColorScale) {
    this.color = color;
  }
}

class DimmingImpl {
  readonly type = "Dimming" as const;
  /** 0 is not dimmed, 1 is black. */
  readonly dimming: number;

  constructor(dimming: number) {
    this.dimming = dimming;
  }
}

type Variant<Args extends unknown[], T> = ((...args: Args) => T) &
  (abstract new (
    ...args: never[]
  ) => T);

const ColorMultiply = Object.defineProperty(
  (color: ColorScale): ColorMultiplyImpl => new ColorMultiplyImpl(color),
  Symbol.hasInstance,
  {
    value: (v: unknown): v is ColorMultiplyImpl =>
      v instanceof ColorMultiplyImpl,
  },
) as Variant<[color: ColorScale], ColorMultiplyImpl>;

const Dimming = Object.defineProperty(
  (dimming: number): DimmingImpl => new DimmingImpl(dimming),
  Symbol.hasInstance,
  { value: (v: unknown): v is DimmingImpl => v instanceof DimmingImpl },
) as Variant<[dimming: number], DimmingImpl>;

/** How a stage changes the look of the surroundings. */
export type SurroundingsEffect = ColorMultiplyImpl | DimmingImpl;

export const SurroundingsEffect = { ColorMultiply, Dimming } as const;
