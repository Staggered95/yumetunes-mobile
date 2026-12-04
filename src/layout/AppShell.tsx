import React, { useState } from "react";
import { StatusBar, useWindowDimensions, View } from "react-native";
import { Stack } from "expo-router";
import { useSharedValue } from "react-native-reanimated";
import AuthModal from "@/components/AuthModal";
import BottomPlayer from "@/components/BottomPlayer";
import FullscreenPlayer from "@/components/FullscreenPlayer";
import MobileNav from "@/components/MobileNav";
import Navbar from "@/components/Navbar";
import { useSongs } from "@/context/SongContext";
import { useTheme } from "@/context/ThemeContext";
import GlobalProgressBar from "@/minicomps/loading/GlobalProgressBar";

export default function AppShell() {
  const { height: screenHeight } = useWindowDimensions();
  const [isPlayerOpen, setIsPlayerOpen] = useState(false);
  const [isDraggingPlayer, setIsDraggingPlayer] = useState(false);
  const playerTranslateY = useSharedValue(screenHeight);

  const { currentSong } = useSongs();
  const { colors, themeMode } = useTheme();

  return (
    <View className="flex-1 bg-background-primary will-change-variable">
      <StatusBar
        barStyle={themeMode === "dark" ? "light-content" : "dark-content"}
      />

      <GlobalProgressBar />
      <Navbar />

      {/* Active Page Content */}
      <View className="flex-1">
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors["--bg-primary"] },
            animation: "fade",
          }}
        >
          {/* Your existing Stack.Screen definitions */}
        </Stack>
      </View>

      {/* Persistent Bottom Stack */}
      <BottomPlayer
        onExpand={() => setIsPlayerOpen(true)}
        playerTranslateY={playerTranslateY}
        screenHeight={screenHeight}
        onDragStart={() => setIsDraggingPlayer(true)}
        onDragEnd={(shouldOpen) => {
          setIsDraggingPlayer(false);
          setIsPlayerOpen(shouldOpen);
        }}
      />
      <MobileNav />

      {/* Global Overlays */}
      <FullscreenPlayer
        isOpen={isPlayerOpen}
        isDragging={isDraggingPlayer}
        translateY={playerTranslateY}
        onClose={() => setIsPlayerOpen(false)}
        song={currentSong}
      />
      <AuthModal />
    </View>
  );
}