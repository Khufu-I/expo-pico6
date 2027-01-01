import type { ModifierConfig } from "@expo/ui/jetpack-compose/modifiers";
import { requireNativeView } from "expo";
import type { ReactNode } from "react";

import { MODULE } from "../../../internal/native.ts";
import { makeSlots, Slot, splitText } from "../../../internal/slot.ts";
import type { Color } from "../../graphics/Color.ts";
import type { Dp } from "../../unit/Dp.ts";
import type { CoachmarkDirection } from "./CoachmarkDirection.ts";

export type CoachmarkBoxProps = {
  /** A `SimpleCoachmark`, `RichCoachmark` or `ImageCoachmark`. */
  coachmark: ReactNode;
  modifiers?: ModifierConfig[];
  /** @default true */
  showCoachmark?: boolean;
  /** @default CoachmarkDirection.ToEnd */
  direction?: CoachmarkDirection;
  /** Gap in dp between the coachmark and `children`. @default 8 */
  gap?: Dp;
  /** What the coachmark points at. */
  children?: ReactNode;
};

type CommonCoachmarkProps = {
  modifiers?: ModifierConfig[];
  /** Defaults to the `interaction` color of PICO's theme, a blue. */
  backgroundColor?: Color;
};

export type SimpleCoachmarkProps = CommonCoachmarkProps & {
  /** A string is shown as PICO's `Text`. */
  text: ReactNode;
  /** Shown after `text`, such as a `CoachmarkDefaults.CoachmarkButton`. */
  button?: ReactNode;
  /** Corner radius in dp. @default 8 */
  cornerSize?: Dp;
};

export type RichCoachmarkProps = CommonCoachmarkProps & {
  /** Shown at the top, in 384 x 210 dp. */
  image?: ReactNode;
  /** A string is shown as PICO's `Text`. */
  title?: ReactNode;
  /** Laid out in a row at the bottom end, such as `CoachmarkDefaults.CoachmarkButton`s. */
  buttons?: ReactNode;
  /** Corner radius in dp. Defaults to 16 with an `image`, and to 8 without. */
  cornerSize?: Dp;
  /** A string is shown as PICO's `Text`. */
  children?: ReactNode;
};

export type ImageCoachmarkProps = CommonCoachmarkProps & {
  /** Shown in 480 x 270 dp, including `padding`. */
  image: ReactNode;
  /** In front of `image`, at its top start. */
  button?: ReactNode;
  /** Corner radius in dp. @default 16 */
  cornerSize?: Dp;
  /** In dp, around `image`. @default 8 */
  padding?: Dp;
};

export type CoachmarkButtonProps = {
  onClick: () => void;
  modifiers?: ModifierConfig[];
  /** Laid out in a row. A string is shown as PICO's `Text`. */
  children?: ReactNode;
};

type NativeCoachmarkProps = CommonCoachmarkProps & {
  cornerSize?: Dp;
  slots: string[];
  children: ReactNode;
};

const NativeCoachmarkBox = requireNativeView<
  Omit<CoachmarkBoxProps, "coachmark">
>(MODULE, "CoachmarkBox");

const NativeSimpleCoachmark = requireNativeView<
  NativeCoachmarkProps & { text?: string }
>(MODULE, "SimpleCoachmark");

const NativeRichCoachmark = requireNativeView<
  NativeCoachmarkProps & { titleText?: string; contentText?: string }
>(MODULE, "RichCoachmark");

const NativeImageCoachmark = requireNativeView<
  NativeCoachmarkProps & { padding?: Dp }
>(MODULE, "ImageCoachmark");

const NativeCoachmarkButton = requireNativeView<{
  onButtonClick: () => void;
  modifiers?: ModifierConfig[];
  text?: string;
  children: ReactNode;
}>(MODULE, "CoachmarkButton");

/** Shows a tip in front of the window that points at `children`. */
export function CoachmarkBox({
  coachmark,
  children,
  ...props
}: CoachmarkBoxProps) {
  return (
    <NativeCoachmarkBox {...props}>
      {children}
      <Slot slotName="coachmark">{coachmark}</Slot>
    </NativeCoachmarkBox>
  );
}

/** Short text with an optional button. Only shown as the `coachmark` of a `CoachmarkBox`. */
export function SimpleCoachmark({
  text: content,
  button,
  ...props
}: SimpleCoachmarkProps) {
  const { text, element } = splitText(content);
  const slots = makeSlots({ text: element, button });
  return (
    <NativeSimpleCoachmark {...props} text={text} slots={slots.names}>
      {slots.elements}
    </NativeSimpleCoachmark>
  );
}

/** Text with an optional image, title and buttons. Only shown as the `coachmark` of a `CoachmarkBox`. */
export function RichCoachmark({
  image,
  title,
  buttons,
  children,
  ...props
}: RichCoachmarkProps) {
  const titleContent = splitText(title);
  const content = splitText(children);
  const slots = makeSlots({ image, title: titleContent.element, buttons });
  return (
    <NativeRichCoachmark
      {...props}
      titleText={titleContent.text}
      contentText={content.text}
      slots={slots.names}
    >
      {content.element}
      {slots.elements}
    </NativeRichCoachmark>
  );
}

/** Image with an optional button. Only shown as the `coachmark` of a `CoachmarkBox`. */
export function ImageCoachmark({
  image,
  button,
  ...props
}: ImageCoachmarkProps) {
  const slots = makeSlots({ image, button });
  return (
    <NativeImageCoachmark {...props} slots={slots.names}>
      {slots.elements}
    </NativeImageCoachmark>
  );
}

function CoachmarkButton({
  onClick,
  children,
  ...props
}: CoachmarkButtonProps) {
  const { text, element } = splitText(children);
  return (
    <NativeCoachmarkButton
      {...props}
      onButtonClick={() => onClick()}
      text={text}
    >
      {element}
    </NativeCoachmarkButton>
  );
}

export const CoachmarkDefaults = {
  /** Button in the colors of a coachmark. */
  CoachmarkButton,
} as const;
