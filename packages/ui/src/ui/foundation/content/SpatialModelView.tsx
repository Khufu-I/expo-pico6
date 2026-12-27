import type { ModifierConfig } from "@expo/ui/jetpack-compose/modifiers";
import { requireNativeModule, requireNativeView } from "expo";
import { type ReactNode, useState } from "react";

import { MODULE, type NativeEvent } from "../../../internal/native.ts";
import { LoadedModel, type NativeLoadedModel } from "./LoadedModel.ts";
import { ModelLoadingState } from "./ModelLoadingState.ts";
import type { Resizability } from "./Resizability.ts";
import type { Source } from "./Source.ts";

type ModelViewProps = {
  source: Source;
  /** Set a size here: the view has no intrinsic one while loading. */
  modifiers?: ModifierConfig[];
  /** @default Resizability.None */
  resizability?: Resizability;
};

type ModelViewCallbacks = {
  onLoad?: () => void;
  onError?: (reason: string) => void;
  onSuccess?: (model: LoadedModel) => void;
};

/** Like PICO's two overloads: `children` either gets the loading state, or comes with callbacks. */
export type SpatialModelViewProps = ModelViewProps &
  (
    | ({
        /** Rendered for every loading state. Omit it, and the callbacks, to just show the model. */
        children?: (state: ModelLoadingState) => ReactNode;
      } & { [Callback in keyof ModelViewCallbacks]?: never })
    | (ModelViewCallbacks & {
        /** Shown inside the view. The model is only shown by a `Model` in here. */
        children?: ReactNode;
      })
  );

type NativeModelViewProps = ModelViewProps & {
  children?: ReactNode;
  showsModel: boolean;
  onLoad: () => void;
  onError: (event: NativeEvent<{ message: string }>) => void;
  onSuccess: (event: NativeEvent<{ id: number; animations: string[] }>) => void;
};

const NativeModelView = requireNativeView<NativeModelViewProps>(
  MODULE,
  "SpatialModelView",
);

const nativeModule = requireNativeModule<{
  takeLoadedModel(id: number): NativeLoadedModel | null;
}>(MODULE);

function CallbackModelView({
  onLoad,
  onError,
  onSuccess,
  ...props
}: ModelViewProps & ModelViewCallbacks & { children?: ReactNode }) {
  // PICO's default content. It is rendered natively, without a round trip to JS.
  const showsModel =
    props.children === undefined && !onLoad && !onError && !onSuccess;
  return (
    <NativeModelView
      {...props}
      // PICO destroys a model once it is no longer shown, so switching has to load it again.
      key={String(showsModel)}
      showsModel={showsModel}
      onLoad={() => onLoad?.()}
      onError={(e) => onError?.(e.nativeEvent.message)}
      onSuccess={({ nativeEvent: { id, animations } }) => {
        // Null if the view unloaded the model while the event was on its way.
        const native = nativeModule.takeLoadedModel(id);
        if (native) onSuccess?.(new LoadedModel(native, animations));
      }}
    />
  );
}

function StateModelView({
  content,
  ...props
}: ModelViewProps & { content: (state: ModelLoadingState) => ReactNode }) {
  const [state, setState] = useState<ModelLoadingState>(
    ModelLoadingState.Loading,
  );
  const [uri, setUri] = useState(props.source.uri);
  if (uri !== props.source.uri) {
    setUri(props.source.uri);
    setState(ModelLoadingState.Loading);
  }
  return (
    <CallbackModelView
      {...props}
      onLoad={() => setState(ModelLoadingState.Loading)}
      onError={(reason) => setState(new ModelLoadingState.Error(reason))}
      onSuccess={(model) => setState(new ModelLoadingState.Success(model))}
    >
      {content(state)}
    </CallbackModelView>
  );
}

export function SpatialModelView({
  children,
  ...props
}: SpatialModelViewProps) {
  return typeof children === "function" ? (
    <StateModelView {...props} content={children} />
  ) : (
    <CallbackModelView {...props}>{children}</CallbackModelView>
  );
}
