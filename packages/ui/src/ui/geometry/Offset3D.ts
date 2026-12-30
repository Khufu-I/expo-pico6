import { requireNativeModule } from "expo";

import { describeMethods, MODULE } from "../../internal/native.ts";

type NativeOffset3D = {
  "Offset3D.isValid"(offset: Offset3D): boolean;
  "Offset3D.getDistance"(offset: Offset3D): number;
  "Offset3D.getDistanceSquared"(offset: Offset3D): number;
  "Offset3D.isFinite"(offset: Offset3D): boolean;
  "Offset3D.isSpecified"(offset: Offset3D): boolean;
  "Offset3D.isUnspecified"(offset: Offset3D): boolean;
  "Offset3D.unaryMinus"(offset: Offset3D): Offset3D;
  "Offset3D.plus"(offset: Offset3D, other: Offset3D): Offset3D;
  "Offset3D.minus"(offset: Offset3D, other: Offset3D): Offset3D;
  "Offset3D.times"(offset: Offset3D, operand: number): Offset3D;
  "Offset3D.div"(offset: Offset3D, operand: number): Offset3D;
  "Offset3D.rem"(offset: Offset3D, operand: number): Offset3D;
};

type Offset3DMethods = {
  isValid(): boolean;
  getDistance(): number;
  getDistanceSquared(): number;
  /** Kotlin's `-offset`. */
  unaryMinus(): Offset3D;
  /** Kotlin's `offset + other`. */
  plus(other: Offset3D): Offset3D;
  /** Kotlin's `offset - other`. */
  minus(other: Offset3D): Offset3D;
  /** Kotlin's `offset * operand`. */
  times(operand: number): Offset3D;
  /** Kotlin's `offset / operand`. */
  div(operand: number): Offset3D;
  /** Kotlin's `offset % operand`. */
  rem(operand: number): Offset3D;
};

type Offset3DProperties = {
  readonly isFinite: boolean;
  readonly isSpecified: boolean;
  readonly isUnspecified: boolean;
};

/** An offset in pixels. */
export type Offset3D = {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly __brand: "Offset3D";
} & Offset3DMethods &
  Offset3DProperties;

const native = requireNativeModule<NativeOffset3D>(MODULE);

const offsetDescriptors: PropertyDescriptorMap = {
  ...describeMethods({
    isValid() {
      return native["Offset3D.isValid"](this);
    },
    getDistance() {
      return native["Offset3D.getDistance"](this);
    },
    getDistanceSquared() {
      return native["Offset3D.getDistanceSquared"](this);
    },
    unaryMinus() {
      return toOffset(native["Offset3D.unaryMinus"](this));
    },
    plus(other: Offset3D) {
      return toOffset(native["Offset3D.plus"](this, other));
    },
    minus(other: Offset3D) {
      return toOffset(native["Offset3D.minus"](this, other));
    },
    times(operand: number) {
      return toOffset(native["Offset3D.times"](this, operand));
    },
    div(operand: number) {
      return toOffset(native["Offset3D.div"](this, operand));
    },
    rem(operand: number) {
      return toOffset(native["Offset3D.rem"](this, operand));
    },
  } satisfies Offset3DMethods & ThisType<Offset3D>),
  isFinite: {
    get(this: Offset3D) {
      return native["Offset3D.isFinite"](this);
    },
  },
  isSpecified: {
    get(this: Offset3D) {
      return native["Offset3D.isSpecified"](this);
    },
  },
  isUnspecified: {
    get(this: Offset3D) {
      return native["Offset3D.isUnspecified"](this);
    },
  },
};

const makeOffset = (x: number, y: number, z: number): Offset3D =>
  Object.defineProperties({ x, y, z } as Offset3D, offsetDescriptors);

/** Native results are plain data, so their methods have to be added back. */
const toOffset = ({ x, y, z }: Offset3D): Offset3D => makeOffset(x, y, z);

export const Offset3D = Object.assign(makeOffset, {
  Zero: makeOffset(0, 0, 0),
  Infinite: makeOffset(Infinity, Infinity, Infinity),
  /** `NaN` on every axis. */
  Unspecified: makeOffset(Number.NaN, Number.NaN, Number.NaN),
});
