export type Source = { readonly uri: string; readonly __brand: "Source" };

const makeSource = (uri: string): Source => ({ uri }) as Source;

/** Where a `SpatialModelView` loads its model from. */
export const Source = {
  /** A file in Android assets. */
  assets: (path: string): Source => makeSource(`asset://${path}`),
  /** A local file. */
  file: (absolutePath: string): Source => makeSource(`file://${absolutePath}`),
} as const;
