/**
 * Compose's 2D `Alignment`, for `Box3D`'s `align` modifier. Compatible with `@expo/ui`'s `align`
 * modifier and `contentAlignment` props.
 */
export type Alignment = (
  | "topStart"
  | "topCenter"
  | "topEnd"
  | "centerStart"
  | "center"
  | "centerEnd"
  | "bottomStart"
  | "bottomCenter"
  | "bottomEnd"
) & { readonly __brand: "Alignment" };

export const Alignment = {
  TopStart: "topStart" as Alignment,
  TopCenter: "topCenter" as Alignment,
  TopEnd: "topEnd" as Alignment,
  CenterStart: "centerStart" as Alignment,
  Center: "center" as Alignment,
  CenterEnd: "centerEnd" as Alignment,
  BottomStart: "bottomStart" as Alignment,
  BottomCenter: "bottomCenter" as Alignment,
  BottomEnd: "bottomEnd" as Alignment,
} as const;
