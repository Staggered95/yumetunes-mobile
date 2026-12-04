import * as SecureStore from "expo-secure-store";

const ACCESS_TOKEN_KEY = "yumetunes_access_token";
const REFRESH_TOKEN_KEY = "yumetunes_refresh_token";

let cachedAccess: string | null | undefined = undefined;
let cachedRefresh: string | null | undefined = undefined;

export const tokenStorage = {
  async getAccessToken(): Promise<string | null> {
    if (cachedAccess !== undefined) return cachedAccess;
    try {
      cachedAccess = await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
      return cachedAccess;
    } catch {
      return null;
    }
  },

  async setAccessToken(token: string): Promise<void> {
    cachedAccess = token;
    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, token).catch(() => {});
  },

  async getRefreshToken(): Promise<string | null> {
    if (cachedRefresh !== undefined) return cachedRefresh;
    try {
      cachedRefresh = await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
      return cachedRefresh;
    } catch {
      return null;
    }
  },

  async setRefreshToken(token: string): Promise<void> {
    cachedRefresh = token;
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token).catch(() => {});
  },

  async clearTokens(): Promise<void> {
    cachedAccess = null;
    cachedRefresh = null;
    await Promise.all([
      SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY).catch(() => {}),
      SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY).catch(() => {}),
    ]);
  },
};