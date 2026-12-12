import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BackHandler,
  PanResponder,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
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
import { useActionSheet } from "@/context/ActionSheetContext";
import { usePlayback } from "@/context/PlaybackContext";
import { useSongs } from "@/context/SongContext";
import { useTheme } from "@/context/ThemeContext";
import { Song } from "@/types";
import { LyricLanguage } from "./player/LyricsPanel";
import PlayerControls from "./player/PlayerControls";
import PlayerHeader from "./player/PlayerHeader";
import PlayerSheet from "./player/PlayerSheet";

interface FullscreenPlayerProps {
  isOpen: boolean;
  isDragging: boolean;
  translateY: SharedValue<number>;
  onClose: () => void;
  song: Song | null;
}

const OPEN_SPRING = { damping: 26, stiffness: 260, mass: 0.9 };

export default function FullscreenPlayer({
  isOpen,
  isDragging,
  translateY: playerTranslateY,
  onClose,
  song: propSong,
}: FullscreenPlayerProps) {
  const { height: screenHeight } = useWindowDimensions();
  const sheetHeight = Math.round(screenHeight * 0.82);
  const insets = useSafeAreaInsets();

  const { isPlaying } = usePlayback();
  const { queue, currentIndex, currentSong, isDetailsLoading, playQueue } =
    useSongs();
  const { colors } = useTheme();
  const { openSongMenu } = useActionSheet();

  // Prefer context's currentSong so lazily fetched lyrics/details merge automatically
  const song = currentSong ?? propSong;

  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"queue" | "lyrics">("queue");
  const [lyricLang, setLyricLang] = useState<LyricLanguage>("EN");

  const isSheetOpenRef = useRef(false);
  isSheetOpenRef.current = isSheetOpen;

  const coverScale = useSharedValue(isPlaying ? 1 : 0.94);

  useEffect(() => {
    if (isDragging) {
      setShouldRender(true);
      return;
    }

    if (isOpen) {
      setShouldRender(true);
      playerTranslateY.value = withSpring(0, OPEN_SPRING);
    } else {
      setIsSheetOpen(false);
      playerTranslateY.value = withTiming(screenHeight, { duration: 220 });
      const timer = setTimeout(() => setShouldRender(false), 230);
      return () => clearTimeout(timer);
    }
  }, [isOpen, isDragging, screenHeight, playerTranslateY]);

  useEffect(() => {
    coverScale.value = withSpring(isPlaying ? 1 : 0.94, {
      damping: 20,
      stiffness: 180,
    });
  }, [isPlaying, coverScale]);

  useEffect(() => {
    if (!isOpen) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (isSheetOpenRef.current) {
        setIsSheetOpen(false);
      } else {
        onClose();
      }
      return true;
    });
    return () => sub.remove();
  }, [isOpen, onClose]);

  const playerPanResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) =>
          !isSheetOpenRef.current &&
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

  const containerAnimatedStyle = useAnimatedStyle(() => {
    const progress = interpolate(
      playerTranslateY.value,
      [0, screenHeight],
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

  const handleOpenSheet = useCallback((tab: "queue" | "lyrics") => {
    setActiveTab(tab);
    setIsSheetOpen(true);
  }, []);

  const handleCloseSheet = useCallback(() => {
    setIsSheetOpen(false);
  }, []);

  const handleToggleLang = useCallback(() => {
    setLyricLang((prev) =>
      prev === "EN" ? "RO" : prev === "RO" ? "JP" : "EN"
    );
  }, []);

  const handleSelectTrack = useCallback(
    (index: number) => {
      playQueue(queue, index);
    },
    [playQueue, queue]
  );

  if (!song || !shouldRender) return null;

  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        vars(colors),
        {
          zIndex: 100,
          elevation: 30,
          paddingTop: insets.top,
          paddingBottom: Math.max(insets.bottom, 8),
        },
        containerAnimatedStyle,
      ]}
      className="flex-1 bg-background-primary"
    >
      <PlayerHeader
        song={song}
        primaryTextColor={colors["--txt-primary"]}
        onClose={onClose}
        onOpenOptions={() => openSongMenu(song)}
        panHandlers={playerPanResponder.panHandlers}
      />

      <PlayerControls
        song={song}
        queueLength={queue.length}
        mutedColor={colors["--txt-muted"]}
        secondaryTextColor={colors["--txt-secondary"]}
        coverAnimatedStyle={coverAnimatedStyle}
        panHandlers={playerPanResponder.panHandlers}
        onOpenSheet={handleOpenSheet}
      />

      <PlayerSheet
        isOpen={isSheetOpen}
        activeTab={activeTab}
        lyricLang={lyricLang}
        sheetHeight={sheetHeight}
        bottomInset={insets.bottom}
        song={song}
        queue={queue}
        currentIndex={currentIndex}
        isPlaying={isPlaying}
        isDetailsLoading={isDetailsLoading}
        accentColor={colors["--acc-primary"]}
        mutedColor={colors["--txt-muted"]}
        primaryTextColor={colors["--txt-primary"]}
        onChangeTab={setActiveTab}
        onToggleLang={handleToggleLang}
        onSelectTrack={handleSelectTrack}
        onClose={handleCloseSheet}
      />
    </Animated.View>
  );
}