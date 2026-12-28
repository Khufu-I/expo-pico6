import { expect, test } from "@jest/globals";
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
  const config = AnimationPlayConfig(0.3);

  expect(walk.repeat(-1).getName()).toBe("Walk");
  expect(player.playAnimation(walk.repeat(-1), config)).toBe(controller);
  player.playAnimation(walk);
  expect(calls).toStrictEqual([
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
  new LoadedModel(wolf.native, []).animationPlayer.playAnimation(clip);
  expect(wolf.calls[0]?.[1]).toBe(fox.native);
});

test("resizable returns the same model", () => {
  const { native, calls } = fakeNative();
  const model = new LoadedModel(native, []);
  expect(model.resizable(Resizability.FitInside)).toBe(model);
  expect(calls).toStrictEqual([["resizable", "FitInside"]]);
});

test("ModelLoadingState narrows with instanceof", () => {
  const describe = (state: ModelLoadingState) => {
    if (state instanceof ModelLoadingState.Success) return state.model;
    if (state instanceof ModelLoadingState.Error) return state.reason;
    return state.type;
  };
  const model = new LoadedModel(fakeNative().native, []);
  expect(describe(new ModelLoadingState.Success(model))).toBe(model);
  expect(describe(new ModelLoadingState.Error("404"))).toBe("404");
  expect(describe(ModelLoadingState.Loading)).toBe("Loading");
});

test("AnimationPlayConfig has PICO's defaults", () => {
  expect(AnimationPlayConfig()).toStrictEqual({
    transitionDuration: 0,
    transitionMode: AnimationTransitionMode.DEFAULT,
    blendLayer: -1,
    blendWeight: 1,
  });
});
