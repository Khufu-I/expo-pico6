import { expect, jest, test } from "@jest/globals";
import { requireNativeModule } from "expo";

import { Size } from "../src/core/unit/Size.ts";

jest.mock("expo", () => {
  const modules = {
    ExpoPico6: { "Size.fromString": jest.fn(), "Size.toArray": jest.fn() },
  };
  return { requireNativeModule: (name: keyof typeof modules) => modules[name] };
});

const native =
  requireNativeModule<Record<"Size.fromString" | "Size.toArray", jest.Mock>>(
    "ExpoPico6",
  );

test("depth is unspecified by default", () => {
  expect({ ...Size(3, 4) }).toStrictEqual({ width: 3, height: 4, depth: -1 });
  expect({ ...Size.unspecified }).toStrictEqual({
    width: -1,
    height: -1,
    depth: -1,
  });
});

test("adds the methods back to native results", () => {
  native["Size.fromString"].mockReturnValue({ width: 3, height: 4, depth: 5 });
  Size.fromString("3x4x5").toArray();
  const [[size] = []] = native["Size.toArray"].mock.calls;
  expect({ ...(size as Size) }).toStrictEqual({
    width: 3,
    height: 4,
    depth: 5,
  });
});
