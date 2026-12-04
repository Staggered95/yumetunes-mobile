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
  size = 20,
  style,
}: OptionsButtonProps) {
  const { colors } = useTheme();

  const backgroundColor =
    variant === "overlay"
      ? `${colors["--bg-primary"]}BF` // ~75% opacity hex
      : variant === "surface"
        ? colors["--bg-secondary"]
        : "transparent";

  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityLabel="More options"
      style={[
        {
          backgroundColor,
          padding: variant === "overlay" ? 4 : 8,
          borderRadius: 9999,
        },
        style,
      ]}
      className="active:opacity-65"
    >
      <Feather
        name="more-vertical"
        size={size}
        color={colors["--txt-secondary"]}
      />
    </Pressable>
  );
}