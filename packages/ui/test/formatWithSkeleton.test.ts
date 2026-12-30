import { expect, jest, test } from "@jest/globals";
import { requireNativeModule } from "expo";

import { formatWithSkeleton } from "../src/ui/design/calendar/formatWithSkeleton.ts";

jest.mock("expo", () => {
  const modules = { ExpoPico6: { formatWithSkeleton: jest.fn() } };
  return { requireNativeModule: (name: keyof typeof modules) => modules[name] };
});

const native =
  requireNativeModule<Record<"formatWithSkeleton", jest.Mock>>("ExpoPico6");

test("formatWithSkeleton leaves the default locale to Kotlin", () => {
  formatWithSkeleton(0, "yMMMd");
  formatWithSkeleton(0, "yMMMd", "de-CH");
  expect(native.formatWithSkeleton.mock.calls).toStrictEqual([
    [0, "yMMMd", null],
    [0, "yMMMd", "de-CH"],
  ]);
});
