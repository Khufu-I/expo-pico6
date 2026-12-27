import { requireNativeView } from "expo";

import { MODULE, type NativeEvent } from "../../../internal/native.ts";
import type { ViewPoint } from "../../platform/ViewPoint.ts";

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
