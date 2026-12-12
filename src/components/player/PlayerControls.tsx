import React from "react";
import {
  Image,
  Pressable,
  Text,
  View,
  type GestureResponderHandlers,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { Feather, Ionicons } from "@expo/vector-icons";
import Animated, { type AnimatedStyle } from "react-native-reanimated";
import MediaControllers from "@/minicomps/MediaControllerIcons";
import ProgressBar from "@/minicomps/ProgressBar";
import ScrollingText from "@/minicomps/ScrollingText";
import { Song } from "@/types";
import { getMediaUrl } from "@/utils";

interface PlayerControlsProps {
  song: Song;
  queueLength: number;
  mutedColor: string;
  secondaryTextColor: string;
  coverAnimatedStyle: StyleProp<AnimatedStyle<ViewStyle>>;
  panHandlers: GestureResponderHandlers;
  onOpenSheet: (tab: "queue" | "lyrics") => void;
}

export default function PlayerControls({
  song,
  queueLength,
  mutedColor,
  secondaryTextColor,
  coverAnimatedStyle,
  panHandlers,
  onOpenSheet,
}: PlayerControlsProps) {
  const coverUrl = getMediaUrl(song.cover_path, "image", 640);

  return (
    <View className="flex-1 justify-between px-6 pb-4 pt-2">
      {/* Draggable Artwork + Metadata */}
      <View {...panHandlers} className="flex-1 justify-center">
        <Animated.View
          style={[coverAnimatedStyle, { elevation: 16 }]}
          className="mx-auto aspect-square w-full max-w-[360px] overflow-hidden rounded-3xl border border-border/50 bg-background-secondary"
        >
          {coverUrl ? (
            <Image
              source={{ uri: coverUrl }}
              className="h-full w-full"
              resizeMode="cover"
            />
          ) : (
            <View className="h-full w-full items-center justify-center">
              <Feather name="music" size={64} color={mutedColor} />
            </View>
          )}
        </Animated.View>
      </View>

      {/* Track Info, Scrubber, Controls & Bottom Dock */}
      <View className="gap-5">
        <View className="flex-row items-end justify-between gap-3">
          <View className="flex-1">
            <ScrollingText
              text={song.title}
              className="text-2xl font-black tracking-tight text-text-primary"
            />
            <Text
              className="mt-1 text-sm font-semibold text-text-secondary"
              numberOfLines={1}
            >
              {song.artist || song.anime || "YumeTunes"}
            </Text>
          </View>

          {song.song_type ? (
            <View className="rounded-lg border border-accent-primary/30 bg-accent-primary/15 px-2.5 py-1">
              <Text className="text-[10px] font-black uppercase tracking-widest text-accent-primary">
                {song.song_type}
              </Text>
            </View>
          ) : null}
        </View>

        <ProgressBar variant="fullscreen" />

        <View className="items-center py-1">
          <MediaControllers variant="utility" songId={song.id} />
        </View>

        {/* Bottom Dock: Up Next & Lyrics */}
        <View className="flex-row items-center gap-3 pt-1">
          <Pressable
            onPress={() => onOpenSheet("queue")}
            className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl border border-border bg-background-secondary/90 py-3 active:scale-95 active:bg-background-hover"
          >
            <Ionicons name="list" size={16} color={secondaryTextColor} />
            <Text className="text-xs font-bold uppercase tracking-wider text-text-primary">
              Up Next
            </Text>
            {queueLength > 0 && (
              <Text className="text-[11px] font-bold text-text-muted">
                · {queueLength}
              </Text>
            )}
          </Pressable>

          <Pressable
            onPress={() => onOpenSheet("lyrics")}
            className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl border border-border bg-background-secondary/90 py-3 active:scale-95 active:bg-background-hover"
          >
            <Ionicons
              name="chatbubble-ellipses-outline"
              size={15}
              color={secondaryTextColor}
            />
            <Text className="text-xs font-bold uppercase tracking-wider text-text-primary">
              Lyrics
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}