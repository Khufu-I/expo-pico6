import type { ModifierConfig } from "@expo/ui/jetpack-compose/modifiers";
import { requireNativeView } from "expo";

import { MODULE, type NativeEvent } from "../../../internal/native.ts";
import type { DeviceCrop } from "./DeviceCrop.ts";
import type { TextureLayout } from "./TextureLayout.ts";

export type StereoImageProps = {
  /** `asset://` or `file://`. */
  assetUri: string;
  textureLayout: TextureLayout;
  deviceCrop?: DeviceCrop;
  modifiers?: ModifierConfig[];
  /** Reports `file://` images that can't be read. `asset://` images never call it. */
  onError?: (reason: string) => void;
};

type NativeStereoImageProps = Omit<StereoImageProps, "onError"> & {
  onError: (event: NativeEvent<{ message: string }>) => void;
};

const NativeStereoImage = requireNativeView<NativeStereoImageProps>(
  MODULE,
  "StereoImage",
);

export function StereoImage({ onError, ...props }: StereoImageProps) {
  return (
    <NativeStereoImage
      {...props}
      onError={(e) => onError?.(e.nativeEvent.message)}
    />
  );
}
