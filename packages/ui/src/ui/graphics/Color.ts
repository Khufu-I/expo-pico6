import { requireNativeModule } from "expo";

import { describeMethods, MODULE } from "../../internal/native.ts";
import type { Vibrant } from "../foundation/vibrant/Vibrant.ts";
import {
  type ColorSpace,
  ColorSpaces,
  type Rgb,
} from "./colorspace/ColorSpaces.ts";

type NativeColor = {
  Color(
    red: number,
    green: number,
    blue: number,
    alpha: number,
    colorSpace: ColorSpace,
  ): Color;
  "Color.hsv"(
    hue: number,
    saturation: number,
    value: number,
    alpha: number,
    colorSpace: Rgb,
  ): Color;
  "Color.hsl"(
    hue: number,
    saturation: number,
    lightness: number,
    alpha: number,
    colorSpace: Rgb,
  ): Color;
  "Color.red"(color: Color): number;
  "Color.green"(color: Color): number;
  "Color.blue"(color: Color): number;
  "Color.alpha"(color: Color): number;
  "Color.colorSpace"(color: Color): ColorSpace;
  "Color.isSpecified"(color: Color): boolean;
  "Color.isUnspecified"(color: Color): boolean;
  "Color.copy"(
    color: Color,
    alpha: number | null,
    red: number | null,
    green: number | null,
    blue: number | null,
  ): Color;
  "Color.convert"(color: Color, colorSpace: ColorSpace): Color;
  "Color.withVibrant"(color: Color, vibrant: Vibrant): Color;
  "Color.obtainVibrant"(color: Color): Vibrant;
  "Color.containsVibrant"(color: Color): boolean;
};

type ColorMethods = {
  copy(alpha?: number, red?: number, green?: number, blue?: number): Color;
  /**
   * The same color in another color space, or close to it if that can't hold it. Only sRGB keeps the
   * `Vibrant`.
   */
  convert(colorSpace: ColorSpace): Color;
  /**
   * The same color, blended with what is behind it. Replaces the `Vibrant` the color already has.
   * Only sRGB colors can have one, so it throws for others, including `Color.Unspecified`. Use
   * `convert(ColorSpaces.Srgb)` first.
   */
  withVibrant(vibrant: Vibrant): Color;
  /** `Vibrant.Unspecified` if the color has none. */
  obtainVibrant(): Vibrant;
  containsVibrant(): boolean;
};

type ColorProperties = {
  readonly red: number;
  readonly green: number;
  readonly blue: number;
  readonly alpha: number;
  /** That of `Color.Unspecified` isn't in `ColorSpaces`. */
  readonly colorSpace: ColorSpace;
  readonly isSpecified: boolean;
  readonly isUnspecified: boolean;
};

/** A color in one of the `ColorSpaces`. sRGB colors can have a `Vibrant`. */
export type Color = {
  /**
   * Compose's `Color.value` in hexadecimal. A `number` can't hold all of its 64 bits, and a `bigint`
   * can't cross the native bridge in props.
   */
  readonly value: string;
  readonly __brand: "Color";
} & ColorMethods &
  ColorProperties;

const native = requireNativeModule<NativeColor>(MODULE);

const colorDescriptors: PropertyDescriptorMap = {
  ...describeMethods({
    copy(alpha?: number, red?: number, green?: number, blue?: number) {
      return toColor(
        native["Color.copy"](
          this,
          alpha ?? null,
          red ?? null,
          green ?? null,
          blue ?? null,
        ),
      );
    },
    convert(colorSpace: ColorSpace) {
      return toColor(native["Color.convert"](this, colorSpace));
    },
    withVibrant(vibrant: Vibrant) {
      return toColor(native["Color.withVibrant"](this, vibrant));
    },
    obtainVibrant() {
      return native["Color.obtainVibrant"](this);
    },
    containsVibrant() {
      return native["Color.containsVibrant"](this);
    },
  } satisfies ColorMethods & ThisType<Color>),
  red: {
    get(this: Color) {
      return native["Color.red"](this);
    },
  },
  green: {
    get(this: Color) {
      return native["Color.green"](this);
    },
  },
  blue: {
    get(this: Color) {
      return native["Color.blue"](this);
    },
  },
  alpha: {
    get(this: Color) {
      return native["Color.alpha"](this);
    },
  },
  colorSpace: {
    get(this: Color) {
      return native["Color.colorSpace"](this);
    },
  },
  isSpecified: {
    get(this: Color) {
      return native["Color.isSpecified"](this);
    },
  },
  isUnspecified: {
    get(this: Color) {
      return native["Color.isUnspecified"](this);
    },
  },
};

/** Native results are plain data, so their methods and getters have to be added back. */
const toColor = ({ value }: Pick<Color, "value">): Color =>
  Object.defineProperties({ value } as Color, colorDescriptors);

const fromValue = (value: bigint): Color =>
  toColor({ value: value.toString(16) });

const fromArgb = (argb: number): Color => fromValue(BigInt(argb >>> 0) << 32n);

/** An sRGB color. `color` is `0xAARRGGBB`, so an opaque one starts with `0xFF`. */
function makeColor(color: number): Color;
/**
 * From 0 to 1, as in Kotlin's `Float` overload. Some color spaces have other ranges for `red`, `green`
 * and `blue`, which are the components of the color space in order, such as L, a and b in `Oklab`.
 */
function makeColor(
  red: number,
  green: number,
  blue: number,
  alpha?: number,
  colorSpace?: ColorSpace,
): Color;
function makeColor(
  ...args:
    | [color: number]
    | [
        red: number,
        green: number,
        blue: number,
        alpha?: number,
        colorSpace?: ColorSpace,
      ]
): Color {
  if (args.length === 1) return fromArgb(args[0]);
  const [red, green, blue, alpha = 1, colorSpace = ColorSpaces.Srgb] = args;
  return toColor(native.Color(red, green, blue, alpha, colorSpace));
}

export const Color = Object.assign(makeColor, {
  hsv(
    hue: number,
    saturation: number,
    value: number,
    alpha = 1,
    colorSpace: Rgb = ColorSpaces.Srgb,
  ): Color {
    return toColor(
      native["Color.hsv"](hue, saturation, value, alpha, colorSpace),
    );
  },
  hsl(
    hue: number,
    saturation: number,
    lightness: number,
    alpha = 1,
    colorSpace: Rgb = ColorSpaces.Srgb,
  ): Color {
    return toColor(
      native["Color.hsl"](hue, saturation, lightness, alpha, colorSpace),
    );
  },
  Black: fromArgb(0xff000000),
  DarkGray: fromArgb(0xff444444),
  Gray: fromArgb(0xff888888),
  LightGray: fromArgb(0xffcccccc),
  White: fromArgb(0xffffffff),
  Red: fromArgb(0xffff0000),
  Green: fromArgb(0xff00ff00),
  Blue: fromArgb(0xff0000ff),
  Yellow: fromArgb(0xffffff00),
  Cyan: fromArgb(0xff00ffff),
  Magenta: fromArgb(0xffff00ff),
  Transparent: fromArgb(0x00000000),
  /** No value, as opposed to omitting the prop, which uses its default. */
  Unspecified: fromValue(0x10n),
  /**
   * Only the blend itself, without a color of its own. Use it with `withVibrant`, such as
   * `Color.Vibrant.withVibrant(Vibrant.Light)`.
   */
  Vibrant: fromValue(0xff00000080000000n),
});
