import React from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { vars } from "nativewind";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/context/ThemeContext";

export type FeatherIconName = keyof typeof Feather.glyphMap;

export interface ActionSheetItem {
  id: string;
  label: string;
  icon: FeatherIconName;
  onPress: () => void;
  danger?: boolean;
  dividerBefore?: boolean;
}

export interface ActionSheetConfig {
  title: string;
  subtitle?: string | null;
  items: ActionSheetItem[];
}

interface ActionSheetProps {
  config: ActionSheetConfig | null;
  onClose: () => void;
}

export default function ActionSheet({ config, onClose }: ActionSheetProps) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  return (
    <Modal
      visible={Boolean(config)}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={vars(colors)} className="flex-1 justify-end">
        <Pressable
          onPress={onClose}
          className="absolute inset-0 bg-black/60"
        />

        {config && (
          <View
            style={{
              paddingBottom: Math.max(insets.bottom, 16),
              elevation: 24,
            }}
            className="rounded-t-3xl border-t border-border bg-background-secondary px-4 pt-3"
          >
            {/* Sheet Handle */}
            <View className="mb-3 items-center">
              <View className="h-1 w-10 rounded-full bg-border" />
            </View>

            {/* Context Header */}
            <View className="mb-2 border-b border-border px-2 pb-3">
              <Text
                className="text-sm font-black text-text-primary"
                numberOfLines={1}
              >
                {config.title}
              </Text>
              {Boolean(config.subtitle) && (
                <Text
                  className="mt-0.5 text-xs text-text-secondary"
                  numberOfLines={1}
                >
                  {config.subtitle}
                </Text>
              )}
            </View>

            {/* Action Rows */}
            <View className="gap-1 py-1">
              {config.items.map((item, index) => (
                <React.Fragment key={item.id}>
                  {item.dividerBefore && index > 0 && (
                    <View className="mx-2 my-1 h-px bg-border" />
                  )}
                  <Pressable
                    onPress={() => {
                      onClose();
                      item.onPress();
                    }}
                    className="flex-row items-center gap-3.5 rounded-xl px-3 py-3.5 active:opacity-70"
                  >
                    <Feather
                      name={item.icon}
                      size={18}
                      color={
                        item.danger
                          ? colors["--stat-error"]
                          : colors["--txt-muted"]
                      }
                    />
                    <Text
                      className={`text-sm font-bold ${
                        item.danger ? "text-error" : "text-text-primary"
                      }`}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                </React.Fragment>
              ))}
            </View>
          </View>
        )}
      </View>
    </Modal>
  );
}