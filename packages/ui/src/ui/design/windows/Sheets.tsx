import type {
  DialogProperties,
  PaddingValuesRecord,
} from "@expo/ui/jetpack-compose";
import type { ModifierConfig } from "@expo/ui/jetpack-compose/modifiers";
import { requireNativeView } from "expo";
import type { ComponentType, ReactNode } from "react";

import { MODULE } from "../../../internal/native.ts";
import { toPaddingValues } from "../../../internal/padding.ts";
import { makeSlots, splitText } from "../../../internal/slot.ts";
import type { ViewPoint } from "../../platform/ViewPoint.ts";
import type { Dp } from "../../unit/Dp.ts";

export type BasicSheetProps = {
  /** Called when the user dismisses the sheet. Render it conditionally and remove it here. */
  onDismissRequest: () => void;
  /**
   * Omitting this turns `dismissOnBackPress` and `dismissOnClickOutside` off. As in Kotlin, passing
   * an object replaces PICO's defaults, so both are on unless it turns them off.
   */
  properties?: DialogProperties;
  /** Corner radius in dp. @default 20 */
  cornerRadius?: Dp;
  /** Only used in volumes. @default ViewPoint.All */
  followViewpoints?: readonly ViewPoint[];
  children?: ReactNode;
};

type CommonSheetProps = Omit<BasicSheetProps, "onDismissRequest"> & {
  /** Without any, the sheet is 480 dp wide. It is always between 360 and 600 dp. */
  modifiers?: ModifierConfig[];
  /**
   * Called by the default close button, and when the user dismisses the sheet. Render it
   * conditionally and remove it here.
   */
  onDismissRequest?: () => void;
  /** In dp, around `children` and `bottom`. The top only applies without a title bar. @default 32 */
  contentPadding?: Dp | PaddingValuesRecord;
  /** Space in dp between `children` and `bottom`. @default 32 */
  contentSpace?: Dp;
  /** A string is shown as PICO's `Text`. */
  title?: ReactNode;
  /** Shown below `children`. */
  bottom?: ReactNode;
};

export type SheetProps = CommonSheetProps & {
  /** At the start of the title bar. Defaults to a close button. Use `null` for none. */
  leadingAction?: ReactNode;
  /** At the end of the title bar. */
  trailingAction?: ReactNode;
};

export type HeadImageSheetProps = CommonSheetProps & {
  /** Shown at the top, up to the edges of the sheet. */
  headerImage: ReactNode;
  /** In front of `headerImage`, at its top start. Defaults to a close button. Use `<></>` or `null` for none. */
  closeIcon?: ReactNode;
};

type NativeSheetProps = Omit<
  CommonSheetProps,
  "contentPadding" | "title" | "bottom"
> & {
  contentPadding?: PaddingValuesRecord;
  titleText?: string;
  hasDefaultCloseButton: boolean;
  slots: string[];
};

const NativeBasicSheet = requireNativeView<BasicSheetProps>(
  MODULE,
  "BasicSheet",
);
const NativeSheet = requireNativeView<NativeSheetProps>(MODULE, "Sheet");
const NativeHeadImageSheet = requireNativeView<NativeSheetProps>(
  MODULE,
  "HeadImageSheet",
);

const renderSheet = (
  Native: ComponentType<NativeSheetProps>,
  {
    onDismissRequest,
    contentPadding,
    title,
    bottom,
    children,
    ...props
  }: CommonSheetProps,
  closeButton: ReactNode,
  ownSlots: Readonly<Record<string, ReactNode>>,
) => {
  const { text, element } = splitText(title);
  const slots = makeSlots({
    ...ownSlots,
    title: element,
    bottom,
  });
  return (
    <Native
      {...props}
      onDismissRequest={() => onDismissRequest?.()}
      contentPadding={
        contentPadding === undefined
          ? undefined
          : toPaddingValues(contentPadding)
      }
      titleText={text}
      hasDefaultCloseButton={closeButton === undefined}
      slots={slots.names}
    >
      {children}
      {slots.elements}
    </Native>
  );
};

/** Modal sheet at the center of the window, without a layout of its own. */
export function BasicSheet({ onDismissRequest, ...props }: BasicSheetProps) {
  return (
    <NativeBasicSheet {...props} onDismissRequest={() => onDismissRequest()} />
  );
}

/** Modal sheet at the center of the window, with a title bar. */
export function Sheet({ leadingAction, trailingAction, ...props }: SheetProps) {
  return renderSheet(NativeSheet, props, leadingAction, {
    leadingAction,
    trailingAction,
  });
}

/** Modal sheet at the center of the window, with an image at the top. */
export function HeadImageSheet({
  headerImage,
  closeIcon,
  ...props
}: HeadImageSheetProps) {
  return renderSheet(NativeHeadImageSheet, props, closeIcon, {
    headerImage,
    closeIcon,
  });
}
