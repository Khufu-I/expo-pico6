import { Offset3D } from "../../../geometry/Offset3D.ts";
import { Rotation3D } from "../../geometry/Rotation3D.ts";

/** Position and rotation of a hand or controller. */
export type InputDevicePose = {
  readonly rawPosition: Offset3D;
  readonly rawRotation: Rotation3D;
  readonly __brand: "InputDevicePose";
};

const makePose = (
  rawPosition: Offset3D,
  rawRotation: Rotation3D,
): InputDevicePose => ({ rawPosition, rawRotation }) as InputDevicePose;

export const InputDevicePose = Object.assign(makePose, {
  identity: (): InputDevicePose =>
    makePose(Offset3D.Zero, Rotation3D.identity()),
});
