import React, { useCallback, useMemo } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { Href, useRouter } from "expo-router";
import Animated, { FadeIn } from "react-native-reanimated";
import { usePagination } from "@/hooks/usePagination";
import SkeletonBox from "@/minicomps/loading/SkeletonBox";
import type { ArtistListItem } from "@/types";
import { getMediaUrl } from "@/utils";
import { Image } from "expo-image";

const SKELETON_INITIAL = [0, 1, 2, 3, 4, 5];
const SKELETON_APPEND = [0, 1, 2, 3];

const ArtistSkeletonItem = () => (
  <View className="mb-8 w-1/2 items-center px-2">
    <SkeletonBox className="mb-3 h-40 w-40 rounded-full" />
    <SkeletonBox className="mb-2 h-4 w-24 rounded-full" />
    <SkeletonBox className="h-3 w-16 rounded-full" />
  </View>
);

const ArtistListPage: React.FC = () => {
  const router = useRouter();
  const params = useMemo(() => ({}), []);

  const {
    data: artists,
    loading,
    hasMore,
    loadNextPage,
  } = usePagination<ArtistListItem>("/artists", params);

  const handleLoadMore = useCallback(() => {
    if (!loading && hasMore) {
      loadNextPage();
    }
  }, [loading, hasMore, loadNextPage]);

  const renderArtist = useCallback(
    ({ item }: { item: ArtistListItem }) => (
      <Pressable
        onPress={() =>
          router.push(`/artist/${encodeURIComponent(item.name)}` as Href)
        }
        className="mb-8 flex-1 items-center px-2 active:opacity-80"
      >
        <View className="mb-3 h-40 w-40 overflow-hidden rounded-full border-2 border-transparent bg-border/20">
          <Image
            source={{ uri: getMediaUrl(item.profile_pic) }}
            style={{ width: "100%", height: "100%" }}
            contentFit="cover"
            cachePolicy="memory-disk"
            transition={150}
          />
        </View>
        <Text
          numberOfLines={1}
          className="text-center text-sm font-bold text-text-primary"
        >
          {item.name}
        </Text>
        <Text className="mt-1 text-[11px] uppercase tracking-widest text-text-muted">
          {item.track_count} Songs
        </Text>
      </Pressable>
    ),
    [router]
  );

  if (loading && artists.length === 0) {
    return (
      <View className="flex-1 bg-background-primary px-3 pt-5">
        <Text className="mb-8 px-2 text-4xl font-black uppercase italic text-text-primary/20">
          Artists
        </Text>
        <View className="flex-row flex-wrap">
          {SKELETON_INITIAL.map((i) => (
            <ArtistSkeletonItem key={`ghost-${i}`} />
          ))}
        </View>
      </View>
    );
  }

  return (
    <Animated.View
      entering={FadeIn.duration(220)}
      className="flex-1 bg-background-primary"
    >
      <FlatList
        data={artists}
        keyExtractor={(item, index) => `artist-${item.id}-${index}`}
        renderItem={renderArtist}
        numColumns={2}
        contentContainerStyle={{
          paddingHorizontal: 12,
          paddingTop: 20,
          paddingBottom: 128,
        }}
        showsVerticalScrollIndicator={false}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListHeaderComponent={
          <Text className="mb-8 px-2 text-4xl font-black uppercase italic text-text-primary/20">
            Artists
          </Text>
        }
        ListFooterComponent={
          <>
            {loading && artists.length > 0 && (
              <View className="mt-2 flex-row flex-wrap">
                {SKELETON_APPEND.map((i) => (
                  <ArtistSkeletonItem key={`append-ghost-${i}`} />
                ))}
              </View>
            )}

            {!hasMore && artists.length > 0 && (
              <Text className="mt-8 text-center text-sm italic text-text-muted">
                You&apos;ve reached the end of the artist directory.
              </Text>
            )}
          </>
        }
      />
    </Animated.View>
  );
};

export default ArtistListPage;