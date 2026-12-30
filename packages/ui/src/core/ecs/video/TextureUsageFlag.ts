/** Bit flags for how a texture can be used. */
export const TextureUsageFlag = {
  TEXTURE_USAGE_NONE: 0,
  /** Only for protected hardware paths, such as DRM. Not supported on the emulator. */
  TEXTURE_USAGE_PROTECTED_CONTENT: 1,
} as const;
