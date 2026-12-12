import React, { useState, useCallback, useMemo } from "react";
import { View, Text, FlatList, Pressable, Image } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import SongCard from "@/components/SongCard";
import SkeletonCard from "@/components/loading/SkeletonCard";
import ShuffleButton from "@/minicomps/ShuffleButton";
import { usePagination } from "@/hooks/usePagination";
import { useSongs } from "@/context/SongContext";
import { useTheme } from "@/context/ThemeContext";
import { getMediaUrl } from "@/utils";
import type { Song } from "@/types/song";

interface CollectionMeta {
  id: number;
  slug: string;
  title: string;
  subtitle?: string | null;
  description?: string | null;
  cover_path?: string | null;
  collection_type: "dynamic" | "curated";
  filter_rules?: {
    tags?: string[];
    theme_types?: string[];
    match_mode?: "any" | "all";
  };
}

const SKELETON_INITIAL = Array.from({ length: 12 }, (_, i) => i);
const SKELETON_APPEND = Array.from({ length: 3 }, (_, i) => i);

const CollectionPage: React.FC = () => {
  const router = useRouter();
  const { colors } = useTheme();
  const { slug: rawSlug } = useLocalSearchParams<{
    slug: string | string[];
  }>();

  const slug = Array.isArray(rawSlug) ? rawSlug[0] : rawSlug;

  const { playQueue, playShuffledQueue, appendToQueue } = useSongs();

  const params = useMemo(() => ({ slim: true }), []);

  const {
    data: songs,
    total,
    meta,
    loading,
    isRefreshing,
    hasMore,
    error,
    loadNextPage,
    refresh,
    fetchAll,
  } = usePagination<Song>(slug ? `/collections/${slug}` : null, params, slug);
  console.log("COLLECTION DEBUG:", { slug, meta, songsCount: songs.length, error });

  const collection = meta?.collection as CollectionMeta | undefined;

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

  // Initial Loading State
  if (loading && !collection) {
    return (
      <View className="flex-1 bg-background-primary px-4 pt-16">
        <View className="h-44 w-full rounded-2xl bg-border/40 mb-6 opacity-60" />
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

  // Not Found / Error State
  if (error || !collection) {
    return (
      <View className="flex-1 bg-background-primary items-center justify-center px-6 gap-4">
        <Text className="text-2xl font-black text-text-primary text-center">
          Collection Not Found
        </Text>
        <Text className="text-text-secondary text-sm text-center">
          {error || "This collection doesn't exist or is no longer active."}
        </Text>
        <Pressable
          onPress={() => router.back()}
          className="mt-2 px-6 py-3 rounded-full bg-accent-primary active:scale-95"
        >
          <Text className="text-background-primary font-bold text-xs uppercase tracking-widest">
            Go Back
          </Text>
        </Pressable>
      </View>
    );
  }

  const totalTracks = total ?? songs.length;
  const bannerPath = collection.cover_path || songs[0]?.cover_path;
  const bannerUrl = bannerPath ? getMediaUrl(bannerPath, "image", 900) : null;
  const ruleTags = Array.isArray(collection.filter_rules?.tags)
    ? collection.filter_rules.tags
    : [];
  const bgHex = colors["--bg-primary"] ?? "#000000";

  return (
    <FlatList
      data={songs}
      keyExtractor={(item, index) => `col-song-${item.id}-${index}`}
      renderItem={renderSong}
      numColumns={3}
      className="flex-1 bg-background-primary"
      columnWrapperStyle={{ gap: 14, marginBottom: 14 }}
      contentContainerStyle={{
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 128,
      }}
      showsVerticalScrollIndicator={false}
      onEndReached={handleLoadMore}
      onEndReachedThreshold={0.5}
      refreshing={isRefreshing}
      onRefresh={refresh}
      ListHeaderComponent={
        <View className="mb-6">
          {/* Hero Banner Card */}
          <View className="relative h-56 w-full rounded-2xl overflow-hidden bg-background-secondary mb-5 justify-end">
            {bannerUrl && (
              <Image
                source={{ uri: bannerUrl }}
                className="absolute inset-0 w-full h-full"
                resizeMode="cover"
              />
            )}

            <View pointerEvents="none" className="absolute inset-0">
              <Svg width="100%" height="100%">
                <Defs>
                  <LinearGradient id="col-hero-grad" x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0%" stopColor={bgHex} stopOpacity="0.15" />
                    <Stop offset="65%" stopColor={bgHex} stopOpacity="0.75" />
                    <Stop offset="100%" stopColor={bgHex} stopOpacity="0.98" />
                  </LinearGradient>
                </Defs>
                <Rect width="100%" height="100%" fill="url(#col-hero-grad)" />
              </Svg>
            </View>

            <View className="p-4 gap-1">
              <Text className="text-[10px] font-black uppercase tracking-[0.25em] text-accent-primary">
                {collection.collection_type === "curated"
                  ? "Editorial Collection"
                  : "Curated Collection"}
              </Text>
              <Text
                className="text-3xl font-black text-text-primary leading-tight tracking-tighter"
                numberOfLines={2}
              >
                {collection.title}
              </Text>
              {Boolean(collection.subtitle) && (
                <Text
                  className="text-sm font-semibold text-text-primary/90"
                  numberOfLines={2}
                >
                  {collection.subtitle}
                </Text>
              )}
            </View>
          </View>

          {/* Description */}
          {Boolean(collection.description) && (
            <Text className="text-xs text-text-secondary leading-relaxed mb-3">
              {collection.description}
            </Text>
          )}

          {/* Track Count & Tag Pills */}
          <View className="flex-row flex-wrap items-center gap-2 mb-5">
            <Text className="text-xs font-bold text-text-secondary">
              {totalTracks} {totalTracks === 1 ? "Track" : "Tracks"}
            </Text>
            {ruleTags.map((tag) => (
              <View
                key={tag}
                className="px-2.5 py-0.5 rounded-full bg-background-secondary border border-border"
              >
                <Text className="text-[10px] font-bold uppercase tracking-wider text-text-secondary">
                  #{tag}
                </Text>
              </View>
            ))}
          </View>

          {/* Play / Shuffle Actions */}
          {songs.length > 0 && (
            <View className="flex-row items-center gap-4">
              <Pressable
  onPress={() => handlePlayFrom(0)}
  className="w-12 h-12 bg-accent-primary rounded-full items-center justify-center active:scale-95"
>
  <Ionicons name="play" size={24} color="#000" style={{ marginLeft: 3 }} />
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
          No tracks match this collection yet.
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
              You&apos;ve reached the end of {collection.title}.
            </Text>
          )}
        </>
      }
    />
  );
};

export default CollectionPage;