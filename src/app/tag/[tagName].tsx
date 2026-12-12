import React, { useState, useCallback, useMemo } from "react";
import { View, Text, FlatList, Pressable } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import SongCard from "@/components/SongCard";
import SkeletonCard from "@/components/loading/SkeletonCard";
import ShuffleButton from "@/minicomps/ShuffleButton";
import { usePagination } from "@/hooks/usePagination";
import { useSongs } from "@/context/SongContext";
import type { Song } from "@/types/song";

const SKELETON_INITIAL = Array.from({ length: 12 }, (_, i) => i);
const SKELETON_APPEND = Array.from({ length: 3 }, (_, i) => i);

const TagPage: React.FC = () => {
  const { tagName: rawTagName } = useLocalSearchParams<{
    tagName: string | string[];
  }>();

  const tagName = Array.isArray(rawTagName) ? rawTagName[0] : rawTagName;
  const { playQueue, playShuffledQueue, appendToQueue } = useSongs();

  const params = useMemo(() => ({ tag: tagName, slim: true }), [tagName]);

  const {
    data: songs,
    total,
    loading,
    isRefreshing,
    hasMore,
    loadNextPage,
    refresh,
    fetchAll,
  } = usePagination<Song>(tagName ? "/songs/search" : null, params, tagName);

  const [isShuffling, setIsShuffling] = useState(false);

const handlePlayFrom = useCallback(
  async (startIndex = 0) => {
    if (songs.length === 0) return;
    const sessionId = playQueue(songs, startIndex);

    if (hasMore) {
      try {
        const allSongs = await fetchAll();
        appendToQueue(allSongs, sessionId);
      } catch (err) {
        console.warn("Failed to append remaining collection tracks:", err);
      }
    }
  },
  [songs, hasMore, playQueue, fetchAll, appendToQueue]
);

const handleShuffleAll = useCallback(async () => {
  if (songs.length === 0 || isShuffling) return;

  if (!hasMore) {
    playShuffledQueue(songs);
    return;
  }

  setIsShuffling(true);
  try {
    const allSongs = await fetchAll();
    playShuffledQueue(allSongs.length > 0 ? allSongs : songs);
  } catch (err) {
    console.warn("Failed to fetch full collection shuffle queue:", err);
    playShuffledQueue(songs);
  } finally {
    setIsShuffling(false);
  }
}, [songs, isShuffling, hasMore, fetchAll, playShuffledQueue]);

  const handleLoadMore = useCallback(() => {
    if (!loading && hasMore) {
      loadNextPage();
    }
  }, [loading, hasMore, loadNextPage]);

  const renderSong = useCallback(
    ({ item, index }: { item: Song; index: number }) => (
      <View className="flex-1">
        <SongCard
          song={item}
          queue={songs}
          index={index}
          shape="responsive_square"
        />
      </View>
    ),
    [songs]
  );

  if (loading && songs.length === 0) {
    return (
      <View className="flex-1 bg-background-primary px-4 pt-16">
        <View className="h-10 w-56 bg-border/40 rounded-lg mb-8 opacity-60" />
        <View className="flex-row flex-wrap gap-3.5">
          {SKELETON_INITIAL.map((i) => (
            <View key={`ghost-${i}`} className="w-[30.5%]">
              <SkeletonCard shape="responsive_square" />
            </View>
          ))}
        </View>
      </View>
    );
  }

  const totalTracks = total ?? songs.length;

  return (
    <FlatList
      data={songs}
      keyExtractor={(item, index) => `tag-song-${item.id}-${index}`}
      renderItem={renderSong}
      numColumns={3}
      className="flex-1 bg-background-primary"
      columnWrapperStyle={{ gap: 14, marginBottom: 14 }}
      contentContainerStyle={{
        paddingHorizontal: 16,
        paddingTop: 20,
        paddingBottom: 128,
      }}
      showsVerticalScrollIndicator={false}
      onEndReached={handleLoadMore}
      onEndReachedThreshold={0.5}
      refreshing={isRefreshing}
      onRefresh={refresh}
      ListHeaderComponent={
        <View className="mb-8">
          <Text className="text-4xl font-black text-text-primary mb-2 uppercase tracking-tighter">
            #{tagName}
          </Text>
          <Text className="text-text-secondary italic text-sm font-medium mb-6">
            {totalTracks} {totalTracks === 1 ? "track" : "tracks"}
          </Text>

          {songs.length > 0 && (
            <View className="flex-row items-center gap-4">
              <Pressable
                onPress={() => handlePlayFrom(0)}
                className="w-12 h-12 bg-accent-primary rounded-full items-center justify-center active:scale-95"
              >
                <Ionicons
                  name="play"
                  size={24}
                  color="#000"
                  style={{ marginLeft: 3 }}
                />
              </Pressable>

              <View className={isShuffling ? "opacity-60" : ""}>
  <ShuffleButton variant="action" onPress={handleShuffleAll} />
</View>
            </View>
          )}
        </View>
      }
      ListEmptyComponent={
        <Text className="text-center text-text-muted py-16 italic text-sm">
          No tracks found for #{tagName}.
        </Text>
      }
      ListFooterComponent={
        <>
          {loading && songs.length > 0 && (
            <View className="flex-row flex-wrap gap-3.5 mt-2">
              {SKELETON_APPEND.map((i) => (
                <View key={`append-${i}`} className="w-[30.5%]">
                  <SkeletonCard shape="responsive_square" />
                </View>
              ))}
            </View>
          )}

          {!hasMore && songs.length > 0 && (
            <Text className="text-center text-text-muted mt-10 mb-6 italic text-sm">
              You&apos;ve reached the end of #{tagName}.
            </Text>
          )}
        </>
      }
    />
  );
};

export default TagPage;