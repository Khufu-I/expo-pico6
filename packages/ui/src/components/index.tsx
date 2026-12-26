import { requireNativeView } from "expo";
import type { ComponentType, ReactNode } from "react";

import type { Rotation3D } from "../geometry";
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

export type LoadedModel = {
  /** Names of the model's animation resources. */
  animations: string[];
};

export type ModelAnimation = {
  /** Clip name, as reported by `onSuccess`. Defaults to the first clip. */
  name?: string;
  /** Times to play, or -1 to loop. @default -1 */
  repeat?: number;
  /** @default 1 */
  speed?: number;
  paused?: boolean;
  /** Blend time in seconds. */
  transitionDuration?: number;
};

export type SpatialModelViewProps = {
  /** `Source`, or the URI of a remote (downloaded and cached) or local file. */
  source: Source | { uri: string };
  /** Set a size here: the view has no intrinsic one while loading. */
  modifiers?: ModifierConfig[];
  /** @default Resizability.None */
  resizability?: Resizability;
  onLoad?: () => void;
  onError?: (reason: string) => void;
  onSuccess?: (model: LoadedModel) => void;
  /** Shown inside the view, together with the model. */
  children?: ReactNode;
  /** Plays natively, so no JS runs per frame. Omit to stop. */
  animation?: ModelAnimation;
};

type NativeModelViewProps = Omit<
  SpatialModelViewProps,
  "onSuccess" | "onError"
> & {
  onSuccess: (event: NativeEvent<LoadedModel>) => void;
  onError: (event: NativeEvent<{ message: string }>) => void;
};

const NativeModelView = requireNativeView<NativeModelViewProps>(
  MODULE,
  "SpatialModelView",
);

export function SpatialModelView({
  onLoad,
  onError,
  onSuccess,
  ...props
}: SpatialModelViewProps) {
  return (
    <NativeModelView
      {...props}
      onLoad={() => onLoad?.()}
      onError={(e) => onError?.(e.nativeEvent.message)}
      onSuccess={(e) => onSuccess?.(e.nativeEvent)}
    />
  );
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
