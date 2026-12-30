import { requireNativeModule } from "expo";

import { MODULE } from "../../../internal/native.ts";

/** Multiplies the color channels of the surroundings. PICO caps each value at 1000. */
export type ColorScale = {
  readonly r: number;
  readonly g: number;
  readonly b: number;
  readonly __brand: "ColorScale";
};

type NativeColorScale = {
  ColorScale(r: number, g: number, b: number): ColorScale;
};

const native = requireNativeModule<NativeColorScale>(MODULE);

const makeScale = (r: number, g: number, b: number): ColorScale =>
  native.ColorScale(r, g, b);

/** Skips the native call, as the presets are within the cap. */
const preset = (r: number, g: number, b: number): ColorScale =>
  ({ r, g, b }) as ColorScale;

export const ColorScale = Object.assign(makeScale, {
  Black: preset(0, 0, 0),
  DarkGray: preset(0.25, 0.25, 0.25),
  Gray: preset(0.5, 0.5, 0.5),
  LightGray: preset(0.75, 0.75, 0.75),
  White: preset(1, 1, 1),
  Red: preset(1, 0, 0),
  Green: preset(0, 1, 0),
  Blue: preset(0, 0, 1),
  Yellow: preset(1, 1, 0),
  Cyan: preset(0, 1, 1),
  Magenta: preset(1, 0, 1),
});
