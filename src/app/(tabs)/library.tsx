import React, { useCallback, useEffect, useState } from "react";
import { Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { type Href, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeIn } from "react-native-reanimated";
import api from "@/api/axios";
import PlaylistModal from "@/components/PlaylistModal";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import Collage from "@/minicomps/Collage";
import SkeletonBox from "@/minicomps/loading/SkeletonBox";
import type { ApiResponse, Playlist } from "@/types";

const SKELETON_ITEMS = [1, 2, 3, 4, 5, 6];

const LibraryPage: React.FC = () => {
  const router = useRouter();
  const { isLoggedIn } = useAuth();
  const { colors } = useTheme();

  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const fetchLibrary = useCallback(
    async (showSkeleton = true) => {
      if (!isLoggedIn) {
        setPlaylists([]);
        setIsLoading(false);
        return;
      }

      if (showSkeleton) setIsLoading(true);
      try {
        const { data } = await api.get<ApiResponse<Playlist[]>>("/playlists");
        if (data.success) {
          setPlaylists(data.data || []);
        }
      } catch (error) {
        console.error("❌ Error fetching library:", error);
      } finally {
        setIsLoading(false);
      }
    },
    [isLoggedIn]
  );

  useEffect(() => {
    fetchLibrary();
  }, [fetchLibrary]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchLibrary(false);
    setIsRefreshing(false);
  };

  if (!isLoggedIn) {
    return (
      <View className="flex-1 items-center justify-center bg-background-primary px-6">
        <Text className="text-center text-base text-text-secondary">
          Please log in to view your library.
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background-primary">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 20,
          paddingBottom: 128,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={colors["--acc-primary"]}
            colors={[colors["--acc-primary"]]}
            progressBackgroundColor={colors["--bg-secondary"]}
          />
        }
      >
        {/* Header Section */}
        <View className="mb-8 gap-4">
          <View className="gap-1">
            <Text className="text-4xl font-black uppercase italic tracking-tighter text-text-primary">
              Your Library
            </Text>
            {isLoading ? (
              <SkeletonBox className="mt-1 h-3.5 w-28 rounded-full" />
            ) : (
              <Text className="text-xs font-bold uppercase tracking-widest text-text-muted">
                {playlists.length + 1} Collections
              </Text>
            )}
          </View>

          <Pressable
            onPress={() => setIsModalOpen(true)}
            className="self-start rounded-xl border border-border bg-background-secondary px-5 py-3 active:scale-95 active:opacity-80"
          >
            <Text
              numberOfLines={1}
              className="shrink-0 text-xs font-black uppercase tracking-widest text-accent-primary"
            >
              + Create New Playlist
            </Text>
          </Pressable>
        </View>

        {isLoading ? (
          /* Skeleton Loader Grid */
          <View className="flex-row flex-wrap justify-between">
            {SKELETON_ITEMS.map((i) => (
              <View
                key={i}
                className="mb-4 w-[48%] rounded-3xl border border-border/50 bg-background-secondary/20 p-3"
              >
                <SkeletonBox className="mb-3 aspect-square w-full rounded-2xl" />
                <SkeletonBox className="h-3.5 w-3/4 rounded-full" />
                <SkeletonBox className="mt-2 h-2.5 w-1/2 rounded-full" />
              </View>
            ))}
          </View>
        ) : (
          <Animated.View
            entering={FadeIn.duration(220)}
            className="flex-row flex-wrap justify-between"
          >
            {/* 1. THE LIKED SONGS HERO CARD */}
            <Pressable
              onPress={() => router.push("/likedsongs" as Href)}
              className="mb-4 w-[48%] rounded-3xl border border-border/50 bg-background-secondary/20 p-3 active:bg-background-hover"
            >
              <View className="mb-3 aspect-square w-full items-center justify-center overflow-hidden rounded-2xl bg-accent-primary">
                <Ionicons name="heart" size={56} color="#000" />
              </View>
              <Text
                numberOfLines={1}
                className="text-sm font-black tracking-tight text-text-primary"
              >
                Liked Songs
              </Text>
              <Text className="mt-1 text-[10px] font-bold uppercase tracking-widest text-text-muted">
                Special Collection
              </Text>
            </Pressable>

            {/* 2. USER PLAYLISTS GRID */}
            {playlists.map((playlist) => (
              <Pressable
                key={playlist.id}
                onPress={() =>
                  router.push(`/playlist/${playlist.id}` as Href)
                }
                className="mb-4 w-[48%] rounded-3xl border border-border/50 bg-background-secondary/20 p-3 active:bg-background-hover"
              >
                <View className="mb-3 aspect-square w-full overflow-hidden rounded-2xl bg-background-primary">
                  <Collage covers={playlist.auto_covers || []} />
                </View>
                <Text
                  numberOfLines={1}
                  className="text-sm font-black tracking-tight text-text-primary"
                >
                  {playlist.name}
                </Text>
                <Text className="mt-1 text-[10px] font-bold uppercase tracking-widest text-text-muted">
                  {playlist.song_count ?? 0} tracks
                </Text>
              </Pressable>
            ))}
          </Animated.View>
        )}
      </ScrollView>

      <PlaylistModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          fetchLibrary(false);
        }}
        initialView="create"
      />
    </View>
  );
};

export default LibraryPage;