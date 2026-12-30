import { expect, jest, test } from "@jest/globals";

import { TabBarDefaults } from "../src/ui/design/windows/TabBarDefaults.ts";

jest.mock("expo", () => ({
  requireNativeModule: () => ({
    MotionTokens: () => ({ durationMedium4: 1000 }),
  }),
}));

test("TabBarDefaults takes the hover delay from MotionTokens", () => {
  expect(TabBarDefaults.HoverDelayMillis).toBe(1000);
  expect(TabBarDefaults.TabBarTopOffset).toBe(-88);
});
