import { requireNativeModule } from "expo";

import { MODULE } from "../../internal/native.ts";

type NativeSpatialBuild = { "SpatialBuild.isSpatialPlatform"(): boolean };

const native = requireNativeModule<NativeSpatialBuild>(MODULE);

export const SpatialBuild = {
  /** Whether the app runs on PICO OS, rather than on another Android device. */
  isSpatialPlatform: (): boolean => native["SpatialBuild.isSpatialPlatform"](),
} as const;
