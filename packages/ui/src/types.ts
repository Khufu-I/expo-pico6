import type { ModifierConfig } from '@expo/ui/jetpack-compose/modifiers';

export type { ModifierConfig };

export type Vector3 = { x: number; y: number; z: number };

export type RotationAxisName =
  | 'X' | 'Y' | 'Z' | 'XY' | 'XZ' | 'YZ' | 'XYZ'
  | 'NegX' | 'NegY' | 'NegZ';
/** A named axis, or a custom direction. */
export type RotationAxis3DInput = RotationAxisName | Vector3;

export type PivotName = 'Center' | 'Left' | 'Right' | 'Top' | 'Bottom' | 'Front' | 'Back';
/** A named pivot, or a point relative to the content's bounds. */
export type NormalizedPoint3DInput = PivotName | Vector3;

export type Rotation3DInput = {
  degree: number;
  axis: RotationAxis3DInput;
  /** @default 'Center' */
  pivot?: NormalizedPoint3DInput;
};

export type ViewPoint = 'Front' | 'Right' | 'Back' | 'Left';
