import { requireNativeView } from "expo";
import {
  Children,
  createElement,
  Fragment,
  isValidElement,
  type ReactNode,
} from "react";

/** Marks children for a named slot of the native view around it. */
export const Slot = requireNativeView<{
  slotName: string;
  children?: ReactNode;
}>("ExpoUI", "SlotView");

/** Same check as React: these render nothing. Also treats an empty `<></>` fragment as empty. */
export const isEmpty = (node: ReactNode): boolean => {
  if (node === undefined || node === null || typeof node === "boolean") {
    return true;
  }
  if (Array.isArray(node)) {
    return node.every(isEmpty);
  }
  if (
    isValidElement<{ children?: ReactNode }>(node) &&
    node.type === Fragment
  ) {
    return isEmpty(node.props.children);
  }
  return false;
};

/**
 * The elements for slots that have content, and their names. PICO lays out components differently
 * when a slot is null, so Kotlin needs the names before the elements are mounted.
 */
export const makeSlots = (slots: Readonly<Record<string, ReactNode>>) => {
  const filled = Object.entries(slots).filter(([, node]) => !isEmpty(node));
  return {
    names: filled.map(([name]) => name),
    elements: filled.map(([name, node]) =>
      createElement(Slot, { key: name, slotName: name }, node),
    ),
  };
};

/**
 * Text has to be sent as a string, which Kotlin shows as PICO's `Text`. Joins the parts that JSX
 * splits it into, such as `Step {count}`. Anything else is an element.
 */
export const splitText = (
  node: ReactNode,
): { text?: string; element?: ReactNode } => {
  const parts = Children.toArray(node);
  const isText =
    parts.length > 0 &&
    parts.every((part) => typeof part === "string" || typeof part === "number");
  return isText ? { text: parts.join("") } : { element: node };
};
