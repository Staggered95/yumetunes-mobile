import React from "react";
import { Pressable, StyleProp, ViewStyle } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/context/ThemeContext";

interface OptionsButtonProps {
  onPress: () => void;
  variant?: "ghost" | "overlay" | "surface";
  size?: number;
  style?: StyleProp<ViewStyle>;
}

export default function OptionsButton({
  onPress,
  variant = "ghost",
  size,
  style,
}: OptionsButtonProps) {
  const { colors } = useTheme();

  const isOverlay = variant === "overlay";
  const iconSize = size ?? (isOverlay ? 15 : 20);
  const iconColor = isOverlay ? "#FFFFFF" : colors["--txt-secondary"];

  const backgroundColor =
    variant === "surface" ? colors["--bg-secondary"] : "transparent";

  return (
    <Pressable
      onPress={onPress}
      hitSlop={isOverlay ? 10 : 8}
      accessibilityLabel="More options"
      style={[
        {
          backgroundColor,
          padding: isOverlay ? 2 : 8,
          borderRadius: 9999,
        },
        style,
      ]}
      className="active:opacity-65"
    >
      <Feather
        name="more-vertical"
        size={iconSize}
        color={iconColor}
        style={
          isOverlay
            ? {
                textShadowColor: "rgba(0, 0, 0, 0.85)",
                textShadowOffset: { width: 0, height: 1 },
                textShadowRadius: 4,
              }
            : undefined
        }
      />
    </Pressable>
  );
}