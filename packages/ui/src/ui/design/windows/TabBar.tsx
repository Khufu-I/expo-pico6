import type { ModifierConfig } from "@expo/ui/jetpack-compose/modifiers";
import { requireNativeView } from "expo";
import type { ReactNode } from "react";

import { MODULE } from "../../../internal/native.ts";
import { isEmpty, Slot } from "../../../internal/slot.ts";
import type { ViewPoint } from "../../platform/ViewPoint.ts";
import type { Dp } from "../../unit/Dp.ts";

export type TabBarProps = {
  /** @default ViewPoint.All */
  followViewpoints?: readonly ViewPoint[];
  /** @default true */
  focusable?: boolean;
  /** Height in dp of the area that shows the selected item's `extraContent`. @default 56 */
  extraContentHeight?: Dp;
  /** `TabBar.Item` elements, at most 7. */
  children?: ReactNode;
};

export type TabBarItemProps = {
  selected: boolean;
  onClick: () => void;
  /** A string is shown as PICO's `Text`. */
  mainContent: ReactNode;
  modifiers?: ModifierConfig[];
  /** A number is shown as PICO's `NumberBadge`. */
  badge?: ReactNode;
  /** Label below `mainContent`. A string is shown as PICO's `Text`. */
  supportContent?: ReactNode;
  /** Shown below the tabs while this item is selected. */
  extraContent?: ReactNode;
};

type TabBarSlot = "mainContent" | "badge" | "supportContent" | "extraContent";

const NativeTabBar = requireNativeView<TabBarProps>(MODULE, "TabBar");

const NativeTabBarItem = requireNativeView<{
  selected: boolean;
  onItemClick: () => void;
  modifiers?: ModifierConfig[];
  mainText?: string;
  badgeNumber?: number;
  supportText?: string;
  slots: TabBarSlot[];
  children: ReactNode;
}>(MODULE, "TabBarItem");

function TabBarItem({
  selected,
  onClick,
  mainContent,
  modifiers,
  badge,
  supportContent,
  extraContent,
}: TabBarItemProps) {
  const mainText = typeof mainContent === "string" ? mainContent : undefined;
  const badgeNumber = typeof badge === "number" ? badge : undefined;
  const supportText =
    typeof supportContent === "string" ? supportContent : undefined;
  const slots = (
    [
      ["mainContent", mainText === undefined && mainContent],
      ["badge", badgeNumber === undefined && badge],
      ["supportContent", supportText === undefined && supportContent],
      ["extraContent", extraContent],
    ] satisfies [TabBarSlot, ReactNode][]
  ).filter(([, node]) => !isEmpty(node));
  return (
    <NativeTabBarItem
      selected={selected}
      onItemClick={() => onClick()}
      modifiers={modifiers}
      mainText={mainText}
      badgeNumber={badgeNumber}
      supportText={supportText}
      slots={slots.map(([name]) => name)}
    >
      {slots.map(([name, node]) => (
        <Slot key={name} slotName={name}>
          {node}
        </Slot>
      ))}
    </NativeTabBarItem>
  );
}

/** Floating navigation at the top center of the window. */
export function TabBar(props: TabBarProps) {
  return <NativeTabBar {...props} />;
}

TabBar.Item = TabBarItem;
