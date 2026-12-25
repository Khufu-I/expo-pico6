import * as ExpoUI from "@expo/ui/jetpack-compose";
import * as ExpoUIModifiers from "@expo/ui/jetpack-compose/modifiers";
import * as SpatialUI from "@expo-pico6/ui";
import * as React from "react";
import * as JsxRuntime from "react/jsx-runtime";

import { type BundleFormat, evaluateBundle } from "./evaluate";

/**
 * The app owns the single `Host`. Bundles written as standalone screens bring their own, so inside
 * a bundle `Host` only renders its children.
 */
const PassthroughHost = ({ children }: { children?: React.ReactNode }) => (
  <>{children}</>
);

const MODULES = Object.freeze({
  react: React,
  "react/jsx-runtime": JsxRuntime,
  "@expo/ui/jetpack-compose": Object.freeze({
    ...ExpoUI,
    Host: PassthroughHost,
  }),
  "@expo/ui/jetpack-compose/modifiers": ExpoUIModifiers,
  "@expo-pico6/ui": Object.freeze({ ...SpatialUI }),
});

export type DynamicBundleSource = ({ code: string } | { uri: string }) & {
  /** `js` is CommonJS using `react/jsx-runtime`. `jsx` is transformed on the device. @default 'js' */
  format?: BundleFormat;
};

export type DynamicBundleHostRef = {
  /** Swaps in a new bundle. Resolves with the revision once it is committed to state. */
  load(source: DynamicBundleSource): Promise<number>;
};

export type DynamicBundleHostProps = Omit<
  React.ComponentProps<typeof ExpoUI.Host>,
  "children"
> & {
  source?: DynamicBundleSource;
  /** Compose content shown until a bundle loads, and when one crashes while rendering. */
  fallback?: React.ReactNode;
  onLoad?: (revision: number) => void;
  /** Load, evaluation and render errors. After a failed load the previous bundle stays mounted. */
  onError?: (error: Error) => void;
  ref?: React.Ref<DynamicBundleHostRef>;
};

class BundleErrorBoundary extends React.Component<
  {
    children: React.ReactNode;
    fallback: React.ReactNode;
    onError: (error: Error) => void;
  },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    this.props.onError(error);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

async function readSource(source: DynamicBundleSource): Promise<string> {
  if ("code" in source) return source.code;
  const response = await fetch(source.uri);
  if (!response.ok)
    throw new Error(`HTTP ${response.status} loading ${source.uri}`);
  return response.text();
}

export function DynamicBundleHost({
  source,
  fallback = null,
  onLoad,
  onError,
  ref,
  ...hostProps
}: DynamicBundleHostProps) {
  const [bundle, setBundle] = React.useState<{
    Component: React.ComponentType;
    revision: number;
  } | null>(null);
  const request = React.useRef(0);
  const callbacks = React.useRef({ onLoad, onError });
  React.useEffect(() => {
    callbacks.current = { onLoad, onError };
  });

  const load = React.useCallback(async (next: DynamicBundleSource) => {
    const revision = ++request.current;
    const Component = evaluateBundle(
      await readSource(next),
      MODULES,
      next.format,
    );
    // A newer load started while this one was downloading.
    if (revision !== request.current) return request.current;
    setBundle({ Component, revision });
    callbacks.current.onLoad?.(revision);
    return revision;
  }, []);

  React.useImperativeHandle(ref, () => ({ load }), [load]);

  // `source` is usually an inline object, so the effect depends on its contents instead.
  const code = source && "code" in source ? source.code : undefined;
  const uri = source && "uri" in source ? source.uri : undefined;
  const format = source?.format;
  React.useEffect(() => {
    let next: DynamicBundleSource;
    if (code !== undefined) next = { code, format };
    else if (uri !== undefined) next = { uri, format };
    else return;
    load(next).catch((error) => callbacks.current.onError?.(error));
    return () => {
      request.current++;
    };
  }, [code, uri, format, load]);

  const reportError = React.useCallback(
    (error: Error) => callbacks.current.onError?.(error),
    [],
  );

  return (
    <ExpoUI.Host {...hostProps}>
      {bundle ? (
        // A new key unmounts the previous tree, which disposes its native Compose content.
        <BundleErrorBoundary
          key={bundle.revision}
          fallback={fallback}
          onError={reportError}
        >
          <bundle.Component />
        </BundleErrorBoundary>
      ) : (
        fallback
      )}
    </ExpoUI.Host>
  );
}
