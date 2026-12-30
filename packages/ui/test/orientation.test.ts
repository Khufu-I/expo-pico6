import { expect, jest, test } from "@jest/globals";
import { requireNativeModule } from "expo";

import { ViewPoint } from "../src/ui/platform/ViewPoint.ts";

jest.mock("expo", () => {
  const modules = { ExpoPico6: { "ViewPoint.orientation": jest.fn() } };
  return { requireNativeModule: (name: keyof typeof modules) => modules[name] };
});

const native =
  requireNativeModule<Record<"ViewPoint.orientation", jest.Mock>>("ExpoPico6");

test("ViewPoint.orientation returns a Rotation3D with its methods and stays non-enumerable", () => {
  const plain = {
    degree: 270,
    axis: { x: 0, y: 1, z: 0 },
    pivot: { x: 0.5, y: 0.5, z: 0.5 },
  };
  native["ViewPoint.orientation"].mockReturnValue(plain);
  const rotation = ViewPoint.Right.orientation;
  expect(native["ViewPoint.orientation"].mock.calls).toStrictEqual([
    [ViewPoint.Right],
  ]);
  expect(Object.keys(ViewPoint.Right)).toStrictEqual(["name"]);
  expect({ ...rotation }).toStrictEqual(plain);
  expect(rotation.toQuaternion).toBeInstanceOf(Function);
});
