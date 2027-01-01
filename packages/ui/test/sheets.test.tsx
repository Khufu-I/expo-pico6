import { expect, jest, test } from "@jest/globals";
import type { ReactElement } from "react";

import {
  BasicSheet,
  HeadImageSheet,
  Sheet,
} from "../src/ui/design/windows/Sheets.tsx";

jest.mock("expo", () => ({
  requireNativeModule: () => ({}),
  requireNativeView: (_module: string, name: string) => name,
}));

type Rendered = ReactElement<{
  onDismissRequest: (event?: unknown) => void;
  slots: string[];
  children: [unknown, ReactElement<{ slotName: string; children: unknown }>[]];
  [name: string]: unknown;
}>;

test("a sheet keeps PICO's defaults", () => {
  const { type, props } = Sheet({ children: "content" }) as Rendered;
  expect(type).toBe("Sheet");
  expect(props).toMatchObject({
    hasDefaultCloseButton: true,
    contentPadding: undefined,
    titleText: undefined,
    slots: [],
    children: ["content", []],
  });
  expect(() => props.onDismissRequest()).not.toThrow();
});

test("empty fragment or null removes the close button, an element replaces it", () => {
  const none = Sheet({ leadingAction: null }) as Rendered;
  expect(none.props).toMatchObject({ hasDefaultCloseButton: false, slots: [] });
  const emptyFragmentSheet = Sheet({ leadingAction: <></> }) as Rendered;
  expect(emptyFragmentSheet.props).toMatchObject({
    hasDefaultCloseButton: false,
    slots: [],
  });

  const emptyFragment = HeadImageSheet({
    headerImage: "image",
    closeIcon: <></>,
  }) as Rendered;
  expect(emptyFragment.props).toMatchObject({
    hasDefaultCloseButton: false,
    slots: ["headerImage"],
  });
  const falseFragment = HeadImageSheet({
    headerImage: "image",
    closeIcon: <>{false}</>,
  }) as Rendered;
  expect(falseFragment.props).toMatchObject({
    hasDefaultCloseButton: false,
    slots: ["headerImage"],
  });
  const nullClose = HeadImageSheet({
    headerImage: "image",
    closeIcon: null,
  }) as Rendered;
  expect(nullClose.props).toMatchObject({
    hasDefaultCloseButton: false,
    slots: ["headerImage"],
  });

  const custom = HeadImageSheet({
    headerImage: "image",
    closeIcon: "close",
  }) as Rendered;
  expect(custom.type).toBe("HeadImageSheet");
  expect(custom.props).toMatchObject({
    hasDefaultCloseButton: false,
    slots: ["headerImage", "closeIcon"],
  });
});

test("only a title that isn't a string is a slot", () => {
  const text = Sheet({ title: "Settings", contentPadding: 8 }) as Rendered;
  expect(text.props).toMatchObject({
    titleText: "Settings",
    slots: [],
    contentPadding: { start: 8, top: 8, end: 8, bottom: 8 },
  });
  const title = <text.type />;
  const element = Sheet({ title, bottom: "bottom" }) as Rendered;
  expect(element.props.titleText).toBeUndefined();
  expect(element.props.slots).toStrictEqual(["title", "bottom"]);
  expect(
    element.props.children[1].map(({ props }) => [
      props.slotName,
      props.children,
    ]),
  ).toStrictEqual([
    ["title", title],
    ["bottom", "bottom"],
  ]);
});

test("text that JSX splits up is joined", () => {
  const sheet = Sheet({ title: ["Step ", 2] }) as Rendered;
  expect(sheet.props).toMatchObject({ titleText: "Step 2", slots: [] });
});

test("onDismissRequest doesn't get the native event", () => {
  const onDismissRequest = jest.fn();
  const sheet = BasicSheet({ onDismissRequest }) as Rendered;
  sheet.props.onDismissRequest({ nativeEvent: {} });
  expect(onDismissRequest.mock.calls).toStrictEqual([[]]);
});
