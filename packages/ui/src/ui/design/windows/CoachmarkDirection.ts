/** The side of the anchor that a coachmark is on. */
export type CoachmarkDirection = string & {
  readonly __brand: "CoachmarkDirection";
};

export const CoachmarkDirection = {
  ToStart: "ToStart" as CoachmarkDirection,
  ToEnd: "ToEnd" as CoachmarkDirection,
  Above: "Above" as CoachmarkDirection,
  Below: "Below" as CoachmarkDirection,
} as const;
