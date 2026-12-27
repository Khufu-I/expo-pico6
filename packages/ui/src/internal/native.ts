export const MODULE = "ExpoPico6";

export type NativeEvent<T> = { nativeEvent: T };

/** Makes methods non-enumerable so that only the data crosses the native bridge. */
export const describeMethods = (methods: object): PropertyDescriptorMap =>
  Object.fromEntries(
    Object.entries(methods).map(([name, value]) => [name, { value }]),
  );
