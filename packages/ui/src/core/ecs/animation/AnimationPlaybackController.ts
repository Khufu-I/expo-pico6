/**
 * Controls a playing animation. PICO only allows this on the main thread, so calls are queued there
 * in order, and the getters return promises. After the model is unloaded, calls do nothing.
 */
export type AnimationPlaybackController = {
  pause(): void;
  resume(): void;
  stop(): void;
  setSpeed(speed: number): void;
  /** In seconds. */
  setTime(time: number): void;
  close(): void;
  isValid(): Promise<boolean>;
  isPlaying(): Promise<boolean>;
  isComplete(): Promise<boolean>;
  isPaused(): Promise<boolean>;
  isStopped(): Promise<boolean>;
  getSpeed(): Promise<number>;
  /** In seconds. */
  getDuration(): Promise<number>;
  /** In seconds. */
  getTime(): Promise<number>;
};
