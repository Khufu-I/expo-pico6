import type { AnimationPlaybackController } from "../../../core/ecs/animation/AnimationPlaybackController.ts";
import type { AnimationPlayConfig } from "../../../core/ecs/animation/AnimationPlayConfig.ts";
import { AnimationResource } from "../../../core/ecs/resource/AnimationResource.ts";
import type { NativeLoadedModel } from "./LoadedModel.ts";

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
