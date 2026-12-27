export type ViewPoint = string & { readonly __brand: "ViewPoint" };

const viewPoints = {
  Front: "Front" as ViewPoint,
  Right: "Right" as ViewPoint,
  Back: "Back" as ViewPoint,
  Left: "Left" as ViewPoint,
} as const;

export const ViewPoint = {
  ...viewPoints,
  FrontOnly: [viewPoints.Front] as readonly ViewPoint[],
  All: Object.values(viewPoints) as readonly ViewPoint[],
} as const;
