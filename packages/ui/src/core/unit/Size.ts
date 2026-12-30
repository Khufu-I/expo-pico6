import { requireNativeModule } from "expo";

import { describeMethods, MODULE } from "../../internal/native.ts";

type SizeArray = readonly [width: number, height: number, depth: number];

type NativeSize = {
  "Size.fromString"(string: string): Size;
  "Size.fromArray"(array: SizeArray): Size;
  "Size.toArray"(size: Size): SizeArray;
};

type SizeMethods = {
  /** `[width, height, depth]` */
  toArray(): SizeArray;
};

/** A size in whole pixels. */
export type Size = {
  readonly width: number;
  readonly height: number;
  readonly depth: number;
  readonly __brand: "Size";
} & SizeMethods;

const native = requireNativeModule<NativeSize>(MODULE);

const UNSPECIFIED_SIZE = -1;

const sizeMethods = describeMethods({
  toArray() {
    return native["Size.toArray"](this);
  },
} satisfies SizeMethods & ThisType<Size>);

const makeSize = (
  width: number,
  height: number,
  depth: number = UNSPECIFIED_SIZE,
): Size =>
  Object.defineProperties({ width, height, depth } as Size, sizeMethods);

/** Native results are plain data, so their methods have to be added back. */
const toSize = ({ width, height, depth }: Size): Size =>
  makeSize(width, height, depth);

export const Size = Object.assign(makeSize, {
  UNSPECIFIED_SIZE,
  /** The system picks the size. */
  unspecified: makeSize(UNSPECIFIED_SIZE, UNSPECIFIED_SIZE),
  /** Parses `"1x2"`, `"1x2x3"` or the same with `*`. Throws if it can't. */
  fromString: (string: string): Size =>
    toSize(native["Size.fromString"](string)),
  fromArray: (array: SizeArray): Size =>
    toSize(native["Size.fromArray"](array)),
});
