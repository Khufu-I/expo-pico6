import { requireNativeModule } from 'expo';

const native = requireNativeModule<{
  cacheAsset(url: string): Promise<string>;
  clearAssetCache(): Promise<void>;
}>('ExpoPico6');

/** Downloads a remote model or image and returns its local `file://` URI. */
export const cacheAsset = (url: string) => native.cacheAsset(url);
export const clearAssetCache = () => native.clearAssetCache();
