import { requireNativeModule } from "expo";

import { MODULE } from "../../internal/native.ts";
import {
  type Rotation3D,
  toRotation,
} from "../foundation/geometry/Rotation3D.ts";

type NativeViewPoint = {
  "ViewPoint.orientation"(viewPoint: ViewPoint): Rotation3D;
};

export type ViewPoint = {
  readonly name: string;
  /** Kotlin's `viewPoint.orientation`: the rotation that turns a volume towards the viewer. */
  readonly orientation: Rotation3D;
  readonly __brand: "ViewPoint";
};

const native = requireNativeModule<NativeViewPoint>(MODULE);

const makeViewPoint = (name: string): ViewPoint =>
  Object.freeze(
    Object.defineProperty({ name } as ViewPoint, "orientation", {
      get() {
        return toRotation(native["ViewPoint.orientation"](this));
      },
    }),
  );

const viewPoints = {
  Front: makeViewPoint("Front"),
  Right: makeViewPoint("Right"),
  Back: makeViewPoint("Back"),
  Left: makeViewPoint("Left"),
} as const;

export const ViewPoint = {
  ...viewPoints,
  FrontOnly: [viewPoints.Front] as readonly ViewPoint[],
  All: Object.values(viewPoints) as readonly ViewPoint[],
} as const;
