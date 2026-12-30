/** Sound effects of PICO OS. */
export type SpatialSoundEffect = string & {
  readonly __brand: "SpatialSoundEffect";
};

export const SpatialSoundEffect = {
  OpClick: "OpClick" as SpatialSoundEffect,
  OpDragBegin: "OpDragBegin" as SpatialSoundEffect,
  OpDragEnd: "OpDragEnd" as SpatialSoundEffect,
  OpLongPress: "OpLongPress" as SpatialSoundEffect,
  OpDragScale: "OpDragScale" as SpatialSoundEffect,
  StateSelected: "StateSelected" as SpatialSoundEffect,
  StateUnselected: "StateUnselected" as SpatialSoundEffect,
  StateOn: "StateOn" as SpatialSoundEffect,
  StateOff: "StateOff" as SpatialSoundEffect,
  OpClose: "OpClose" as SpatialSoundEffect,
  StateSuccess: "StateSuccess" as SpatialSoundEffect,
  StateFailure: "StateFailure" as SpatialSoundEffect,
} as const;
