import { useCallback, useEffect, useState } from "react";
import { Platform } from "react-native";
import Constants from "expo-constants";
import * as FileSystem from "expo-file-system/legacy";
import * as IntentLauncher from "expo-intent-launcher";
import * as Device from "expo-device";

const GITHUB_RELEASE_URL =
  "https://api.github.com/repos/Staggered95/yumetunes-mobile/releases/latest";

export interface ReleaseInfo {
  version: string;
  notes: string;
  apkUrl: string;
}

interface GitHubAsset {
  name?: string;
  browser_download_url?: string;
}

const pickApkForDevice = (assets: GitHubAsset[]): GitHubAsset | undefined => {
  const apks = assets.filter((a) => a.name?.endsWith(".apk"));
  if (apks.length === 0) return undefined;

  // Ordered by device preference, e.g. ["arm64-v8a", "armeabi-v7a"]
  const supportedAbis = Device.supportedCpuArchitectures ?? [];
  for (const abi of supportedAbis) {
    const match = apks.find((a) => a.name?.includes(abi));
    if (match) return match;
  }

  return (
    apks.find((a) => a.name?.includes("universal")) ??
    apks.find((a) => a.name?.includes("arm64-v8a")) ??
    apks[0]
  );
};

const normalizeVersion = (v: string) =>
  v
    .replace(/^v/i, "")
    .split(".")
    .map((n) => parseInt(n, 10) || 0);

const isNewerVersion = (remote: string, local: string): boolean => {
  const r = normalizeVersion(remote);
  const l = normalizeVersion(local);
  const len = Math.max(r.length, l.length);
  for (let i = 0; i < len; i++) {
    if ((r[i] ?? 0) > (l[i] ?? 0)) return true;
    if ((r[i] ?? 0) < (l[i] ?? 0)) return false;
  }
  return false;
};

export function useUpdateChecker() {
  const [release, setRelease] = useState<ReleaseInfo | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState(false);

  const currentVersion = Constants.expoConfig?.version ?? "1.0.0";

  useEffect(() => {
    if (Platform.OS !== "android" || __DEV__) return;

    const controller = new AbortController();

    fetch(GITHUB_RELEASE_URL, {
      headers: { Accept: "application/vnd.github+json" },
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data?.tag_name || !Array.isArray(data.assets)) return;

        const apkAsset = pickApkForDevice(data.assets);
        if (!apkAsset?.browser_download_url) return;

        if (isNewerVersion(data.tag_name, currentVersion)) {
          setRelease({
            version: data.tag_name.replace(/^v/i, ""),
            notes: data.body?.trim() || "Bug fixes and improvements.",
            apkUrl: apkAsset.browser_download_url,
          });
        }
      })
      .catch(() => {
        // Silent fail on network/rate-limit errors
      });

    return () => controller.abort();
  }, [currentVersion]);

  const downloadAndInstall = useCallback(async () => {
    if (!release || isDownloading) return;

    setIsDownloading(true);
    setProgress(0);
    setError(null);

    try {
      const fileUri = `${FileSystem.cacheDirectory}yumetunes-${release.version}.apk`;

      const downloadResumable = FileSystem.createDownloadResumable(
        release.apkUrl,
        fileUri,
        {},
        ({ totalBytesWritten, totalBytesExpectedToWrite }) => {
          if (totalBytesExpectedToWrite > 0) {
            setProgress(totalBytesWritten / totalBytesExpectedToWrite);
          }
        }
      );

      const result = await downloadResumable.downloadAsync();
      if (!result?.uri) throw new Error("Download failed.");

      const contentUri = await FileSystem.getContentUriAsync(result.uri);

      // FLAG_GRANT_READ_URI_PERMISSION (1) | FLAG_ACTIVITY_NEW_TASK (0x10000000)
      await IntentLauncher.startActivityAsync("android.intent.action.VIEW", {
        data: contentUri,
        flags: 1 | 0x10000000,
        type: "application/vnd.android.package-archive",
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to install update."
      );
    } finally {
      setIsDownloading(false);
    }
  }, [release, isDownloading]);

  return {
    visible: Boolean(release) && !dismissed,
    currentVersion,
    release,
    isDownloading,
    progress,
    error,
    downloadAndInstall,
    dismiss: () => setDismissed(true),
  };
}