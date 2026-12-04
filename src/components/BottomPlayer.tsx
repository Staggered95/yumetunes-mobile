import React, { useMemo, useRef } from "react";
import { Image, PanResponder, Pressable, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import Animated, {
  Extrapolation,
  interpolate,
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { usePlayback } from "@/context/PlaybackContext";
import { useSongs } from "@/context/SongContext";
import { useTheme } from "@/context/ThemeContext";
import LikeButton from "@/minicomps/LikeButton";
import MediaControllers from "@/minicomps/MediaControllerIcons";
import ProgressBar from "@/minicomps/ProgressBar";
import ScrollingText from "@/minicomps/ScrollingText";
import Spinner from "@/minicomps/Spinner";
import { getMediaUrl } from "@/utils";

interface BottomPlayerProps {
  onExpand: () => void;
  playerTranslateY: SharedValue<number>;
  screenHeight: number;
  onDragStart: () => void;
  onDragEnd: (shouldOpen: boolean) => void;
}

const SWIPE_SPRING = { damping: 20, stiffness: 260, mass: 0.7 };

export default function BottomPlayer({
  onExpand,
  playerTranslateY,
  screenHeight,
  onDragStart,
  onDragEnd,
}: BottomPlayerProps) {
  const { currentSong, nextSong, prevSong } = useSongs();
  const { isBuffering } = usePlayback();
  const { colors } = useTheme();

  const screenHeightRef = useRef(screenHeight);
  screenHeightRef.current = screenHeight;

  const nextSongRef = useRef(nextSong);
  nextSongRef.current = nextSong;
  const prevSongRef = useRef(prevSong);
  prevSongRef.current = prevSong;

  const gestureAxisRef = useRef<"vertical" | "horizontal" | null>(null);
  const swipeX = useSharedValue(0);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => {
          const isVerticalUp =
            g.dy < -10 && Math.abs(g.dy) > Math.abs(g.dx) * 1.3;
          const isHorizontal =
            Math.abs(g.dx) > 12 && Math.abs(g.dx) > Math.abs(g.dy) * 1.3;

          if (isVerticalUp) {
            gestureAxisRef.current = "vertical";
            return true;
          }
          if (isHorizontal) {
            gestureAxisRef.current = "horizontal";
            return true;
          }
          return false;
        },
        onPanResponderGrant: () => {
          if (gestureAxisRef.current === "vertical") {
            onDragStart();
          }
        },
        onPanResponderMove: (_, g) => {
          if (gestureAxisRef.current === "vertical") {
            playerTranslateY.value = Math.max(
              0,
              screenHeightRef.current + g.dy
            );
          } else if (gestureAxisRef.current === "horizontal") {
            // Slight resistance & clamp so it doesn't fly off-screen
            swipeX.value = Math.max(-85, Math.min(85, g.dx * 0.75));
          }
        },
        onPanResponderRelease: (_, g) => {
          if (gestureAxisRef.current === "vertical") {
            const shouldOpen = g.dy < -90 || g.vy < -0.5;
            onDragEnd(shouldOpen);
          } else if (gestureAxisRef.current === "horizontal") {
            if (g.dx < -55 || g.vx < -0.5) {
              nextSongRef.current?.();
            } else if (g.dx > 55 || g.vx > 0.5) {
              prevSongRef.current?.();
            }
            swipeX.value = withSpring(0, SWIPE_SPRING);
          }
          gestureAxisRef.current = null;
        },
        onPanResponderTerminate: () => {
          if (gestureAxisRef.current === "vertical") {
            onDragEnd(false);
          } else if (gestureAxisRef.current === "horizontal") {
            swipeX.value = withSpring(0, SWIPE_SPRING);
          }
          gestureAxisRef.current = null;
        },
      }),
    [onDragStart, onDragEnd, playerTranslateY, swipeX]
  );

  const infoSwipeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: swipeX.value }],
    opacity: interpolate(
      Math.abs(swipeX.value),
      [0, 80],
      [1, 0.45],
      Extrapolation.CLAMP
    ),
  }));

  if (!currentSong) return null;

  const coverUrl = getMediaUrl(currentSong.cover_path, "image", 160);

  return (
    <View className="border-t border-border bg-background-secondary">
      {/* Top Edge-to-Edge Progress Bar */}
      <View className="-mt-1.5">
        <ProgressBar variant="bottom" />
      </View>

      <View
        {...panResponder.panHandlers}
        className="h-16 flex-row items-center justify-between gap-2 overflow-hidden px-3"
      >
        {/* 1. LEFT SECTION (Slides left/right with thumb) */}
        <Animated.View style={infoSwipeStyle} className="flex-1">
          <Pressable
            onPress={onExpand}
            className="flex-row items-center gap-3 pr-2"
          >
            <View className="relative h-11 w-11 overflow-hidden rounded-md bg-background-primary">
              {coverUrl ? (
                <Image
                  source={{ uri: coverUrl }}
                  className="h-full w-full"
                  resizeMode="cover"
                />
              ) : (
                <View className="h-full w-full items-center justify-center">
                  <Feather
                    name="music"
                    size={18}
                    color={colors["--txt-muted"]}
                  />
                </View>
              )}

              {isBuffering && (
                <View className="absolute inset-0 items-center justify-center bg-black/50">
                  <Spinner size="sm" />
                </View>
              )}
            </View>

            <View className="flex-1 justify-center">
              <ScrollingText
                text={currentSong.title}
                className="text-sm font-bold text-text-primary"
              />
              <Text className="text-xs text-text-secondary" numberOfLines={1}>
                {currentSong.artist || currentSong.anime || "YumeTunes"}
              </Text>
            </View>
          </Pressable>
        </Animated.View>

        {/* 2. RIGHT SECTION (Stays anchored) */}
        <View className="flex-row items-center gap-3">
          <LikeButton songId={currentSong.id} />
          <MediaControllers variant="bottomplayer" />
        </View>
      </View>
    </View>
  );
}