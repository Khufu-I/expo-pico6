import { requireNativeModule, requireNativeView } from "expo";
import { type ComponentType, type ReactNode, useState } from "react";

import type { Rotation3D } from "../geometry";
import {
  LoadedModel,
  ModelLoadingState,
  type NativeLoadedModel,
} from "../model";
import type { Source } from "../source";
import type {
  ModifierConfig,
  Resizability,
  Vector3,
  ViewPoint,
} from "../types";

const MODULE = "ExpoPico6";

type NativeEvent<T> = { nativeEvent: T };

// region SpatialModelView

type ModelViewProps = {
  /** `Source`, or the URI of a remote (downloaded and cached) or local file. */
  source: Source | { uri: string };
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

// endregion

// region StereoImage

export type StereoImageProps = {
  /** `asset://`, `file://` or `https://`. */
  uri: string;
  textureLayout: "SideBySide" | "TopAndBottom";
  onError?: (error: { message: string }) => void;
  modifiers?: ModifierConfig[];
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
    <NativeStereoImage {...props} onError={(e) => onError?.(e.nativeEvent)} />
  );
}

// endregion

// region Subwindow

/** Width PICO fixes for every `Subwindow`. The height always matches the main window. */
export const SUBWINDOW_WIDTH_DP = 360 as const;
const SUBWINDOW_DEFAULT_GAP_DP = 24;

export type SubwindowProps = {
  children?: ReactNode;
  /** @default 'Default' (right in LTR layouts, left in RTL) */
  placement?: "Default" | "Left" | "Right";
  /**
   * In dp. A number is the gap between the subwindow and the main window, on whichever side it is.
   * Pass an object for a raw x, y, z offset; that needs an explicit `placement` to be predictable.
   * @default 24
   */
  offset?: number | Partial<Vector3>;
  /** `pivot.z` is ignored by PICO. */
  rotation3D?: Rotation3D;
  /** @default ViewPoint.All */
  followViewpoints?: readonly ViewPoint[];
  /** @default true */
  focusable?: boolean;
};

type NativeSubwindowProps = Omit<SubwindowProps, "offset"> & {
  gap?: number;
  offset?: Vector3;
};

const NativeSubwindow = requireNativeView<NativeSubwindowProps>(
  MODULE,
  "Subwindow",
);

export function Subwindow({ offset, ...props }: SubwindowProps) {
  const isGap = typeof offset === "number";
  return (
    <NativeSubwindow
      {...props}
      gap={isGap && offset !== SUBWINDOW_DEFAULT_GAP_DP ? offset : undefined}
      offset={offset && !isGap ? { x: 0, y: 0, z: 0, ...offset } : undefined}
    />
  );
}

// endregion

// region Toolbar, SpatialPopup, TabBar

export type ToolbarProps = {
  children?: ReactNode;
  /** @default ViewPoint.All */
  followViewpoints?: readonly ViewPoint[];
  /** @default true */
  focusable?: boolean;
  /** Corner radius in dp. */
  cornerSize?: number;
};

/** Floating bar at the bottom center of the window. Children are laid out in a row. */
export const Toolbar: ComponentType<ToolbarProps> = requireNativeView(
  MODULE,
  "Toolbar",
);

export type SpatialPopupProps = {
  children?: ReactNode;
  /** Render the popup conditionally and remove it here. */
  onDismissRequest?: () => void;
  /** @default false */
  disableMaterialBackground?: boolean;
  modifiers?: ModifierConfig[];
};

const NativeSpatialPopup = requireNativeView<SpatialPopupProps>(
  MODULE,
  "SpatialPopup",
);

/** Popup anchored to its parent, floating in front of the window. */
export function SpatialPopup({
  onDismissRequest,
  ...props
}: SpatialPopupProps) {
  return (
    <NativeSpatialPopup
      {...props}
      onDismissRequest={() => onDismissRequest?.()}
    />
  );
}

export type TabBarItem = {
  key: string;
  title: string;
  /** Name of an Android drawable resource. The title is shown when omitted. */
  icon?: string;
  badge?: number;
};

export type TabBarProps = {
  /** At most 7. PICO's TabBar declares tabs as data, so it takes no children. */
  items: TabBarItem[];
  selectedKey?: string;
  onSelect?: (key: string) => void;
  /** @default ViewPoint.All */
  followViewpoints?: readonly ViewPoint[];
  /** @default true */
  focusable?: boolean;
};

type NativeTabBarProps = Omit<TabBarProps, "onSelect"> & {
  onSelect: (event: NativeEvent<{ key: string }>) => void;
};

const NativeTabBar = requireNativeView<NativeTabBarProps>(MODULE, "TabBar");

/** Floating navigation at the top center of the window. */
export function TabBar({ onSelect, ...props }: TabBarProps) {
  return (
    <NativeTabBar {...props} onSelect={(e) => onSelect?.(e.nativeEvent.key)} />
  );
}

// endregion
