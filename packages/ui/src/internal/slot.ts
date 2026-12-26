import { requireNativeView } from "expo";
import type { ReactNode } from "react";

/** Marks children for a named slot of the native view around it. */
export const Slot = requireNativeView<{
  slotName: string;
  children: ReactNode;
}>("ExpoUI", "SlotView");

/** Same check as React: these render nothing. */
export const isEmpty = (node: ReactNode) =>
  node === undefined || node === null || typeof node === "boolean";
