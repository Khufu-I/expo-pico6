import type { ModifierConfig } from "@expo/ui/jetpack-compose/modifiers";
import { requireNativeView } from "expo";

import { MODULE } from "../../../internal/native.ts";
import type { LoadedModel, NativeLoadedModel } from "./LoadedModel.ts";

export type ModelProps = {
  model: LoadedModel;
  modifiers?: ModifierConfig[];
};

const NativeModel = requireNativeView<
  Omit<ModelProps, "model"> & { model: NativeLoadedModel }
>(MODULE, "Model");

/** Shows a loaded model. Only works inside the `SpatialModelView` that loaded it. */
export function Model({ model, ...props }: ModelProps) {
  return <NativeModel {...props} model={model.native} />;
}
