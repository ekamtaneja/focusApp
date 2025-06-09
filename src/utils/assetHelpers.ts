import { Asset } from "expo-asset";

/**
 * Convert React Native require() asset to URL string for TrackPlayer
 */
export async function getAssetUri(assetModule: any): Promise<string> {
  try {
    const asset = Asset.fromModule(assetModule);
    await asset.downloadAsync();
    return asset.localUri || asset.uri;
  } catch (error) {
    console.error("Failed to get asset URI:", error);
    throw error;
  }
}

/**
 * Batch convert multiple assets
 */
export async function getMultipleAssetUris(
  assetModules: any[],
): Promise<string[]> {
  try {
    const promises = assetModules.map((module) => getAssetUri(module));
    return await Promise.all(promises);
  } catch (error) {
    console.error("Failed to get multiple asset URIs:", error);
    throw error;
  }
}
