import React, { useEffect, useMemo, useRef } from "react";
import {
  Image,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { Song } from "@/types";
import { getMediaUrl } from "@/utils";
import LyricsPanel, { LyricLanguage } from "./LyricsPanel";
import QueueList from "./QueueList";

const SHEET_SPRING = { damping: 26, stiffness: 250, mass: 0.85 };

interface PlayerSheetProps {
  isOpen: boolean;
  activeTab: "queue" | "lyrics";
  lyricLang: LyricLanguage;
  sheetHeight: number;
  bottomInset: number;
  song: Song;
  queue: Song[];
  currentIndex: number;
  isPlaying: boolean;
  isDetailsLoading: boolean;
  accentColor: string;
  mutedColor: string;
  primaryTextColor: string;
  onChangeTab: (tab: "queue" | "lyrics") => void;
  onToggleLang: () => void;
  onSelectTrack: (index: number) => void;
  onClose: () => void;
}

export default function PlayerSheet({
  isOpen,
  activeTab,
  lyricLang,
  sheetHeight,
  bottomInset,
  song,
  queue,
  currentIndex,
  isPlaying,
  isDetailsLoading,
  accentColor,
  mutedColor,
  primaryTextColor,
  onChangeTab,
  onToggleLang,
  onSelectTrack,
  onClose,
}: PlayerSheetProps) {
  const translateY = useSharedValue(sheetHeight);
  const sheetHeightRef = useRef(sheetHeight);
  sheetHeightRef.current = sheetHeight;

  useEffect(() => {
    translateY.value = withSpring(isOpen ? 0 : sheetHeight, SHEET_SPRING);
  }, [isOpen, sheetHeight, translateY]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) =>
          g.dy > 8 && Math.abs(g.dy) > Math.abs(g.dx),
        onPanResponderMove: (_, g) => {
          translateY.value = Math.max(0, g.dy);
        },
        onPanResponderRelease: (_, g) => {
          if (g.dy > sheetHeightRef.current * 0.25 || g.vy > 0.5) {
            onClose();
          } else {
            translateY.value = withSpring(0, SHEET_SPRING);
          }
        },
        onPanResponderTerminate: () => {
          translateY.value = withSpring(0, SHEET_SPRING);
        },
      }),
    [onClose, translateY]
  );

  const sheetAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      translateY.value,
      [sheetHeight, 0],
      [0, 0.6],
      Extrapolation.CLAMP
    ),
  }));

  const thumbUrl = getMediaUrl(song.cover_path, "image", 120);
  const hasLyrics = Boolean(song.lyrics);

  return (
    <>
      <Animated.View
        pointerEvents={isOpen ? "auto" : "none"}
        style={[StyleSheet.absoluteFill, backdropStyle]}
        className="bg-black"
      >
        <Pressable className="flex-1" onPress={onClose} />
      </Animated.View>

      <Animated.View
        pointerEvents={isOpen ? "auto" : "none"}
        style={[
          {
            height: sheetHeight,
            paddingBottom: Math.max(bottomInset, 12),
            elevation: 24,
          },
          sheetAnimatedStyle,
        ]}
        className="absolute bottom-0 left-0 right-0 rounded-t-3xl border-t border-border bg-background-secondary"
      >
        {/* Draggable Top Chrome */}
        <View {...panResponder.panHandlers}>
          <View className="w-full items-center py-3">
            <View className="h-1.5 w-11 rounded-full bg-border" />
          </View>

          {/* Compact Now Playing Header */}
          <View className="flex-row items-center gap-3 px-4 pb-3">
            {thumbUrl ? (
              <Image
                source={{ uri: thumbUrl }}
                className="h-10 w-10 rounded-lg bg-background-primary"
                resizeMode="cover"
              />
            ) : (
              <View className="h-10 w-10 items-center justify-center rounded-lg bg-background-primary">
                <Feather name="music" size={16} color={mutedColor} />
              </View>
            )}

            <View className="flex-1">
              <Text
                className="text-sm font-bold text-text-primary"
                numberOfLines={1}
              >
                {song.title}
              </Text>
              <Text
                className="text-xs text-text-secondary"
                numberOfLines={1}
              >
                {song.artist || song.anime || "YumeTunes"}
              </Text>
            </View>

            {activeTab === "lyrics" && hasLyrics ? (
              <Pressable
                onPress={onToggleLang}
                className="rounded-full border border-border bg-background-primary px-3 py-1.5 active:scale-95"
              >
                <Text className="text-[10px] font-black tracking-widest text-text-primary">
                  {lyricLang}
                </Text>
              </Pressable>
            ) : (
              <Pressable
                onPress={onClose}
                hitSlop={10}
                className="h-8 w-8 items-center justify-center rounded-full bg-background-primary/70"
              >
                <Feather name="x" size={16} color={primaryTextColor} />
              </Pressable>
            )}
          </View>

          {/* Segmented Tab Bar */}
          <View className="mx-4 mb-2 flex-row rounded-xl bg-background-primary p-1">
            <Pressable
              onPress={() => onChangeTab("queue")}
              className={`flex-1 items-center rounded-lg py-2 ${
                activeTab === "queue" ? "bg-background-secondary" : ""
              }`}
            >
              <Text
                className={`text-xs font-bold uppercase tracking-widest ${
                  activeTab === "queue"
                    ? "text-accent-primary"
                    : "text-text-muted"
                }`}
              >
                Queue ({queue.length})
              </Text>
            </Pressable>

            <Pressable
              onPress={() => onChangeTab("lyrics")}
              className={`flex-1 items-center rounded-lg py-2 ${
                activeTab === "lyrics" ? "bg-background-secondary" : ""
              }`}
            >
              <Text
                className={`text-xs font-bold uppercase tracking-widest ${
                  activeTab === "lyrics"
                    ? "text-accent-primary"
                    : "text-text-muted"
                }`}
              >
                Lyrics
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Mount content only while open so background player stays light */}
        {isOpen && (
          <View className="flex-1">
            {activeTab === "queue" ? (
              <QueueList
                queue={queue}
                currentIndex={currentIndex}
                isPlaying={isPlaying}
                accentColor={accentColor}
                mutedColor={mutedColor}
                onSelectTrack={onSelectTrack}
              />
            ) : (
              <LyricsPanel
                rawLyrics={song.lyrics}
                isLoading={isDetailsLoading}
                language={lyricLang}
                accentColor={accentColor}
              />
            )}
          </View>
        )}
      </Animated.View>
    </>
  );
}