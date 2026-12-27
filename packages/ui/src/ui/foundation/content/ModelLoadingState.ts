import type { LoadedModel } from "./LoadedModel.ts";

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
