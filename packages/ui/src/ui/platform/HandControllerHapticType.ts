export type HandControllerHapticType = {
  /** 0 to 255. */
  readonly level: number;
  /** 40 to 500. */
  readonly frequency: number;
  /** 0 to 1000. */
  readonly duration: number;
  readonly __brand: "HandControllerHapticType";
};

const makeType = (
  level: number,
  frequency: number,
  duration: number,
): HandControllerHapticType =>
  ({ level, frequency, duration }) as HandControllerHapticType;

export const HandControllerHapticType = Object.assign(makeType, {
  Press: makeType(70, 70, 5),
  Hover: makeType(38, 177, 5),
  Step: makeType(51, 65, 10),
  None: makeType(0, 0, 0),
  custom: makeType,
});
