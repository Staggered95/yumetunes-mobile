import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  Text,
  View,
} from "react-native";
import { type Href, useLocalSearchParams, useRouter } from "expo-router";
import { Feather, Ionicons } from "@expo/vector-icons";
import Animated, { FadeIn } from "react-native-reanimated";
import api from "@/api/axios";
import { useActionSheet } from "@/context/ActionSheetContext";
import { usePlayback } from "@/context/PlaybackContext";
import { useSongs } from "@/context/SongContext";
import { useTheme } from "@/context/ThemeContext";
import Collage from "@/minicomps/Collage";
import OptionsButton from "@/minicomps/OptionsButton";
import ShuffleButton from "@/minicomps/ShuffleButton";
import type { Playlist, PlaylistDetailData } from "@/types/playlist";
import type { PlaylistSong } from "@/types/song";
import { getMediaUrl } from "@/utils";

const PlaylistPage: React.FC = () => {
  const { id: rawId } = useLocalSearchParams<{ id: string | string[] }>();
  const id = Array.isArray(rawId) ? rawId[0] : rawId;
  const playlistId = Number(id);

  const router = useRouter();
  const { playQueue, playShuffledQueue, currentSong } = useSongs();
  const { isPlaying } = usePlayback();
  const { colors } = useTheme();
  const { openSongMenu, openPlaylistMenu } = useActionSheet();

  const [playlistMeta, setPlaylistMeta] = useState<Playlist | null>(null);
  const [songs, setSongs] = useState<PlaylistSong[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const fetchPlaylistDetails = useCallback(
    async (showLoader = true) => {
      if (!id) return;
      if (showLoader) setIsLoading(true);
      try {
        const { data } = await api.get<{
          success: boolean;
          data: PlaylistDetailData;
        }>(`/playlists/${id}`);

        if (data.success) {
          setPlaylistMeta(data.data.playlist);
          setSongs(data.data.songs || []);
        }
      } catch (error) {
        console.error("❌ Failed to fetch playlist:", error);
      } finally {
        setIsLoading(false);
      }
    },
    [id]
  );

  useEffect(() => {
    fetchPlaylistDetails();
  }, [fetchPlaylistDetails]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchPlaylistDetails(false);
    setIsRefreshing(false);
  };

  const handlePlaylistMenu = () => {
    if (!playlistMeta) return;
    openPlaylistMenu(playlistMeta, {
      onSuccess: (result?: unknown) => {
        if (result && typeof result === "object") {
          const updated = result as {
            name?: string;
            description?: string | null;
          };
          setPlaylistMeta((prev) =>
            prev
              ? {
                  ...prev,
                  name: updated.name ?? prev.name,
                  description:
                    updated.description !== undefined
                      ? updated.description
                      : prev.description,
                }
              : prev
          );
        } else {
          // Deleted
          router.replace("/library" as Href);
        }
      },
    });
  };

  const renderSong = useCallback(
    ({ item, index }: { item: PlaylistSong; index: number }) => {
      const isCurrent = currentSong?.id === item.id;
      const thumbUrl = getMediaUrl(item.cover_path, "image", 120);

      return (
        <Pressable
          onPress={() => playQueue(songs, index)}
          className={`mx-2 flex-row items-center gap-3 rounded-2xl px-4 py-2.5 ${
            isCurrent
              ? "bg-background-active"
              : "active:bg-background-secondary"
          }`}
        >
          {/* Index or Playing Indicator */}
          <View className="w-7 items-center">
            {isCurrent && isPlaying ? (
              <Ionicons
                name="stats-chart"
                size={14}
                color={colors["--acc-primary"]}
              />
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

          {/* Cover & Title */}
          <View className="min-w-0 flex-1 flex-row items-center gap-3">
            {thumbUrl ? (
              <Image
                source={{ uri: thumbUrl }}
                className="h-11 w-11 rounded-lg bg-border/20"
                resizeMode="cover"
              />
            ) : (
              <View className="h-11 w-11 items-center justify-center rounded-lg bg-background-secondary">
                <Feather
                  name="music"
                  size={16}
                  color={colors["--txt-muted"]}
                />
              </View>
            )}

            <View className="min-w-0 flex-1">
              <Text
                numberOfLines={1}
                className={`text-sm font-bold ${
                  isCurrent ? "text-accent-primary" : "text-text-primary"
                }`}
              >
                {item.title}
              </Text>
              <Text
                numberOfLines={1}
                className="mt-0.5 text-xs text-text-secondary"
              >
                {item.artist || "Unknown Artist"}
              </Text>
            </View>
          </View>

          {/* Options Button */}
          <OptionsButton
            variant="ghost"
            onPress={() =>
              openSongMenu(item, {
                playlistId,
                onRemove: (songId) =>
                  setSongs((prev) => prev.filter((s) => s.id !== songId)),
              })
            }
          />
        </Pressable>
      );
    },
    [songs, playQueue, playlistId, currentSong?.id, isPlaying, colors, openSongMenu]
  );

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-background-primary">
        <ActivityIndicator size="large" color={colors["--acc-primary"]} />
      </View>
    );
  }

  if (!playlistMeta) {
    return (
      <View className="flex-1 items-center justify-center bg-background-primary px-6">
        <Text className="text-center text-base text-text-secondary">
          Playlist not found.
        </Text>
      </View>
    );
  }

  const backdropPath =
    playlistMeta.auto_covers?.find(Boolean) || songs[0]?.cover_path;
  const backdropUrl = backdropPath
    ? getMediaUrl(backdropPath, "image", 320)
    : null;

  return (
    <Animated.View
      entering={FadeIn.duration(220)}
      className="flex-1 bg-background-primary"
    >
      <FlatList
        data={songs}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderSong}
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 128 }}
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
        ListHeaderComponent={
          <View>
            {/* 1. HERO HEADER */}
<View className="relative w-full items-center overflow-hidden bg-background-secondary px-6 pb-8 pt-10">
  {/* Ambient Blurred Backdrop */}
  {backdropUrl && (
    <View
      pointerEvents="none"
      className="absolute -inset-8 overflow-hidden"
    >
      <Image
        source={{ uri: backdropUrl }}
        blurRadius={60}
        className="h-full w-full opacity-25"
        resizeMode="cover"
      />
      <View className="absolute inset-0 bg-background-primary/45" />
    </View>
  )}

  {/* Cover Art with Elevation */}
  <View
    style={{ elevation: 16 }}
    className="mb-6 h-60 w-60 overflow-hidden rounded-3xl border border-border/60 bg-background-primary"
  >
    <Collage covers={playlistMeta.auto_covers || []} />
  </View>

  <Text className="mb-2 text-[10px] font-black uppercase tracking-[0.4em] text-accent-primary">
    Playlist
  </Text>
  <Text
    numberOfLines={2}
    className="text-center text-3xl font-black uppercase italic tracking-tighter text-text-primary"
  >
    {playlistMeta.name}
  </Text>
  <Text
    numberOfLines={2}
    className="mt-2 max-w-xs text-center text-sm font-medium text-text-secondary"
  >
    {playlistMeta.description || "A custom YumeTunes collection."}
  </Text>

  <View className="mt-3 flex-row items-center justify-center gap-2.5">
    <Text
      numberOfLines={1}
      className="shrink-0 text-xs font-bold text-text-primary"
    >
      You
    </Text>
    <View className="h-1.5 w-1.5 rounded-full bg-border" />
    <Text
      numberOfLines={1}
      className="shrink-0 text-xs font-bold text-text-muted"
    >
      {songs.length} {songs.length === 1 ? "Track" : "Tracks"}
    </Text>
  </View>
</View>

            {/* 2. ACTION ROW */}
            <View className="flex-row items-center gap-4 border-b border-border/50 bg-background-primary px-6 py-4">
              <Pressable
                onPress={() => playQueue(songs, 0)}
                disabled={songs.length === 0}
                className={`h-14 w-14 items-center justify-center rounded-full bg-accent-primary active:scale-95 ${
                  songs.length === 0 ? "opacity-50" : ""
                }`}
              >
                <Ionicons
                  name="play"
                  size={28}
                  color={colors["--bg-primary"]}
                  style={{ marginLeft: 3 }}
                />
              </Pressable>

              <ShuffleButton
                variant="action"
                onPress={() => {
                  if (songs.length > 0) playShuffledQueue(songs);
                }}
              />

              <View className="ml-auto">
                <OptionsButton
                  variant="surface"
                  onPress={handlePlaylistMenu}
                />
              </View>
            </View>

            {/* 3. TABLE HEADER */}
            <View className="mb-2 flex-row items-center gap-3 border-b border-border px-6 py-3">
              <Text className="w-7 text-center text-[10px] font-black uppercase tracking-widest text-text-muted">
                #
              </Text>
              <Text className="flex-1 text-[10px] font-black uppercase tracking-widest text-text-muted">
                Title
              </Text>
              <View className="w-8" />
            </View>
          </View>
        }
        ListEmptyComponent={
          <View className="items-center justify-center gap-3 py-20">
            <Ionicons
              name="musical-notes-outline"
              size={56}
              color={colors["--txt-muted"]}
              style={{ opacity: 0.3 }}
            />
            <Text className="text-sm font-bold uppercase tracking-widest text-text-muted">
              This playlist is empty
            </Text>
          </View>
        }
      />
    </Animated.View>
  );
};

export default PlaylistPage;