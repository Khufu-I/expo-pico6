class Allowed {
  readonly type = "Allowed" as const;
}

class NotAllowed {
  readonly type = "NotAllowed" as const;
}

class ErrorImpl {
  readonly type = "Error" as const;
  readonly code: number;
  readonly reason: string;

  constructor(code: number, reason: string) {
    this.code = code;
    this.reason = reason;
  }
}

type ErrorVariant = ((code: number, reason: string) => ErrorImpl) &
  (abstract new (
    ...args: never[]
  ) => ErrorImpl);

const ErrorVariant = Object.defineProperty(
  (code: number, reason: string): ErrorImpl => new ErrorImpl(code, reason),
  Symbol.hasInstance,
  { value: (v: unknown): v is ErrorImpl => v instanceof ErrorImpl },
) as ErrorVariant;

/** Kotlin's `result is OpenStageResult.Error` is `result instanceof OpenStageResult.Error`. */
export type OpenStageResult = Allowed | NotAllowed | ErrorImpl;

export const OpenStageResult = {
  Allowed: new Allowed(),
  NotAllowed: new NotAllowed(),
  Error: ErrorVariant,
} as const;
