import { requireNativeModule } from "expo";

import { MODULE } from "../../internal/native.ts";

type NativeQuat = {
  Quat(x: number, y: number, z: number, w: number): Quat;
  "Quat.identity"(): Quat;
};

export type Quat = {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly w: number;
  readonly __brand: "Quat";
};

const native = requireNativeModule<NativeQuat>(MODULE);

function makeQuat(): Quat;
function makeQuat(x: number, y: number, z: number, w: number): Quat;
function makeQuat(x = 0, y = 0, z = 0, w = 1): Quat {
  return native.Quat(x, y, z, w);
}

export const Quat = Object.assign(makeQuat, {
  identity: (): Quat => native["Quat.identity"](),
});
