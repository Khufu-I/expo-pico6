import assert from "node:assert/strict";
import { test } from "node:test";
import type { AnimationPlaybackController } from "../src/core/ecs/animation/AnimationPlaybackController.ts";
import { AnimationPlayConfig } from "../src/core/ecs/animation/AnimationPlayConfig.ts";
import { AnimationTransitionMode } from "../src/core/ecs/animation/AnimationTransitionMode.ts";
import {
  LoadedModel,
  type NativeLoadedModel,
} from "../src/ui/foundation/content/LoadedModel.ts";
import { ModelLoadingState } from "../src/ui/foundation/content/ModelLoadingState.ts";
import { Resizability } from "../src/ui/foundation/content/Resizability.ts";

function fakeNative() {
  const calls: unknown[][] = [];
  const controller = {} as AnimationPlaybackController;
  const native: NativeLoadedModel = {
    resizable: (...args) => void calls.push(["resizable", ...args]),
    playAnimation: (...args) => {
      calls.push(["playAnimation", ...args]);
      return controller;
    },
  };
  return { native, controller, calls };
}

test("playAnimation sends the clip by index, without changing the original", () => {
  const { native, controller, calls } = fakeNative();
  const player = new LoadedModel(native, ["Survey", "Walk"]).animationPlayer;
  const walk = player.getAnimationResources()[1];
  assert.ok(walk);
  const config = AnimationPlayConfig(0.3);

  assert.equal(walk.repeat(-1).getName(), "Walk");
  assert.equal(player.playAnimation(walk.repeat(-1), config), controller);
  player.playAnimation(walk);
  assert.deepEqual(calls, [
    ["playAnimation", native, 1, [-1], config],
    ["playAnimation", native, 1, [], undefined],
  ]);
});

test("a clip of another model keeps its owner", () => {
  const fox = fakeNative();
  const wolf = fakeNative();
  const [clip] = new LoadedModel(fox.native, [
    "Run",
  ]).animationPlayer.getAnimationResources();
  assert.ok(clip);
  new LoadedModel(wolf.native, []).animationPlayer.playAnimation(clip);
  assert.equal(wolf.calls[0]?.[1], fox.native);
});

test("resizable returns the same model", () => {
  const { native, calls } = fakeNative();
  const model = new LoadedModel(native, []);
  assert.equal(model.resizable(Resizability.FitInside), model);
  assert.deepEqual(calls, [["resizable", "FitInside"]]);
});

test("ModelLoadingState narrows with instanceof", () => {
  const describe = (state: ModelLoadingState) => {
    if (state instanceof ModelLoadingState.Success) return state.model;
    if (state instanceof ModelLoadingState.Error) return state.reason;
    return state.type;
  };
  const model = new LoadedModel(fakeNative().native, []);
  assert.equal(describe(new ModelLoadingState.Success(model)), model);
  assert.equal(describe(new ModelLoadingState.Error("404")), "404");
  assert.equal(describe(ModelLoadingState.Loading), "Loading");
});

test("AnimationPlayConfig has PICO's defaults", () => {
  assert.deepEqual(AnimationPlayConfig(), {
    transitionDuration: 0,
    transitionMode: AnimationTransitionMode.DEFAULT,
    blendLayer: -1,
    blendWeight: 1,
  });
});
