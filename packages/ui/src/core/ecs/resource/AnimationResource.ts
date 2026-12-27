import type { NativeLoadedModel } from "../../../ui/foundation/content/LoadedModel.ts";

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
