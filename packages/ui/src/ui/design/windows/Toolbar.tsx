import { requireNativeView } from "expo";
import type { ReactNode } from "react";

import { MODULE } from "../../../internal/native.ts";
import { isEmpty, Slot } from "../../../internal/slot.ts";
import type { ViewPoint } from "../../platform/ViewPoint.ts";
import type { Dp } from "../../unit/Dp.ts";
import type { ToolbarSegmentConfiguration } from "./ToolbarDefaults.ts";

type CommonToolbarProps = {
  /** @default ViewPoint.All */
  followViewpoints?: readonly ViewPoint[];
  /** @default true */
  focusable?: boolean;
  /** Laid out in a row. */
  children?: ReactNode;
};

type SingleToolbarProps = CommonToolbarProps & {
  /** Corner radius in dp. @default 32 */
  cornerSize?: Dp;
  contentConfiguration?: never;
  supportingConfiguration?: never;
  supportingContent?: never;
};

type SegmentedToolbarProps = CommonToolbarProps & {
  cornerSize?: never;
  /** @default ToolbarDefaults.contentConfiguration() */
  contentConfiguration?: ToolbarSegmentConfiguration;
  /** @default ToolbarDefaults.supportingConfiguration() */
  supportingConfiguration?: ToolbarSegmentConfiguration;
  /** Shown in a second segment, after `children`. */
  supportingContent?: ReactNode;
};

/** One variant per PICO overload. Setting any segment prop selects the segmented one. */
export type ToolbarProps = SingleToolbarProps | SegmentedToolbarProps;

const NativeToolbar = requireNativeView<
  CommonToolbarProps & {
    cornerSize?: Dp;
    contentConfiguration?: ToolbarSegmentConfiguration;
    supportingConfiguration?: ToolbarSegmentConfiguration;
    hasSupportingContent: boolean;
  }
>(MODULE, "Toolbar");

/** Floating bar at the bottom center of the window. */
export function Toolbar({
  supportingContent,
  children,
  ...props
}: ToolbarProps) {
  const hasSupportingContent = !isEmpty(supportingContent);
  return (
    <NativeToolbar {...props} hasSupportingContent={hasSupportingContent}>
      {children}
      {hasSupportingContent && (
        <Slot slotName="supportingContent">{supportingContent}</Slot>
      )}
    </NativeToolbar>
  );
}
