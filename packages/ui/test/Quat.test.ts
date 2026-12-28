import { expect, jest, test } from "@jest/globals";
import { requireNativeModule } from "expo";

import { Quat } from "../src/core/math/Quat.ts";

jest.mock("expo", () => {
  const modules = { ExpoPico6: { Quat: jest.fn() } };
  return { requireNativeModule: (name: keyof typeof modules) => modules[name] };
});

const native = requireNativeModule<Record<"Quat", jest.Mock>>("ExpoPico6");

test("Quat has PICO's defaults", () => {
  Quat();
  expect(native.Quat.mock.calls).toStrictEqual([[0, 0, 0, 1]]);
});
