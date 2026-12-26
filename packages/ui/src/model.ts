import type { AnimationPlayConfig, Resizability } from "./types";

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

/** The shared object behind a `LoadedModel`. As a view prop, only its id crosses the bridge. */
export type NativeLoadedModel = {
  resizable(resizability: Resizability): void;
  playAnimation(
    owner: NativeLoadedModel,
    index: number,
    repeats: readonly number[],
    config?: AnimationPlayConfig,
  ): AnimationPlaybackController;
};

type AnimationClip = {
  owner: NativeLoadedModel;
  index: number;
  name: string;
  repeats: readonly number[];
};

export class AnimationResource {
  /** @internal */
  readonly clip: AnimationClip;

  /** @internal */
  constructor(clip: AnimationClip) {
    this.clip = clip;
  }

  getName(): string {
    return this.clip.name;
  }

  /** Returns a new resource that plays `count` times, or loops when `count` is -1. */
  repeat(count: number): AnimationResource {
    return new AnimationResource({
      ...this.clip,
      repeats: [...this.clip.repeats, count],
    });
  }
}

export class SpatialAnimationPlayer {
  readonly #native: NativeLoadedModel;
  readonly #resources: readonly AnimationResource[];

  /** @internal */
  constructor(native: NativeLoadedModel, animations: readonly string[]) {
    this.#native = native;
    this.#resources = animations.map(
      (name, index) =>
        new AnimationResource({ owner: native, index, name, repeats: [] }),
    );
  }

  getAnimationResources(): readonly AnimationResource[] {
    return this.#resources;
  }

  /** Plays natively, so no JS runs per frame. */
  playAnimation(
    animationResource: AnimationResource,
    config?: AnimationPlayConfig,
  ): AnimationPlaybackController {
    const { owner, index, repeats } = animationResource.clip;
    return this.#native.playAnimation(owner, index, repeats, config);
  }
}

/** A model loaded by a `SpatialModelView`, which unloads it on unmount or when `source` changes. */
export class LoadedModel {
  readonly animationPlayer: SpatialAnimationPlayer;
  /** @internal */
  readonly native: NativeLoadedModel;

  /** @internal */
  constructor(native: NativeLoadedModel, animations: readonly string[]) {
    this.native = native;
    this.animationPlayer = new SpatialAnimationPlayer(native, animations);
  }

  /** Overrides the view's `resizability`. Call it before the model is shown. */
  resizable(resizability: Resizability): this {
    this.native.resizable(resizability);
    return this;
  }
}

class Loading {
  readonly type = "Loading";
}

class Success {
  readonly type = "Success";
  readonly model: LoadedModel;

  constructor(model: LoadedModel) {
    this.model = model;
  }
}

// biome-ignore lint/suspicious/noShadowRestrictedNames: only exported as ModelLoadingState.Error.
class Error {
  readonly type = "Error";
  readonly reason: string;

  constructor(reason: string) {
    this.reason = reason;
  }
}

/** Kotlin's `state is ModelLoadingState.Success` is `state instanceof ModelLoadingState.Success`. */
export type ModelLoadingState = Loading | Success | Error;
export const ModelLoadingState = {
  Loading: new Loading(),
  Success,
  Error,
} as const;
