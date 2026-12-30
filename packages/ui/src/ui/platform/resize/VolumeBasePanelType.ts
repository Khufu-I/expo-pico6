export type VolumeBasePanelType = string & {
  readonly __brand: "VolumeBasePanelType";
};

export const VolumeBasePanelType = {
  Default: "Default" as VolumeBasePanelType,
  /** No base panel. */
  None: "None" as VolumeBasePanelType,
} as const;
