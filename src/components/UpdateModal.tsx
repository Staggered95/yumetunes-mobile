import React from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { vars } from "nativewind";
import { useTheme } from "@/context/ThemeContext";
import { useUpdateChecker } from "@/hooks/useUpdateChecker";

export default function UpdateModal() {
  const { colors } = useTheme();
  const {
    visible,
    currentVersion,
    release,
    isDownloading,
    progress,
    error,
    downloadAndInstall,
    dismiss,
  } = useUpdateChecker();

  if (!visible || !release) return null;

  const percent = Math.round(progress * 100);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={() => {
        if (!isDownloading) dismiss();
      }}
    >
      <View
        style={vars(colors)}
        className="flex-1 items-center justify-center bg-black/75 px-6"
      >
        <View className="w-full max-w-sm rounded-3xl border border-border bg-background-secondary p-6">
          <View className="mb-3 flex-row items-center gap-3">
            <View className="h-10 w-10 items-center justify-center rounded-2xl bg-accent-primary/15">
              <Feather
                name="download-cloud"
                size={20}
                color={colors["--acc-primary"]}
              />
            </View>
            <View className="flex-1">
              <Text className="text-lg font-black text-text-primary">
                Update Available
              </Text>
              <Text className="text-xs font-semibold text-text-secondary">
                v{currentVersion} → v{release.version}
              </Text>
            </View>
          </View>

          <ScrollView
            className="mb-5 max-h-40 rounded-2xl bg-background-primary p-3.5"
            showsVerticalScrollIndicator={false}
          >
            <Text className="text-xs leading-relaxed text-text-secondary">
              {release.notes}
            </Text>
          </ScrollView>

          {isDownloading && (
            <View className="mb-4 gap-1.5">
              <View className="h-2 w-full overflow-hidden rounded-full bg-background-primary">
                <View
                  style={{ width: `${percent}%` }}
                  className="h-full rounded-full bg-accent-primary"
                />
              </View>
              <Text className="text-right text-[11px] font-bold text-text-muted">
                Downloading... {percent}%
              </Text>
            </View>
          )}

          {error && (
            <Text className="mb-4 text-xs font-semibold text-red-400">
              {error}
            </Text>
          )}

          <View className="flex-row gap-3">
            <Pressable
              disabled={isDownloading}
              onPress={dismiss}
              className={`flex-1 items-center rounded-xl border border-border py-3 ${
                isDownloading ? "opacity-40" : "active:bg-background-hover"
              }`}
            >
              <Text className="text-xs font-bold uppercase tracking-wider text-text-secondary">
                Later
              </Text>
            </Pressable>

            <Pressable
              disabled={isDownloading}
              onPress={downloadAndInstall}
              className={`flex-1 items-center rounded-xl bg-accent-primary py-3 ${
                isDownloading ? "opacity-60" : "active:scale-95"
              }`}
            >
              <Text className="text-xs font-black uppercase tracking-wider text-background-primary">
                {isDownloading ? "Downloading" : "Update Now"}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}