/** How the user interacts with the content. */
export type InteractionKind = string & { readonly __brand: "InteractionKind" };

export const InteractionKind = {
  Unknown: "Unknown" as InteractionKind,
  DirectPinch: "DirectPinch" as InteractionKind,
  Poke: "Poke" as InteractionKind,
  GazePinch: "GazePinch" as InteractionKind,
  RayBasedPinch: "RayBasedPinch" as InteractionKind,
  Pointer: "Pointer" as InteractionKind,
} as const;
