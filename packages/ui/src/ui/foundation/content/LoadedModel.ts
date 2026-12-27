import type { AnimationPlaybackController } from "../../../core/ecs/animation/AnimationPlaybackController.ts";
import type { AnimationPlayConfig } from "../../../core/ecs/animation/AnimationPlayConfig.ts";
import type { Resizability } from "./Resizability.ts";
import { SpatialAnimationPlayer } from "./SpatialAnimationPlayer.ts";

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
