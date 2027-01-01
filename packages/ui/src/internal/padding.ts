import type { PaddingValuesRecord } from "@expo/ui/jetpack-compose";

import type { Dp } from "../ui/unit/Dp.ts";

/** Spreads a single padding to all sides, so that Kotlin only has to handle the record. */
export const toPaddingValues = (
  padding: Dp | PaddingValuesRecord,
): PaddingValuesRecord =>
  typeof padding === "number"
    ? { start: padding, top: padding, end: padding, bottom: padding }
    : padding;
