import { expect, jest, test } from "@jest/globals";
import type { ReactElement } from "react";

import {
  CoachmarkBox,
  CoachmarkDefaults,
  ImageCoachmark,
  RichCoachmark,
  SimpleCoachmark,
} from "../src/ui/design/windows/Coachmark.tsx";
import { CoachmarkDirection } from "../src/ui/design/windows/CoachmarkDirection.ts";
import { Color } from "../src/ui/graphics/Color.ts";

jest.mock("expo", () => ({
  requireNativeModule: () => ({}),
  requireNativeView: (_module: string, name: string) => name,
}));

type Rendered = ReactElement<Record<string, unknown>>;

test("the coachmark is a slot next to the anchor", () => {
  const box = CoachmarkBox({
    coachmark: "coachmark",
    direction: CoachmarkDirection.Above,
    children: "anchor",
  }) as Rendered;
  expect(box.props).toMatchObject({
    direction: "Above",
    children: [
      "anchor",
      { props: { slotName: "coachmark", children: "coachmark" } },
    ],
  });
});

test("strings are sent as text, elements as slots", () => {
  const simple = SimpleCoachmark({
    text: "Tap here",
    button: "button",
    backgroundColor: Color.Black,
  }) as Rendered;
  expect(simple.props).toMatchObject({
    text: "Tap here",
    backgroundColor: Color.Black,
    slots: ["button"],
  });
  const rich = RichCoachmark({ title: "Title", children: "Text" }) as Rendered;
  expect(rich.props).toMatchObject({
    titleText: "Title",
    contentText: "Text",
    slots: [],
    children: [undefined, []],
  });
  const elements = RichCoachmark({
    title: <simple.type />,
    buttons: null,
    children: <simple.type />,
  }) as Rendered;
  expect(elements.props).toMatchObject({
    titleText: undefined,
    contentText: undefined,
    slots: ["title"],
  });
  const image = ImageCoachmark({ image: "image" }) as Rendered;
  expect(image.props.slots).toStrictEqual(["image"]);
});

test("onClick doesn't get the native event", () => {
  const onClick = jest.fn();
  const button = CoachmarkDefaults.CoachmarkButton({
    onClick,
    children: ["Step ", 2],
  }) as ReactElement<{ text: string; onButtonClick: (event: unknown) => void }>;
  button.props.onButtonClick({ nativeEvent: {} });
  expect(button.props.text).toBe("Step 2");
  expect(onClick.mock.calls).toStrictEqual([[]]);
});
