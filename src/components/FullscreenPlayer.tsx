import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  BackHandler,
  Image,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { Feather, Ionicons } from "@expo/vector-icons";
import { vars } from "nativewind";
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import type { SharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { usePlayback } from "@/context/PlaybackContext";
import { useSongs } from "@/context/SongContext";
import { useTheme } from "@/context/ThemeContext";
import LiveLyrics from "@/minicomps/LiveLyrics";
import MediaControllers from "@/minicomps/MediaControllerIcons";
import OptionsButton from "@/minicomps/OptionsButton";
import { useActionSheet } from "@/context/ActionSheetContext";
import ProgressBar from "@/minicomps/ProgressBar";
import ScrollingText from "@/minicomps/ScrollingText";
import { LyricLine, Song } from "@/types";
import { getMediaUrl, parseLRC } from "@/utils";


interface FullscreenPlayerProps {
  isOpen: boolean;
  isDragging: boolean;
  translateY: SharedValue<number>;
  onClose: () => void;
  song: Song | null;
}

const COLLAPSED_PEEK = 84;
const OPEN_SPRING = { damping: 26, stiffness: 260, mass: 0.9 };
const SHEET_SPRING = { damping: 24, stiffness: 220, mass: 0.85 };

export default function FullscreenPlayer({
  isOpen,
  isDragging,
  translateY: playerTranslateY,
  onClose,
  song,
}: FullscreenPlayerProps) {
  const { height: screenHeight } = useWindowDimensions();
  const sheetHeight = Math.round(screenHeight * 0.82);
  const collapsedY = sheetHeight - COLLAPSED_PEEK;

  const { isPlaying } = usePlayback();
  const { queue, currentIndex, playQueue } = useSongs();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const { openSongMenu } = useActionSheet();

  const [shouldRender, setShouldRender] = useState(isOpen);
  const [activeTab, setActiveTab] = useState<"queue" | "lyrics">("queue");
  const [lyricLang, setLyricLang] = useState<"EN" | "RO" | "JP">("EN");
  const [lyrics, setLyrics] = useState<LyricLine[]>([]);
  const [isSheetExpanded, setIsSheetExpanded] = useState(false);

  const isSheetExpandedRef = useRef(false);
  isSheetExpandedRef.current = isSheetExpanded;
  const collapsedYRef = useRef(collapsedY);
  collapsedYRef.current = collapsedY;
  const screenHeightRef = useRef(screenHeight);
  screenHeightRef.current = screenHeight;
  const sheetStartYRef = useRef(collapsedY);

  const sheetTranslateY = useSharedValue(collapsedY);
  const coverScale = useSharedValue(isPlaying ? 1 : 0.92);

  useEffect(() => {
    setLyrics(song?.lyrics ? parseLRC(song.lyrics) : []);
  }, [song]);

  // Open / close entrance animation
  useEffect(() => {
    if (isDragging) {
      setShouldRender(true);
      return;
    }

    if (isOpen) {
      setShouldRender(true);
      playerTranslateY.value = withSpring(0, OPEN_SPRING);
    } else {
      setIsSheetExpanded(false);
      playerTranslateY.value = withTiming(screenHeight, { duration: 240 });
      const timer = setTimeout(() => setShouldRender(false), 250);
      return () => clearTimeout(timer);
    }
  }, [isOpen, isDragging, screenHeight, playerTranslateY]);

  // Cover art scale feedback on play/pause
  useEffect(() => {
    coverScale.value = withSpring(isPlaying ? 1 : 0.92, {
      damping: 18,
      stiffness: 180,
    });
  }, [isPlaying, coverScale]);

  // Queue / Lyrics sheet expand & collapse
  useEffect(() => {
    sheetTranslateY.value = withSpring(
      isSheetExpanded ? 0 : collapsedY,
      SHEET_SPRING
    );
  }, [isSheetExpanded, collapsedY, sheetTranslateY]);

  // Android hardware back button
  useEffect(() => {
    if (!isOpen) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (isSheetExpandedRef.current) {
        setIsSheetExpanded(false);
      } else {
        onClose();
      }
      return true;
    });
    return () => sub.remove();
  }, [isOpen, onClose]);

  // Swipe down on main player to minimize
  const playerPanResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) =>
          !isSheetExpandedRef.current &&
          g.dy > 14 &&
          Math.abs(g.dy) > Math.abs(g.dx) * 1.5,
        onPanResponderMove: (_, g) => {
          playerTranslateY.value = Math.max(0, g.dy);
        },
        onPanResponderRelease: (_, g) => {
          if (g.dy > 110 || g.vy > 0.65) {
            onClose();
          } else {
            playerTranslateY.value = withSpring(0, OPEN_SPRING);
          }
        },
        onPanResponderTerminate: () => {
          playerTranslateY.value = withSpring(0, OPEN_SPRING);
        },
      }),
    [onClose, playerTranslateY]
  );

  // Live-tracking drag for the Queue/Lyrics bottom sheet
  const sheetPanResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) =>
          Math.abs(g.dy) > 8 && Math.abs(g.dy) > Math.abs(g.dx),
        onPanResponderGrant: () => {
          sheetStartYRef.current = isSheetExpandedRef.current
            ? 0
            : collapsedYRef.current;
        },
        onPanResponderMove: (_, g) => {
          const next = Math.min(
            collapsedYRef.current,
            Math.max(0, sheetStartYRef.current + g.dy)
          );
          sheetTranslateY.value = next;
        },
        onPanResponderRelease: (_, g) => {
          const current = sheetStartYRef.current + g.dy;
          const shouldExpand =
            g.vy < -0.4 ||
            (g.vy <= 0.4 && current < collapsedYRef.current * 0.55);

          setIsSheetExpanded(shouldExpand);
          sheetTranslateY.value = withSpring(
            shouldExpand ? 0 : collapsedYRef.current,
            SHEET_SPRING
          );
        },
        onPanResponderTerminate: () => {
          sheetTranslateY.value = withSpring(
            isSheetExpandedRef.current ? 0 : collapsedYRef.current,
            SHEET_SPRING
          );
        },
      }),
    [sheetTranslateY]
  );

  const containerAnimatedStyle = useAnimatedStyle(() => {
    const progress = interpolate(
      playerTranslateY.value,
      [0, screenHeightRef.current],
      [1, 0],
      Extrapolation.CLAMP
    );
    return {
      transform: [
        { translateY: playerTranslateY.value },
        { scale: interpolate(progress, [0, 1], [0.96, 1]) },
      ],
      opacity: interpolate(progress, [0, 0.25, 1], [0, 1, 1]),
    };
  });

  const coverAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: coverScale.value }],
  }));

  const sheetAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: sheetTranslateY.value }],
  }));

  const sheetBackdropStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      sheetTranslateY.value,
      [collapsedYRef.current, 0],
      [0, 0.55],
      Extrapolation.CLAMP
    ),
  }));

  const handleTabClick = (tab: "queue" | "lyrics") => {
    setActiveTab(tab);
    if (!isSheetExpanded) setIsSheetExpanded(true);
  };

  const handleLangToggle = () => {
    setLyricLang((prev) =>
      prev === "EN" ? "RO" : prev === "RO" ? "JP" : "EN"
    );
  };

  if (!song || !shouldRender) return null;

  const coverUrl = getMediaUrl(song.cover_path, "image", 640);

  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        vars(colors),
        { zIndex: 100, elevation: 30, paddingTop: insets.top },
        containerAnimatedStyle,
      ]}
      className="flex-1 bg-background-primary"
    >
      {/* Subtle Ambient Blurred Cover Backdrop */}
      {coverUrl && (
        <Image
          source={{ uri: coverUrl }}
          blurRadius={70}
          className="absolute inset-0 h-full w-full opacity-15"
          resizeMode="cover"
        />
      )}

      {/* TOP NAV BAR (Draggable down to minimize) */}
      <View
        {...playerPanResponder.panHandlers}
        className="flex-row items-center justify-between px-4 py-3"
      >
        <Pressable onPress={onClose} hitSlop={12} className="p-1.5">
          <Feather
            name="chevron-down"
            size={26}
            color={colors["--txt-primary"]}
          />
        </Pressable>

        <View className="flex-1 items-center px-3">
          <Text className="text-[10px] font-bold uppercase tracking-widest text-text-muted">
            Now Playing
          </Text>
          {song.anime ? (
            <Text
              className="mt-0.5 text-xs font-semibold text-text-secondary"
              numberOfLines={1}
            >
              {song.anime}
            </Text>
          ) : null}
        </View>

        <View className="min-w-[38px] items-end">
          {song.song_type ? (
            <View className="rounded-md border border-accent-primary/30 bg-accent-primary/15 px-2 py-0.5">
              <Text className="text-[10px] font-bold uppercase tracking-widest text-accent-primary">
                {song.song_type}
              </Text>
            </View>
          ) : null}
        </View>
      </View>

      {/* MAIN PLAYER AREA */}
      <View
        {...playerPanResponder.panHandlers}
        className="flex-1 justify-center px-6 pb-24"
      >
        {/* Cover Art */}
        <Animated.View
          style={[coverAnimatedStyle, { elevation: 18 }]}
          className="mx-auto mb-7 aspect-square w-full max-w-[400px] overflow-hidden rounded-3xl border border-border/60 bg-background-secondary"
        >
          {coverUrl ? (
            <Image
              source={{ uri: coverUrl }}
              className="h-full w-full"
              resizeMode="cover"
            />
          ) : (
            <View className="h-full w-full items-center justify-center">
              <Feather name="music" size={64} color={colors["--txt-muted"]} />
            </View>
          )}
        </Animated.View>

        {/* Song Info + Options */}
        <View className="mb-5 flex-row items-center justify-between gap-3">
          <View className="flex-1">
            <ScrollingText
              text={song.title}
              className="text-2xl font-black text-text-primary"
            />
            <Text
              className="mt-1 text-base font-medium text-text-secondary"
              numberOfLines={1}
            >
              {song.artist || song.anime || "YumeTunes"}
            </Text>
          </View>

          <OptionsButton variant="surface" onPress={() => openSongMenu(song)} />
        </View>

        {/* Progress Bar */}
        <View className="mb-5">
          <ProgressBar variant="fullscreen" />
        </View>

        {/* Utility Controls Pill */}
        <View className="items-center">
          <MediaControllers variant="utility" songId={song.id} />
        </View>
      </View>

      {/* Dimmed backdrop when Queue/Lyrics sheet is open */}
      <Animated.View
        pointerEvents={isSheetExpanded ? "auto" : "none"}
        style={[StyleSheet.absoluteFill, sheetBackdropStyle]}
        className="bg-black"
      >
        <Pressable
          className="flex-1"
          onPress={() => setIsSheetExpanded(false)}
        />
      </Animated.View>

      {/* BOTTOM UTILITY SHEET (QUEUE & LYRICS) */}
      <Animated.View
        style={[
          {
            height: sheetHeight,
            paddingBottom: Math.max(insets.bottom, 12),
            elevation: 24,
          },
          sheetAnimatedStyle,
        ]}
        className="absolute bottom-0 left-0 right-0 rounded-t-3xl border-t border-border bg-background-secondary"
      >
        {/* Drag Handle + Tab Header (entire top area is draggable) */}
        <View {...sheetPanResponder.panHandlers}>
          <View className="w-full items-center py-3">
            <Pressable
              onPress={() => setIsSheetExpanded((prev) => !prev)}
              hitSlop={12}
              className="h-1.5 w-12 rounded-full bg-border"
            />
          </View>

          <View className="flex-row items-center justify-center border-b border-border px-4 pb-3">
            <View className="flex-row gap-8">
              <Pressable
                onPress={() => handleTabClick("queue")}
                className={`border-b-2 px-2 pb-1.5 ${
                  activeTab === "queue"
                    ? "border-accent-primary"
                    : "border-transparent"
                }`}
              >
                <Text
                  className={`text-xs font-bold uppercase tracking-widest ${
                    activeTab === "queue"
                      ? "text-text-primary"
                      : "text-text-muted"
                  }`}
                >
                  Play Queue
                </Text>
              </Pressable>

              <Pressable
                onPress={() => handleTabClick("lyrics")}
                className={`border-b-2 px-2 pb-1.5 ${
                  activeTab === "lyrics"
                    ? "border-accent-primary"
                    : "border-transparent"
                }`}
              >
                <Text
                  className={`text-xs font-bold uppercase tracking-widest ${
                    activeTab === "lyrics"
                      ? "text-text-primary"
                      : "text-text-muted"
                  }`}
                >
                  Lyrics
                </Text>
              </Pressable>
            </View>

            {activeTab === "lyrics" && lyrics.length > 0 && (
              <Pressable
                onPress={handleLangToggle}
                className="absolute right-4 rounded-full border border-border bg-background-primary px-3 py-1"
              >
                <Text className="text-[10px] font-bold tracking-widest text-text-primary">
                  {lyricLang}
                </Text>
              </Pressable>
            )}
          </View>
        </View>

        {/* Sheet Content */}
        {isSheetExpanded && (
          <View className="flex-1">
            {activeTab === "queue" ? (
              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ padding: 12, paddingBottom: 40 }}
              >
                {queue.map((track, index) => {
                  const isCurrent = index === currentIndex;
                  const hasPlayed = index < currentIndex;
                  const thumbUrl = getMediaUrl(track.cover_path, "image", 120);

                  return (
                    <Pressable
                      key={`${track.id}-${index}`}
                      onPress={() => playQueue(queue, index)}
                      className={`mb-1 flex-row items-center gap-3 rounded-xl p-2.5 ${
                        isCurrent
                          ? "bg-background-active"
                          : "active:bg-background-hover"
                      } ${hasPlayed ? "opacity-50" : "opacity-100"}`}
                    >
                      <View className="w-6 items-center">
                        {isCurrent && isPlaying ? (
                          <Ionicons
                            name="stats-chart"
                            size={14}
                            color={colors["--acc-primary"]}
                          />
                        ) : (
                          <Text className="text-xs font-bold text-text-muted">
                            {index + 1}
                          </Text>
                        )}
                      </View>

                      {thumbUrl ? (
                        <Image
                          source={{ uri: thumbUrl }}
                          className="h-10 w-10 rounded-md bg-background-primary"
                          resizeMode="cover"
                        />
                      ) : (
                        <View className="h-10 w-10 items-center justify-center rounded-md bg-background-primary">
                          <Feather
                            name="music"
                            size={16}
                            color={colors["--txt-muted"]}
                          />
                        </View>
                      )}

                      <View className="flex-1 pr-2">
                        <Text
                          className={`text-sm font-bold ${
                            isCurrent
                              ? "text-accent-primary"
                              : "text-text-primary"
                          }`}
                          numberOfLines={1}
                        >
                          {track.title}
                        </Text>
                        <Text
                          className="mt-0.5 text-xs text-text-secondary"
                          numberOfLines={1}
                        >
                          {track.artist}
                        </Text>
                      </View>
                    </Pressable>
                  );
                })}
              </ScrollView>
            ) : lyrics.length > 0 ? (
              <LiveLyrics lyrics={lyrics} language={lyricLang} />
            ) : (
              <View className="flex-1 items-center justify-center px-6">
                <Text className="text-center text-sm font-bold uppercase tracking-widest text-text-muted">
                  No Lyrics Available
                </Text>
              </View>
            )}
          </View>
        )}
      </Animated.View>
    </Animated.View>
  );
}