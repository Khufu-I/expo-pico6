export type CypressMediaPlayerErrorCode = {
  readonly name: string;
  readonly code: number;
  readonly __brand: "CypressMediaPlayerErrorCode";
};

const errorCode = (name: string, code: number): CypressMediaPlayerErrorCode =>
  Object.freeze({ name, code }) as CypressMediaPlayerErrorCode;

export const CypressMediaPlayerErrorCode = {
  ERROR_UNKNOWN: errorCode("ERROR_UNKNOWN", -1),
  ERROR_NO_MEMORY: errorCode("ERROR_NO_MEMORY", -4),
  /** Invalid argument. */
  ERROR_INVALID: errorCode("ERROR_INVALID", -8),
  ERROR_SYSTEM: errorCode("ERROR_SYSTEM", -16),
  ERROR_AUDIO: errorCode("ERROR_AUDIO", -32),
  ERROR_VIDEO: errorCode("ERROR_VIDEO", -64),
  /** No stream info found. */
  ERROR_STREAM: errorCode("ERROR_STREAM", -128),
  ERROR_DEMUXER: errorCode("ERROR_DEMUXER", -256),
  /** No decoder found. */
  ERROR_DECODER: errorCode("ERROR_DECODER", -512),
  ERROR_IO: errorCode("ERROR_IO", -1024),
} as const;
