import React from "react";
import { Pressable, Text, View, type GestureResponderHandlers } from "react-native";
import { Feather } from "@expo/vector-icons";
import OptionsButton from "@/minicomps/OptionsButton";
import { Song } from "@/types";

interface PlayerHeaderProps {
  song: Song;
  primaryTextColor: string;
  onClose: () => void;
  onOpenOptions: () => void;
  panHandlers: GestureResponderHandlers;
}

export default function PlayerHeader({
  song,
  primaryTextColor,
  onClose,
  onOpenOptions,
  panHandlers,
}: PlayerHeaderProps) {
  return (
    <View
      {...panHandlers}
      className="flex-row items-center justify-between px-4 py-2.5"
    >
      <Pressable
        onPress={onClose}
        hitSlop={12}
        className="h-10 w-10 items-center justify-center rounded-full active:bg-background-secondary"
      >
        <Feather name="chevron-down" size={26} color={primaryTextColor} />
      </Pressable>

      <View className="flex-1 items-center px-3">
        <Text className="text-[10px] font-black uppercase tracking-[0.22em] text-text-muted">
          Playing From
        </Text>
        <Text
          className="mt-0.5 text-xs font-bold text-text-primary"
          numberOfLines={1}
        >
          {song.anime || "YumeTunes"}
        </Text>
      </View>

      <OptionsButton variant="ghost" onPress={onOpenOptions} />
    </View>
  );
}