import { requireNativeModule } from "expo";

import { MODULE } from "../../internal/native.ts";
import type { LengthUnit } from "./LengthUnit.ts";

type NativeLengthConversions = {
  convertToMeters(value: number, fromUnit: LengthUnit): number;
  convertFromMeters(value: number, toUnit: LengthUnit): number;
  centimeters2Meters(value: number): number;
  meters2Centimeters(value: number): number;
};

const native = requireNativeModule<NativeLengthConversions>(MODULE);

/** One centimeter in meters. */
export const Centimeter2Meter = 0.01;

/** Kotlin's `value.convertToMeters(fromUnit)`. */
export const convertToMeters = (value: number, fromUnit: LengthUnit): number =>
  native.convertToMeters(value, fromUnit);

/** Kotlin's `value.convertFromMeters(toUnit)`. */
export const convertFromMeters = (value: number, toUnit: LengthUnit): number =>
  native.convertFromMeters(value, toUnit);

/** Kotlin's `value.centimeters2Meters`. */
export const centimeters2Meters = (value: number): number =>
  native.centimeters2Meters(value);

/** Kotlin's `value.meters2Centimeters`. */
export const meters2Centimeters = (value: number): number =>
  native.meters2Centimeters(value);
