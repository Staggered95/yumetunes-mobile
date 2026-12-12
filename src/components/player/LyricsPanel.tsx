import React, { useMemo } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import LiveLyrics from "@/minicomps/LiveLyrics";
import { parseLRC } from "@/utils";

export type LyricLanguage = "EN" | "RO" | "JP";

interface LyricsPanelProps {
  rawLyrics?: string | null;
  isLoading: boolean;
  language: LyricLanguage;
  accentColor: string;
}

export default function LyricsPanel({
  rawLyrics,
  isLoading,
  language,
  accentColor,
}: LyricsPanelProps) {
  const lyrics = useMemo(
    () => (rawLyrics ? parseLRC(rawLyrics) : []),
    [rawLyrics]
  );

  if (isLoading && lyrics.length === 0) {
    return (
      <View className="flex-1 items-center justify-center gap-3 px-6">
        <ActivityIndicator size="small" color={accentColor} />
        <Text className="text-xs font-bold uppercase tracking-widest text-text-muted">
          Loading lyrics...
        </Text>
      </View>
    );
  }

  if (lyrics.length === 0) {
    return (
      <View className="flex-1 items-center justify-center px-6">
        <Text className="text-center text-xs font-bold uppercase tracking-widest text-text-muted">
          No Lyrics Available
        </Text>
      </View>
    );
  }

  return <LiveLyrics lyrics={lyrics} language={language} />;
}