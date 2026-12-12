import React, { memo, useCallback } from "react";
import { FlatList, Image, Pressable, Text, View } from "react-native";
import { Feather, Ionicons } from "@expo/vector-icons";
import { Song } from "@/types";
import { getMediaUrl } from "@/utils";

const ITEM_HEIGHT = 64;

interface QueueRowProps {
  track: Song;
  index: number;
  isCurrent: boolean;
  isPlaying: boolean;
  hasPlayed: boolean;
  accentColor: string;
  mutedColor: string;
  onSelect: (index: number) => void;
}

const QueueRow = memo(function QueueRow({
  track,
  index,
  isCurrent,
  isPlaying,
  hasPlayed,
  accentColor,
  mutedColor,
  onSelect,
}: QueueRowProps) {
  const thumbUrl = getMediaUrl(track.cover_path, "image", 120);

  return (
    <Pressable
      onPress={() => onSelect(index)}
      style={{ height: ITEM_HEIGHT }}
      className={`flex-row items-center gap-3 rounded-xl px-3 ${
        isCurrent ? "bg-background-active" : "active:bg-background-hover"
      } ${hasPlayed ? "opacity-45" : "opacity-100"}`}
    >
      <View className="w-6 items-center">
        {isCurrent && isPlaying ? (
          <Ionicons name="stats-chart" size={14} color={accentColor} />
        ) : (
          <Text
            className={`text-xs font-bold ${
              isCurrent ? "text-accent-primary" : "text-text-muted"
            }`}
          >
            {index + 1}
          </Text>
        )}
      </View>

      {thumbUrl ? (
        <Image
          source={{ uri: thumbUrl }}
          className="h-11 w-11 rounded-lg bg-background-primary"
          resizeMode="cover"
        />
      ) : (
        <View className="h-11 w-11 items-center justify-center rounded-lg bg-background-primary">
          <Feather name="music" size={16} color={mutedColor} />
        </View>
      )}

      <View className="flex-1 pr-2">
        <Text
          className={`text-sm font-bold ${
            isCurrent ? "text-accent-primary" : "text-text-primary"
          }`}
          numberOfLines={1}
        >
          {track.title}
        </Text>
        <Text className="mt-0.5 text-xs text-text-secondary" numberOfLines={1}>
          {track.artist || track.anime || "YumeTunes"}
        </Text>
      </View>
    </Pressable>
  );
});

interface QueueListProps {
  queue: Song[];
  currentIndex: number;
  isPlaying: boolean;
  accentColor: string;
  mutedColor: string;
  onSelectTrack: (index: number) => void;
}

export default function QueueList({
  queue,
  currentIndex,
  isPlaying,
  accentColor,
  mutedColor,
  onSelectTrack,
}: QueueListProps) {
  const renderItem = useCallback(
    ({ item, index }: { item: Song; index: number }) => (
      <QueueRow
        track={item}
        index={index}
        isCurrent={index === currentIndex}
        isPlaying={isPlaying}
        hasPlayed={index < currentIndex}
        accentColor={accentColor}
        mutedColor={mutedColor}
        onSelect={onSelectTrack}
      />
    ),
    [currentIndex, isPlaying, accentColor, mutedColor, onSelectTrack]
  );

  const getItemLayout = useCallback(
    (_: ArrayLike<Song> | null | undefined, index: number) => ({
      length: ITEM_HEIGHT,
      offset: ITEM_HEIGHT * index,
      index,
    }),
    []
  );

  const keyExtractor = useCallback(
    (item: Song, index: number) => `${item.id}-${index}`,
    []
  );

  const initialScrollIndex =
    queue.length > 0 && currentIndex > 0
      ? Math.min(Math.max(0, currentIndex - 1), queue.length - 1)
      : undefined;

  return (
    <FlatList
      data={queue}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      getItemLayout={getItemLayout}
      initialScrollIndex={initialScrollIndex}
      initialNumToRender={14}
      maxToRenderPerBatch={14}
      windowSize={7}
      removeClippedSubviews
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 10, paddingTop: 8, paddingBottom: 32 }}
      ListEmptyComponent={
        <View className="items-center justify-center py-20">
          <Text className="text-xs font-bold uppercase tracking-widest text-text-muted">
            Queue is empty
          </Text>
        </View>
      }
    />
  );
}